(() => {
  const root = document.documentElement
  const theme = document.querySelector('.theme')
  const menu = document.querySelector('.menu')
  const nav = document.querySelector('nav')
  const compact = matchMedia('(max-width: 850px)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  function labelTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    theme.setAttribute('aria-label', 'Switch to ' + next + ' mode')
  }

  theme.hidden = false
  labelTheme()
  function switchTheme() {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
    labelTheme()
    window.dispatchEvent(new Event('themechange'))
  }

  theme.addEventListener('click', () => {
    if (reduce.matches || !document.startViewTransition) return switchTheme()
    const box = theme.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const transition = document.startViewTransition(switchTheme)
    transition.ready.then(() => {
      root.animate({
        clipPath: [0, radius].map(r => `circle(${r}px at ${x}px ${y}px)`)
      }, { duration: 390, easing: 'cubic-bezier(.22,.7,.3,1)', pseudoElement: '::view-transition-new(root)' })
    }, () => {}) // The browser can skip a transition during rapid clicks.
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

  // Reuse the authors' two adjacent results from the same published figure.
  // Load it only on request, and leave the paper link available on failure.
  const toggle = document.querySelector('.demo-toggle')
  if (toggle) {
    const figure = document.getElementById(toggle.getAttribute('aria-controls'))
    const scene = figure.querySelector('.scene')
    const slider = scene.querySelector('input')
    const label = toggle.querySelector('span')
    const image = new Image()
    image.alt = ''
    function updateLight() {
      scene.style.setProperty('--amount', slider.value)
      slider.setAttribute('aria-valuetext', slider.value + '% original lighting')
    }
    slider.addEventListener('input', updateLight)
    toggle.hidden = false
    toggle.addEventListener('click', async () => {
      if (toggle.hasAttribute('aria-busy')) return
      if (!image.isConnected) {
        toggle.setAttribute('aria-busy', 'true')
        label.textContent = 'Loading comparison…'
        image.src = 'mpi/projects/2025-IntrinsicEdit/static/images/relighting.png'
        try {
          await image.decode()
        } catch {
          label.textContent = 'Couldn’t load image. Retry'
          return
        } finally {
          toggle.removeAttribute('aria-busy')
        }
        const original = document.createElement('div')
        original.className = 'original'
        original.append(image.cloneNode())
        scene.prepend(image, original)
        updateLight()
      }
      figure.hidden = !figure.hidden
      label.textContent = figure.hidden ? 'Compare lighting' : 'Hide comparison'
      toggle.setAttribute('aria-expanded', String(!figure.hidden))
      if (!figure.hidden) {
        if (!reduce.matches) figure.animate({ opacity: [0, 1] }, { duration: 180 })
        figure.scrollIntoView({ block: 'nearest' })
      }
    })
  }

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
