// One picture for everything green. Six squares, three in a row: dense leaves,
// loose twigs, flowers, long grass and two clumps of a tree crown. All but the
// first have a clear ground.
// Six more than a square means the same picture on a plant that is bare in winter:
// a grape vine with its shoots, the crown of a tree.
export const leafRegions = { dense: 0, twigs: 1, flowers: 2, grass: 3, clump: 4, vine: 6, shoots: 7, crown: 10 }
const random = (n) => {
  const x = Math.sin(n * 53.7 + 7.7) * 15731.43
  return x - Math.floor(x)
}
export function paintLeaves(c) {
  const leaf = (x, y, r, angle, col) => {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.fillStyle = col
    c.beginPath()
    c.ellipse(0, 0, r, r * 0.46, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#ffffff2e'
    c.fillRect(-r, -0.6, r * 2, 1.2)
    c.restore()
  }
  const greens = ['#4a4f42', '#6d7461', '#949c84', '#b9c1a6', '#dbe2c8']
  const square = (i, draw) => {
    c.save()
    c.translate((i % 3) * 256, Math.floor(i / 3) * 256)
    c.beginPath()
    c.rect(0, 0, 256, 256)
    c.clip()
    draw()
    c.restore()
  }
  square(0, () => {
    c.fillStyle = '#23271f'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 1500; i++) {
      // Leaves that cross an edge come back on the other side.
      const x = random(i) * 256,
        y = random(i + 4000) * 256,
        r = 6 + random(i + 900) * 6,
        a = random(i + 70) * 7
      const col = greens[Math.min(4, Math.floor((i / 1500) * 4.2 + random(i + 31) * 0.8))]
      for (const u of [-256, 0, 256]) for (const v of [-256, 0, 256]) if (x + u > -14 && x + u < 270 && y + v > -14 && y + v < 270) leaf(x + u, y + v, r, a, col)
    }
  })
  square(1, () => {
    c.lineCap = 'round'
    for (let i = 0; i < 17; i++) {
      const x = 24 + i * 13,
        lean = (random(i) - 0.5) * 70,
        h = 120 + random(i + 9) * 110
      c.strokeStyle = '#5a5040'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(x, 256)
      c.quadraticCurveTo(x, 256 - h * 0.6, x + lean, 256 - h)
      c.stroke()
      for (let k = 0; k < 15; k++) {
        const t = 0.12 + (k / 15) * 0.9
        leaf(x + lean * t * t + (k % 2 ? 11 : -11), 256 - h * t, 11, (k % 2 ? 0.6 : -0.6) + (random(k + i * 5) - 0.5), greens[1 + Math.floor(random(k + i * 17) * 4)])
      }
    }
  })
  square(2, () => {
    for (let i = 0; i < 130; i++) leaf(random(i) * 256, 256 - random(i + 60) * 120, 13, random(i + 5) * 6, ['#4c6a35', '#6a8a45', '#3c552c'][i % 3])
    const petals = ['#e9465e', '#fff3f0', '#f6bb3c', '#d8437a', '#ff8a5a']
    for (let i = 0; i < 46; i++) {
      const x = 10 + random(i + 300) * 236,
        y = 90 + random(i + 500) * 130
      for (let k = 0; k < 5; k++) {
        c.fillStyle = petals[i % 5]
        c.beginPath()
        c.arc(x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 5.4, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = '#ffe28a'
      c.beginPath()
      c.arc(x, y, 3.4, 0, Math.PI * 2)
      c.fill()
    }
  })
  square(3, () => {
    c.lineCap = 'round'
    for (let i = 0; i < 90; i++) {
      const x = random(i) * 256,
        h = 90 + random(i + 40) * 160,
        lean = (random(i + 80) - 0.5) * 90
      c.strokeStyle = greens[1 + (i % 4)]
      c.lineWidth = 4.5
      c.beginPath()
      c.moveTo(x, 256)
      c.quadraticCurveTo(x, 256 - h * 0.6, x + lean, 256 - h)
      c.stroke()
    }
  })
  for (const n of [4, 5])
    square(n, () => {
      for (let i = 0; i < 330; i++) {
        // Thick in the middle, with leaves that stand out at the edge.
        const a = random(i + n * 100) * Math.PI * 2,
          edge = 84 + 30 * Math.sin(a * 3 + n) + 12 * Math.sin(a * 7 + n * 2),
          r = Math.sqrt(random(i + n * 300)) * edge
        const t = Math.min(4, Math.floor((i / 330) * 3.6 + random(i + 11) * 1.4))
        leaf(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 9 + random(i + 600) * 6, a + (random(i + 800) - 0.5) * 2, greens[t])
      }
    })
}
