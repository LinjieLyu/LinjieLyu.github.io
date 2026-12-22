// Project a trefoil tube onto the research panel. Draw the surface from
// back to front so the wireframe follows the visible parts of the knot.
(() => {
  const canvas = document.querySelector('#research canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { sin, cos, PI, hypot } = Math
  canvas.width = canvas.height = 900
  const sections = 196
  const sides = 40

  function ring(i) {
    const t = 2 * PI * i / sections
    const x = sin(t) + 2 * sin(2 * t)
    const y = cos(t) - 2 * cos(2 * t)
    const z = -sin(3 * t)
    // Orthonormal basis of the tube cross-section.
    const dx = cos(t) + 4 * cos(2 * t)
    const dy = -sin(t) + 4 * sin(2 * t)
    const dz = -3 * cos(3 * t)
    const h = hypot(dx, dy)
    const len = hypot(h, dz)
    return Array.from({ length: sides + 1 }, (_, j) => {
      const a = j * 2 * PI / sides
      const nx = (-dy * cos(a) - dx * dz / len * sin(a)) / h
      const ny = (dx * cos(a) - dy * dz / len * sin(a)) / h
      const nz = h / len * sin(a)
      return {
        x: x + nx * .73, y: y + ny * .73 + .26, z: z + nz * .73,
        light: (.84 * nz - .3 * nx - .45 * ny)
      }
    })
  }

  const mesh = []
  let previous = ring(0)
  for (let i = 1; i <= sections; i++) {
    const current = ring(i)
    for (let j = 0; j < sides; j++) {
      const vertices = [previous[j], current[j], current[j + 1], previous[j + 1]]
      const depth = vertices.reduce((sum, v) => sum + v.z, 0) / 4
      mesh.push({ vertices, depth })
    }
    previous = current
  }
  ctx.translate(450, 450)
  ctx.rotate(-.32)
  ctx.lineJoin = 'round'
  for (const { vertices, depth } of mesh.sort((a, b) => a.depth - b.depth)) {
    const light = vertices.reduce((sum, v) => sum + v.light, 0) / 4
    const shade = Math.min(96, Math.max(42, 61 + 26 * light + 8 * depth))
    ctx.fillStyle = 'hsl(218 100% ' + shade + '%)'
    ctx.strokeStyle = 'hsl(223 96% ' + (shade - 26) + '%)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (const v of vertices) ctx.lineTo(v.x * 111, v.y * 111)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
})()
