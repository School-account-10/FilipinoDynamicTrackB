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

// When this page is served by the local helper (localhost:3000), the main NU-Gen site is not
// served alongside it, so hide the links that point back to the site instead of leaving dead links.
fetch('/ping')
  .then(response => {
    if (response.ok) document.querySelectorAll('.site-link').forEach(link => { link.hidden = true })
  })
  .catch(() => {})
