// Sample Linjie's portrait once. Each mode has a static layer, with a smaller
// set of loose points redrawn only while the pointer is moving.
(() => {
  const visual = document.querySelector('.visual')
  const image = visual.querySelector('img')
  const canvas = visual.querySelector('canvas')
  const context = canvas.getContext('2d')
  const controls = visual.querySelector('.modes')
  const buttons = controls.querySelectorAll('button')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  if (!context || !window.Path2D) {
    visual.classList.add('fallback')
    return
  }

  const width = canvas.width = 1690
  const height = canvas.height = 1410
  const offsetX = 125
  const offsetY = 36
  const clamp = n => Math.min(1, Math.max(0, n))
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

  // Trace the subject in profile3's 4000 × 2857 source coordinates.
  const silhouette = new Path2D(`
    M 1670 2040 Q 1705 1803 1860 1705
    C 1956 1663 2024 1615 2185 1559 L 2278 1464 Q 2285 1456 2299 1453
    Q 2305 1396 2301 1366 C 2299 1346 2273 1335 2266 1247
    Q 2237 1257 2231 1221 Q 2213 1206 2204 1161
    Q 2187 1135 2192 1099 L 2186 1076 Q 2157 976 2190 894
    Q 2202 836 2271 779 Q 2320 719 2412 706
    C 2470 705 2493 677 2565 693 Q 2679 718 2734 804
    Q 2824 877 2798 1003 L 2784 1100 Q 2782 1155 2755 1188
    Q 2745 1236 2710 1260 Q 2697 1334 2635 1395
    L 2635 1480 Q 2676 1515 2720 1590
    C 2776 1600 2999 1681 3068 1725 Q 3192 1834 3224 2040 Z`)

  function layer(w = width, h = height) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el.getContext('2d')
  }

  let seed = 9
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const photo = layer()
  const samples = []
  let cloud
  const loose = []
  const inks = ['#134ef8', '#2369ff', '#508cff', '#99c2ff', '#142543']
  const stamp = (ctx, x, y, r) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }

  function sample() {
    // Sample only the head and shoulders, keeping the canvas size bounded.
    const w = 1440
    const h = 1287
    const source = layer(w, h)
    source.scale(.9, .9)
    source.translate(-1680, -608)
    source.clip(silhouette)
    source.drawImage(image, 0, 0)
    const pixels = source.getImageData(0, 0, w, h)
    const rgba = pixels.data
    const firstY = new Uint16Array(w)
    for (let y = 0; y < h; y++) {
      const tail = smooth((y - 978) / 292)
      const shoulders = smooth((y - 730) / 205)
      const profile = 852 + 46 * Math.sin((y - 160) / 112) + 88 * shoulders - 126 * tail
      let firstX = 0
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        if (!rgba[i + 3]) continue
        const value = .299 * rgba[i] + .587 * rgba[i + 1] + .114 * rgba[i + 2]
        const tone = clamp((value - 7) / 238)
        if (x % 5 === 0 && y % 5 === 0) {
          samples.push({
            x: offsetX + x + random() * 2,
            y: offsetY + y + random() * 2,
            tone, opacity: smooth((h - y) / 222)
          })
        }
        const edge = smooth((x - profile + 14 * Math.sin(y / 18 + x / 45)) / (166 + 134 * shoulders))
        if (!firstX) firstX = x
        if (!firstY[x]) firstY[x] = y
        const hair = y < 345 ? .58 * smooth(1 - Math.min(y - firstY[x], x - firstX) / 26) : 0
        const dust = Math.max(tail, edge, hair, shoulders * smooth((425 - x) / 308))
        const grain = (random() - .5) * 13
        rgba[i] = 10 + tone * 238 + grain
        rgba[i + 1] = 15 + tone * 233 + grain + edge * 13
        rgba[i + 2] = 23 + tone * 228 + grain + edge * 69
        rgba[i + 3] *= (1 - smooth((dust - .02) / .95))

        if (dust < .02 || random() > (.31 - .17 * shoulders) * dust * (1 - tail)) continue
        // Dispersion follows the right edge of the head and both shoulders.
        const direction = x < w / 2 ? -1 : 1
        const spread = hair > .1 ? 26 : 18 + dust * (70 + 480 * random() ** 4)
        const dx = (random() - .18) * direction * spread
        const px = x + offsetX + dx
        const py = y + offsetY + (random() - .65) * spread * 1.03
        const fade = smooth(Math.min(px, width - px) / 180) * smooth(py / 130) * smooth((h - py) / 260)
        const radius = hair > .1 ? .55 + random() : .52 + 2.1 * random() ** 2 + 2.55 * random() ** 14
        const opacity = (.36 + .64 * random()) * fade
        const color = random() < (hair > .1 ? .9 : .44) && Math.abs(dx) < 74 ? inks[4] : inks[Math.floor(random() * 4)]
        if (random() < .075) {
          loose.push({ x: px, y: py, r: radius, opacity, color })
        } else {
          photo.fillStyle = color
          photo.globalAlpha = opacity
          stamp(photo, px, py, radius)
        }
      }
    }
    source.putImageData(pixels, 0, 0)
    photo.globalAlpha = 1
    photo.drawImage(source.canvas, offsetX, offsetY)
  }

  // In dark mode the highlights carry the most ink. Reuse the sampled
  // luminance when switching themes instead of decoding the JPEG again.
  function renderCloud() {
    cloud ??= layer()
    const dark = document.documentElement.dataset.theme === 'dark'
    cloud.clearRect(0, 0, width, height)
    for (const p of samples) {
      const shade = dark ? p.tone : 1 - p.tone
      p.r = 1.15 + 1.4 * shade
      p.color = dark
        ? (shade > .6 ? '#9dd6ff' : '#337cff')
        : (shade > .66 ? '#174de6' : '#569dff')
      p.alpha = (.32 + shade * .68) * p.opacity
      cloud.fillStyle = p.color
      cloud.globalAlpha = p.alpha
      stamp(cloud, p.x, p.y, p.r)
    }
  }

  // Only resample a small disc around the pointer while exploring the cloud.
  function ripple() {
    const radius = 164
    context.save()
    context.beginPath()
    context.arc(pointerX, pointerY, radius, 0, 2 * Math.PI)
    context.clip()
    context.clearRect(pointerX - radius, pointerY - radius, 2 * radius, 2 * radius)
    for (const p of samples) {
      const dx = p.x - pointerX
      const dy = p.y - pointerY
      const d = (dx * dx + dy * dy) / (radius * radius)
      if (d >= 1) continue
      const shift = strength * (1 - d) ** 3
      context.globalAlpha = p.alpha
      context.fillStyle = p.color
      stamp(context, p.x + dx * shift, p.y + dy * shift, p.r + shift)
    }
    context.restore()
  }

  let blend = 0
  let target = 0
  let frame = 0
  let strength = 0
  let pointerX = 0
  let pointerY = 0
  function paint() {
    frame = 0
    blend += (target - blend) * .16
    if (reduce.matches || Math.abs(target - blend) < .01) blend = target
    context.clearRect(0, 0, width, height)
    if (blend < 1) {
      context.globalAlpha = 1 - blend
      context.drawImage(photo.canvas, 0, 0)
    }
    if (blend > 0) {
      context.globalAlpha = blend
      context.drawImage(cloud.canvas, 0, 0)
      if (blend === 1 && strength > .01) ripple()
    }
    for (const p of loose) {
      const dx = p.x - pointerX
      const dy = p.y - pointerY
      const push = strength * Math.max(0, 1 - (dx * dx + dy * dy) / 150000) ** 3
      context.fillStyle = p.color
      context.globalAlpha = p.opacity
      stamp(context, p.x + dx * push, p.y + dy * push, p.r)
    }
    strength = strength < .02 ? 0 : strength * .86
    if (strength > .01 || target !== blend) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint)
  }

  function setup() {
    try {
      sample()
    } catch (error) {
      // A browser can block canvas reads when the page is opened as a file.
      visual.classList.add('fallback')
      if (error.name === 'SecurityError') return
      throw error
    }
    paint()
    visual.classList.add('ready')
    controls.hidden = false
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        if (index === 1 && !cloud) renderCloud()
        target = index
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)))
        schedule()
      })
    })
    window.addEventListener('themechange', () => {
      if (cloud) renderCloud()
      schedule()
    })
    canvas.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      const scale = Math.min(box.width / width, box.height / height)
      pointerX = (event.clientX - box.left - box.width / 2) / scale + width / 2
      pointerY = (event.clientY - box.top - box.height / 2) / scale + height / 2
      strength = .85
      schedule()
    })
  }

  if (image.complete && image.naturalWidth) setup()
  else image.addEventListener('load', setup, { once: true })
})()
