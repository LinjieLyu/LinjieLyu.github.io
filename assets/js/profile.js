(() => {
  const root = document.documentElement
  const theme = document.querySelector('.theme')
  const menu = document.querySelector('.menu')
  const nav = document.querySelector('nav')
  const compact = matchMedia('(max-width: 850px)')

  function labelTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    theme.setAttribute('aria-label', 'Switch to ' + next + ' mode')
  }

  theme.hidden = false
  labelTheme()
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
    labelTheme()
    window.dispatchEvent(new Event('themechange'))
  })

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    nav.hidden = compact.matches && !open
  }

  menu.hidden = false
  setMenu(false)
  compact.addEventListener('change', () => setMenu(false))
  menu.addEventListener('click', () => {
    setMenu(nav.hidden)
    if (!nav.hidden) nav.querySelector('a').focus({ preventScroll: true })
  })
  nav.addEventListener('click', () => setMenu(false))
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !nav.hidden) {
      setMenu(false)
      menu.focus()
    }
  })

  const copy = document.querySelector('.copy')
  if (navigator.clipboard?.writeText) {
    const address = document.querySelector('.email a').textContent
    const status = document.querySelector('.email [role="status"]')
    let timer
    copy.hidden = false
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address)
        copy.classList.add('copied')
        status.textContent = 'Email copied'
      } catch {
        status.textContent = 'Select the address to copy it manually.'
      }
      clearTimeout(timer)
      timer = setTimeout(() => {
        copy.classList.remove('copied')
        status.textContent = ''
      }, 3000)
    })
  }

  const filter = document.querySelector('.filter')
  if (filter) {
    const input = filter.querySelector('input')
    const status = filter.querySelector('[role="status"]')
    const normalize = text => text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase()
    const records = Array.from(document.querySelectorAll('.publication'), node => ({
      node, text: normalize(node.textContent + ' ' + node.id)
    }))
    function search() {
      const terms = normalize(input.value.trim()).split(/\s+/)
      let count = 0
      for (const { node, text } of records) {
        node.hidden = !terms.every(word => text.includes(word))
        if (!node.hidden) count++
      }
      status.textContent = !count ? 'No matches. Try another author, venue or year.'
        : count + ' of ' + records.length + ' results'
    }
    filter.hidden = false
    input.addEventListener('input', search)
    window.addEventListener('pageshow', search)
    search()
  }
})()
