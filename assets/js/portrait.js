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
  const offsetX = 298
  const offsetY = 36
  const clamp = n => Math.min(1, Math.max(0, n))
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

  // Traced in the native 972 x 1279 coordinate space of profile1.jpg.
  const silhouette = new Path2D(`
    M 107 1279 Q 120 1206 139 1131 L 143 1093
    Q 124 975 171 874 L 193 836 Q 203 827 220 838 L 314 848
    Q 315 814 305 790 Q 259 781 244 743
    C 234 723 205 697 193 669 Q 173 626 169 548
    C 168 526 179 504 179 474 L 177 440 Q 161 388 174 310
    C 182 249 214 188 270 150 Q 314 112 364 99
    C 400 70 482 64 531 82 Q 575 84 601 111 Q 662 116 702 169
    Q 789 247 798 362 Q 810 466 768 546 L 733 609
    L 707 648 L 672 735 Q 781 749 830 828
    L 860 870 Q 932 878 909 936 Q 975 1037 971 1191
    L 936 1279 Z`)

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

  // Feather the fill light across the shaded cheek in profile1 coordinates.
  // Anchor the blacks and ease the brightest highlights on the sunlit side.
  function portraitTone(x, y, luma) {
    const distance = ((x - 390) / 340) ** 2 + ((y - 548) / 294) ** 2
    if (distance >= 1) return luma
    const face = smooth((1 - distance) / .58)
    const fill = .8 * smooth((x - 193) / 156) * smooth(luma / .22)
    const highlights = .064 * smooth((luma - .58) / .38)
    return luma + face * (fill * luma * (1 - luma) - highlights)
  }

  function sample() {
    const w = image.naturalWidth
    const h = image.naturalHeight
    const source = layer(w, h)
    source.clip(silhouette)
    source.drawImage(image, 0, 0)
    const pixels = source.getImageData(0, 0, w, h)
    const rgba = pixels.data
    const firstY = new Uint16Array(w)
    for (let y = 0; y < h; y++) {
      const tail = smooth((y - 850) / 414)
      const profile = 615 + 64 * Math.sin(y / 138) - 170 * tail
      let firstX = 0
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        if (!rgba[i + 3]) continue
        const value = .299 * rgba[i] + .587 * rgba[i + 1] + .114 * rgba[i + 2]
        const luma = clamp((value - 7) / 238)
        if (x % 5 === 0 && y % 5 === 0) {
          samples.push({
            x: offsetX + x + random() * 2,
            y: offsetY + y + random() * 2,
            tone: luma, opacity: smooth((h - y) / 222)
          })
        }
        const tone = portraitTone(x, y, luma)
        const edge = smooth((x - profile + 16 * Math.sin(y / 18 + x / 45)) / 252)
        if (!firstX) firstX = x
        if (!firstY[x]) firstY[x] = y
        const hair = y < 345 ? .58 * smooth(1 - Math.min(y - firstY[x], x - firstX) / 26) : 0
        const dust = Math.max(tail, edge, hair, y > 760 ? smooth((302 - x) / 185) : 0)
        const grain = (random() - .5) * 13
        rgba[i] = 10 + tone * 238 + grain
        rgba[i + 1] = 15 + tone * 233 + grain + edge * 13
        rgba[i + 2] = 23 + tone * 228 + grain + edge * 69
        rgba[i + 3] *= (1 - smooth((dust - .02) / .95))

        if (dust < .02 || random() > .32 * dust * (1 - tail)) continue
        // Dispersion follows the right edge of the head and both shoulders.
        const direction = x < 405 ? -1 : 1
        const spread = hair > .1 ? 26 : 18 + dust * (70 + 480 * random() ** 4)
        const dx = (random() - .18) * direction * spread
        const px = x + offsetX + dx
        const py = y + offsetY + (random() - .65) * spread * 1.03
        const fade = smooth((width - px) / 160) * smooth(py / 130) * smooth((h - py) / 260)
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
