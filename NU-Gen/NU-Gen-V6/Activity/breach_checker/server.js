const http = require('http')
const fs = require('fs')
const path = require('path')
const dns = require('dns').promises
const net = require('net')
const { exec } = require('child_process')

// The helper needs Node 18 or newer because it uses the built-in fetch.
if (typeof fetch !== 'function' || typeof AbortSignal.timeout !== 'function') {
  console.log('This helper needs Node.js 18 or newer. You have ' + process.version + '.')
  console.log('Download the latest version from https://nodejs.org, install it, then start the helper again.')
  process.exit(1)
}

const firstPort = Number(process.env.PORT) || 3000
const lastPort = firstPort + 10
let port = firstPort
const siteFolder = __dirname
const secondsBeforeGivingUp = 12
const maximumTextLength = 300000
const maximumRedirects = 5
const browserName = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
const hiddenFiles = ['server.js']
const startedBySystem = Number(process.env.LISTEN_FDS) >= 1
const minutesIdleBeforeExit = Number(process.env.IDLE_MINUTES) || 10
const openBrowserAutomatically = !startedBySystem && process.env.NO_OPEN !== '1'
let lastRequestTime = Date.now()

const fileTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
}

// Headers a page may ask the helper to send. Anything else is dropped.
const blockedHeaderNames = ['host', 'cookie', 'connection', 'content-length', 'transfer-encoding', 'upgrade']

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' })
  response.end(JSON.stringify(data))
}

function sendNothing(response, statusCode) {
  response.writeHead(statusCode)
  response.end()
}

function findFile(requestPath) {
  let cleanPath
  try {
    cleanPath = decodeURIComponent(requestPath)
  } catch (error) {
    return null
  }

  if (cleanPath.includes('\0')) return null

  if (cleanPath.endsWith('/')) {
    const indexFile = path.join(siteFolder, cleanPath, 'index.html')
    if (fs.existsSync(indexFile)) return indexFile
    if (cleanPath === '/') return path.join(siteFolder, 'osint-tools.html')
    return null
  }

  const fullPath = path.join(siteFolder, cleanPath)
  if (!fullPath.startsWith(siteFolder + path.sep)) return null
  if (hiddenFiles.includes(path.basename(fullPath))) return null
  if (path.basename(fullPath).startsWith('.')) return null
  if (!fileTypes[path.extname(fullPath).toLowerCase()]) return null
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return null
  return fullPath
}

// ---------- safe address checking for /check ----------

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    )
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase()
    if (lower === '::' || lower === '::1') return true
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true
    if (lower.startsWith('::ffff:')) return isPrivateAddress(lower.slice(7))
    return false
  }
  return true
}

// The helper only visits public websites. It will not reach into your own computer or home network.
async function isPublicWebsite(addressText) {
  let address
  try {
    address = new URL(addressText)
  } catch (error) {
    return false
  }
  if (address.protocol !== 'http:' && address.protocol !== 'https:') return false

  const hostName = address.hostname.replace(/^\[|\]$/g, '')
  if (hostName === 'localhost' || hostName.endsWith('.localhost') || hostName.endsWith('.local')) return false
  if (net.isIP(hostName)) return !isPrivateAddress(hostName)

  try {
    const found = await dns.lookup(hostName, { all: true })
    return found.length > 0 && found.every(item => !isPrivateAddress(item.address))
  } catch (error) {
    return false
  }
}

function cleanHeaders(rawHeaders) {
  const safe = {}
  if (!rawHeaders || typeof rawHeaders !== 'object' || Array.isArray(rawHeaders)) return safe
  let count = 0
  for (const name in rawHeaders) {
    if (++count > 20) break
    const value = rawHeaders[name]
    if (typeof value !== 'string' || value.length > 500) continue
    if (!/^[A-Za-z0-9-]+$/.test(name)) continue
    if (blockedHeaderNames.includes(name.toLowerCase())) continue
    safe[name] = value
  }
  return safe
}

async function readLimitedText(result) {
  if (!result.body) return ''
  const reader = result.body.getReader()
  const pieces = []
  let total = 0
  while (total < maximumTextLength) {
    const { done, value } = await reader.read()
    if (done) break
    pieces.push(value)
    total += value.length
  }
  reader.cancel().catch(() => {})
  return Buffer.concat(pieces).toString('utf8').slice(0, maximumTextLength)
}

async function fetchFollowingRedirects(startAddress, headers) {
  let currentAddress = startAddress
  for (let step = 0; step <= maximumRedirects; step++) {
    if (!(await isPublicWebsite(currentAddress))) return null

    const result = await fetch(currentAddress, {
      headers: { 'User-Agent': browserName, 'Accept-Language': 'en-US,en;q=0.9', ...headers },
      redirect: 'manual',
      signal: AbortSignal.timeout(secondsBeforeGivingUp * 1000)
    })

    const isRedirect = result.status >= 300 && result.status < 400 && result.headers.get('location')
    if (!isRedirect) return { result, finalAddress: currentAddress, redirected: step > 0 }

    currentAddress = new URL(result.headers.get('location'), currentAddress).href
  }
  return null
}

async function handleCheck(request, response, address) {
  const requestSource = request.headers['sec-fetch-site']
  if (requestSource && requestSource !== 'same-origin') {
    sendNothing(response, 403)
    return
  }

  const targetAddress = address.searchParams.get('url') || ''
  if (!/^https?:\/\//i.test(targetAddress)) {
    sendJson(response, 400, { error: 'Invalid address' })
    return
  }

  let extraHeaders = {}
  try {
    extraHeaders = cleanHeaders(JSON.parse(address.searchParams.get('headers') || '{}'))
  } catch (error) {
    extraHeaders = {}
  }

  try {
    const reply = await fetchFollowingRedirects(targetAddress, extraHeaders)
    if (!reply) {
      sendJson(response, 200, { status: 0, redirected: false, finalAddress: '', text: '' })
      return
    }
    const text = await readLimitedText(reply.result)
    sendJson(response, 200, {
      status: reply.result.status,
      redirected: reply.redirected,
      finalAddress: reply.finalAddress,
      text: text
    })
  } catch (error) {
    sendJson(response, 200, { status: 0, redirected: false, finalAddress: '', text: '' })
  }
}

// ---------- the server ----------

const server = http.createServer(async (request, response) => {
  lastRequestTime = Date.now()
  const hostName = request.headers.host
  if (hostName !== 'localhost:' + port && hostName !== '127.0.0.1:' + port) {
    sendNothing(response, 403)
    return
  }

  const address = new URL(request.url, 'http://localhost:' + port)

  if (address.pathname === '/ping') {
    response.writeHead(200, { 'Content-Type': 'text/plain' })
    response.end('ok')
    return
  }

  if (address.pathname === '/check') {
    await handleCheck(request, response, address)
    return
  }

  const filePath = findFile(address.pathname)
  if (!filePath) {
    sendNothing(response, 404)
    return
  }

  const stream = fs.createReadStream(filePath)
  stream.on('error', () => {
    if (!response.headersSent) sendNothing(response, 500)
    else response.destroy()
  })
  response.writeHead(200, {
    'Content-Type': fileTypes[path.extname(filePath).toLowerCase()],
    'X-Content-Type-Options': 'nosniff'
  })
  stream.pipe(response)
})

function openBrowser(address) {
  if (!openBrowserAutomatically) return
  let command = 'xdg-open "' + address + '"'
  if (process.platform === 'win32') command = 'start "" "' + address + '"'
  if (process.platform === 'darwin') command = 'open "' + address + '"'
  exec(command, () => {})
}

async function helperAlreadyRunningOn(somePort) {
  try {
    const reply = await fetch('http://127.0.0.1:' + somePort + '/ping', { signal: AbortSignal.timeout(1500) })
    return (await reply.text()) === 'ok'
  } catch (error) {
    return false
  }
}

process.on('uncaughtException', error => {
  console.log('Something went wrong: ' + error.message)
})

if (startedBySystem) {
  server.listen({ fd: 3 }, () => {
    console.log('Started on demand')
  })

  setInterval(() => {
    if (Date.now() - lastRequestTime > minutesIdleBeforeExit * 60000) {
      process.exit(0)
    }
  }, 10000)
} else {
  server.on('error', async error => {
    if (error.code !== 'EADDRINUSE') {
      console.log('The helper could not start: ' + error.message)
      process.exit(1)
    }

    // Port taken: either the helper is already running, or another program is using it.
    if (await helperAlreadyRunningOn(port)) {
      const address = 'http://localhost:' + port + '/osint-tools.html'
      console.log('The helper is already running. Opening ' + address)
      openBrowser(address)
      setTimeout(() => process.exit(0), 500)
      return
    }

    if (port >= lastPort) {
      console.log('Ports ' + firstPort + ' to ' + lastPort + ' are all busy. Close some programs and try again.')
      process.exit(1)
    }
    port++
    server.listen(port, '127.0.0.1')
  })

  server.on('listening', () => {
    const address = 'http://localhost:' + port + '/osint-tools.html'
    console.log('The helper is running. Opening ' + address)
    console.log('Keep this window open while you use the search. Close it to stop the helper.')
    openBrowser(address)
  })

  server.listen(port, '127.0.0.1')
}
