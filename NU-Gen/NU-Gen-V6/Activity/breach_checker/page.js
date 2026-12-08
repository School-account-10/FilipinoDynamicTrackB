const pages = {
  usernameSearchPage: document.getElementById('usernameSearchPage'),
  emailCheckPage: document.getElementById('emailCheckPage'),
  passwordCheckPage: document.getElementById('passwordCheckPage')
}

const tabButtons = {
  usernameSearchPage: document.getElementById('showUsernameSearch'),
  emailCheckPage: document.getElementById('showEmailCheck'),
  passwordCheckPage: document.getElementById('showPasswordCheck')
}

function showPage(pageName) {
  for (const name in pages) {
    const isShown = name === pageName
    pages[name].hidden = !isShown
    tabButtons[name].classList.toggle('active', isShown)
    tabButtons[name].setAttribute('aria-selected', String(isShown))
  }
}

document.getElementById('showUsernameSearch').onclick = () => showPage('usernameSearchPage')
document.getElementById('showEmailCheck').onclick = () => showPage('emailCheckPage')
document.getElementById('showPasswordCheck').onclick = () => showPage('passwordCheckPage')

function makeTextSafe(text) {
  const element = document.createElement('div')
  element.textContent = text
  return element.innerHTML
}

// ---------- local helper detection ----------
// The username search needs the helper (server.js) running on this computer.
// If this page is open from the NU-Gen site, find the helper and offer a link to it.
const helperBanner = document.getElementById('helperBanner')
const helperDetails = document.getElementById('helperDetails')

function showBanner(kind, html) {
  helperBanner.className = 'helper-banner ' + kind
  helperBanner.innerHTML = html
  helperBanner.hidden = false
}

async function findHelperPort() {
  for (let port = 3000; port <= 3010; port++) {
    try {
      await fetch('http://localhost:' + port + '/ping', { mode: 'no-cors', signal: AbortSignal.timeout(900) })
      return port
    } catch (error) {}
  }
  return null
}

async function checkHelper() {
  let servedByHelper = false
  try {
    const response = await fetch('/ping')
    servedByHelper = response.ok && (await response.text()) === 'ok'
  } catch (error) {}

  if (servedByHelper) {
    document.querySelectorAll('.site-link').forEach(link => { link.hidden = true })
    showBanner('ok', '<i class="bi bi-check-circle-fill"></i> <span><b>Helper connected.</b> Username search is ready.</span>')
    return
  }

  const port = await findHelperPort()
  if (port) {
    const address = 'http://localhost:' + port + '/osint-tools.html'
    window.helperHelp = 'The helper is running. Press "Continue on the helper" above, then search again.'
    showBanner('found', '<i class="bi bi-hdd-network-fill"></i> <span><b>The helper is running on your computer.</b> Continue there to use the username search.</span> <a class="btn btn-gold" href="' + address + '">Continue on the helper</a>')
    return
  }

  window.helperHelp = 'The helper is not running. Start it first (see the steps below), then try again.'
  showBanner('off', '<i class="bi bi-exclamation-triangle-fill"></i> <span><b>The helper is not running.</b> Email and password checks work without it, but username search needs it.</span> <button type="button" class="btn btn-ghost" id="showHelperSteps">How to start it</button>')
  document.getElementById('showHelperSteps').onclick = () => {
    helperDetails.open = true
    helperDetails.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

checkHelper()
