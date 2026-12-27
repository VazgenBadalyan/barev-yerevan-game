import { bakeryRow } from './moskovyanLane.js'
import { shopAlignment } from './shopAlignment.js'
import { streetSigns, streetExtras, archedDress } from './shopPlan.js'
import { paintInteriors, shopColor, drawShop } from './dailyShops.js'
import { elevation } from './elevation.js'
import * as T from 'three'
import { paintNow, phone, std, textures } from './engine.js'
import { roomFront, shopRooms, signBox } from './shopRooms.js'
import { venue } from './diningRooms.js'
import { east, south, streets, size } from './streets.js'
// One atlas and one batch per street tile. Passing shops are scenery, while
// the larger terraces with tables and menus are built separately.
export function shopBatches() {
  // The inferred shop centre on Paronyan overlaps all three oil bays.
  // Preserve its map record. Draw the photographed doors in paronyanRow.
  // At Pushkin 38 an inferred storefront would cover the memorial plaque.
  // At 34A the original shop pin gets its own grilles and two signboards.
  const signs = streetSigns(streets.data.shops).concat(streetExtras)
    .filter(([id]) => id !== 1193176060 && id !== 168367696 && id !== bakeryRow)
  const offsetFromWall = shopAlignment(streets.blocks, signs)
  const paints = [
    ['#204a45', '#673e30', '#813227', '#273332'],
    ['#b43d29', '#453533', '#b47333', '#6a2130'],
    ['#632335', '#213e38', '#443127', '#2b3544'],
    ['#305969', '#283d48', '#23282a', '#51413b'],
    ['#232326', '#874543', '#2f4540', '#3a3945'],
    ['#4e3a30', '#333238', '#503c34', '#243440'],
    ['#784033', '#2e514e', '#254559', '#2a3e56'],
    ['#272831', '#422d32', '#4a3630', '#242428'],
    ['#21485d', '#c44832', '#263035', '#266568'],
  ]
  const blades = ['ՍՈՒՐՃ', 'ՀԱՑ', 'ԲԱՐ', 'ԲԱՑ Է', 'ՈՃ', 'ԿՈՇԻԿ', 'ԳԻՐՔ', 'ՈՍԿԻ', 'ՏԵԽ']
  const width = 3072,
    height = 496 + 32 * Math.ceil(signs.length / 16)
  const byTile = new Map()
  // The drawing also sorts the shops into their tiles, so it cannot wait.
  const labels = paintNow(width, height, (c) => {
    const im = textures.shops.image
    c.fillStyle = '#fff'
    c.fillRect(0, 0, width, height)
    for (let i = 0; i < 9; i++)
      c.drawImage(
        im,
        ((i % 3) * im.width) / 3,
        (Math.floor(i / 3) * im.height) / 3,
        im.width / 3,
        im.height / 3,
        i * 336,
        0,
        336,
        336,
      )
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    // Blade artwork is readable from both directions. Keep the last
    // column white as a solid colour swatch for the shop joinery.
    blades.forEach((word, i) => {
      const x = i * 144
      c.fillStyle = paints[i][0]
      c.fillRect(x, 348, 140, 140)
      c.strokeStyle = '#e6c694'
      c.lineWidth = 3
      c.strokeRect(x + 9, 357, 122, 122)
      c.fillStyle = '#fff0cc'
      c.font = 'bold 29px "Noto Sans Armenian",sans-serif'
      c.fillText(word, x + 70, 421, 109)
      c.fillRect(x + 56, 379, 28, 3)
      c.fillRect(x + 56, 457, 28, 3)
    })
    c.fillStyle = '#91302a'
    c.fillRect(1320, 362, 148, 54)
    c.fillStyle = '#fff1d5'
    c.font = 'bold 31px "Noto Sans Armenian",sans-serif'
    c.fillText('ԲԱՑ Է', 1394, 389, 128)
    paintInteriors(c)
    signs.forEach(([id, X, Z, nx, nz, w, d, kind, name, role, node], i) => {
      const u = (i % 16) * 192,
        v = 496 + Math.floor(i / 16) * 32
      const seed = (id + Math.abs(X) * 3 + Math.abs(Z) * 17) % 10007
      if (id === 416540117 && name === 'Նոյան Տապան') kind = 18
      const fashion = id === 218664808 && name === 'նեքստ'
      if (fashion) {
        // Align the sign with the two middle bays between the poster cases.
        X = -5961
        Z = 4937
        name = 'next'
        w = 6.48
        d = 0.25
      }
      const pap = id === 218664806 || id === 532546013
      const brand = pap && ['Մայ Բրենդ', 'My brand'].includes(name)
      const accent = role ? shopColor(role, name) : brand || fashion ? '#18181c' : paints[kind - 12][seed % 4]
      if (brand) name = 'M Y   B R A N D'
      c.fillStyle = accent
      c.fillRect(u, v, 192, 32)
      c.fillStyle = !role && seed % 3 === 0 ? '#f3d6a0' : '#fff4dc'
      if (!role && seed % 4 === 2) {
        c.fillRect(u + 5, v + 3, 182, 1)
        c.fillRect(u + 5, v + 28, 182, 1)
      }
      c.font = '700 ' + (name.length > 21 ? 14 : 19) + 'px "Noto Sans Armenian","Inter Variable",sans-serif'
      c.fillText(name, u + 96, v + 16, 178)
      // Leave room for the long restaurant arcade along this shared frontage.
      if (id === 32804175 && name === 'ՄԱՏՏԵՐԻԵԼ') {
        X += 27
        Z += 26
        w = 2.96
      }
      const forward = offsetFromWall(id, east + X / 10, south + Z / 10, nx, nz, w)
      const x = east + 0.1 * X + nx * forward,
        z = south + 0.1 * Z + nz * forward,
        key = Math.floor(x / size) * 2000 + Math.floor(z / size)
      if (!byTile.has(key)) byTile.set(key, [])
      byTile
        .get(key)
        .push({ x, z, nx, nz, w, d, kind, u, v, accent, seed, role, node, dress: archedDress(id, name), name })
    })
  })
  const material = std(0xffffff, {
    vertexColors: true,
    map: labels,
    side: T.DoubleSide,
    roughness: 0.76,
    emissiveMap: labels,
    emissive: 0x45362c,
  })
  shopRooms(material, new T.Vector4(1323 / width, 1 - 413 / height, 142 / width, 48 / height), phone)
  return (i, j, group) => {
    const shops = byTile.get(i * 2000 + j)
    if (!shops) return
    const position = [],
      uv = [],
      color = [],
      room = [],
      rgb = new T.Color()
    // Set while a shop lays the glass of its room.
    let view = null
    for (const { x, z, nx, nz, w, d, kind, u, v, accent, seed, role, node, dress, name } of shops) {
      function face(
        l,
        r,
        y,
        h,
        offset,
        tint = '#ffffff',
        pix = 3042,
        row = 3,
        sw = 1,
        sh = 1,
        upper = offset,
        // When provided, span in depth instead of along the wall.
        end = null,
      ) {
        rgb.set(tint)
        for (const n of [0, 1, 2, 0, 2, 3]) {
          const high = n > 1,
            right = n === 1 || n === 2
          const depth = end != null ? (right ? end : offset) : high ? upper : offset,
            a = right ? r : l
          position.push(
            x + nz * a + nx * depth,
            elevation(x + nz * a, z - nx * a) + (high ? h : y),
            z - nx * a + nz * depth,
          )
          uv.push((pix + (right ? sw : 0)) / width, 1 - (row + (high ? 0 : sh)) / height)
          color.push(rgb.r, rgb.g, rgb.b)
          if (view) room.push(a, high ? h : y, w / 2, view)
          else room.push(0, 0, 0, 0)
        }
      }
      if (node === 10781766406) {
        // Nalbandyan 5. Keep the shop's mapped entrance and sign but fit
        // the sign to the stone plinth below the colonnade.
        face(-1.134, 1.134, 1.126, 1.552, 0.246, '#654934')
        face(-1.084, 1.084, 1.159, 1.519, 0.258, '#ffffff', u + 2, v + 2, 188, 28)
        continue
      }
      if (dress) {
        // Two display windows flank a narrow central door.
        face(-2.934, -0.089, 2.881, 3.326, 0.287, '#ffffff', u + 2, v + 2, 188, 28)
        for (const centre of [-4.504, 1.493])
          face(
            centre - 1.185,
            centre + 1.185,
            0.094,
            2.081,
            0.172,
            '#fff5eb',
            336 * (kind - 12) + 5,
            5,
            326,
            326,
          )
        continue
      }
      const place = w < 3.4 ? -1 : venue(kind, name, role)
      if (role && place < 0) {
        drawShop(face, role, w, u, v, accent, seed, node)
        continue
      }
      const half = w * 0.5
      const joinery = seed % 3 === 0 ? '#815739' : seed % 4 === 2 ? '#d4c2a6' : '#282929'
      const brass = seed % 2 ? '#c7a778' : '#dbd4c7'
      const rooms = place >= 0
      if (rooms) {
        const pane = (l, r, y, h, offset, code) => {
          view = code
          face(l, r, y, h, offset, accent)
          view = null
        }
        roomFront({ face, pane }, w, seed, { joinery, brass, accent, kind: place })
      } else face(-half, half, -0.12, 3.24, 0.068, joinery)
      const bays = rooms ? 0 : w > 7 ? 3 : 2
      for (let b = 0; b < bays; b++) {
        const left = -half + (w * b) / bays,
          right = left + w / bays,
          center = (left + right) / 2
        face(left + 0.087, right - 0.087, 0.113, 2.557, 0.086, '#fff5eb', 336 * (kind - 12) + 5, 5, 326, 326)
        face(left + 0.068, right - 0.068, 2.109, 2.185, 0.104, joinery)
        face(left + 0.069, right - 0.069, 0.116, 0.205, 0.113, brass)
        if (b === seed % bays) {
          for (const side of [-1, 1]) {
            const u = center + side * 0.557
            face(u - 0.04, u + 0.04, 0.03, 2.154, 0.123, joinery)
          }
          face(center + 0.39, center + 0.425, 0.72, 1.48, 0.137, brass)
          face(center - 0.308, center + 0.171, 1.435, 1.609, 0.138, '#ffffff', 1323, 365, 142, 48)
        } else {
          face(center - 0.035, center + 0.035, 0.113, 2.128, 0.101, joinery)
          face(left + 0.083, right - 0.081, 0.118, 0.41, 0.133, joinery)
        }
      }
      const span = Math.min(w - 0.17, 4.75) / 2
      if (rooms) face(-span, span, 2.565, 3.178, signBox, '#ffffff', u + 2, v + 2, 188, 28)
      else {
        face(-half, half, 2.55, 3.211, 0.167, accent)
        face(-span, span, 2.55, 3.19, 0.183, '#ffffff', u + 2, v + 2, 188, 28)
        face(-half, half, 3.18, 3.225, 0.204, brass)
        face(-half, half, 2.526, 2.563, 0.196, brass)
      }
      function blade(x, lo, hi, start, end, tint, pix = 3042, row = 3, sw = 1, sh = 1) {
        face(x, x, lo, hi, start, tint, pix, row, sw, sh, start, end)
      }
      if (!rooms) for (const x of [-half, half]) blade(x, 2.55, 3.21, 0, 0.17, accent)
      if (d > 0.71 && (kind <= 14 || seed % 5 === 1)) {
        const stripes = seed % 3 === 2,
          n = stripes ? Math.floor(w / 0.38) * 2 + 1 : 1
        const fabric = seed % 5 === 1 ? '#e7cba4' : accent
        for (let i = 0; i < n; i++) {
          const left = -half + (w * i) / n,
            right = -half + (w * (i + 1)) / n
          const col = i % 2 ? '#ecdbbd' : fabric
          face(left, right, 2.365, 2.56, d, col, 3042, 3, 1, 1, 0.174)
          face(left, right, 2.175, 2.365, d, col)
        }
        face(-half, half, 2.17, 2.204, d + 0.005, brass)
        for (const x of [-half + 0.064, half - 0.064]) blade(x, 2.337, 2.377, 0.11, d, '#292c2c')
      }
      if (d > 1.04 && seed % 3 !== 0) {
        const x = (half - 0.24) * (seed % 2 ? 1 : -1)
        const outer = d - 0.07,
          inner = outer - 0.774
        blade(x, 3.136, 3.198, 0.14, outer + 0.05, '#37312a')
        for (const u of [inner + 0.09, outer - 0.09]) blade(x, 3.04, 3.15, u, u + 0.025, brass)
        for (const sign of [-1, 1]) {
          blade(
            x + 0.038 * sign,
            2.274,
            3.048,
            sign > 0 ? outer : inner,
            sign > 0 ? inner : outer,
            '#ffffff',
            (kind - 12) * 144 + 2,
            350,
            136,
            136,
          )
          face(x - 0.041, x + 0.041, 2.274, 3.048, sign > 0 ? inner : outer, brass)
        }
      }
    }
    const geo = new T.BufferGeometry()
    for (const [name, a, n] of [
      ['position', position, 3],
      ['uv', uv, 2],
      ['color', color, 3],
      ...(room.some(Boolean) ? [['room', room, 4]] : []),
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(a, n))
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, material)
    mesh.receiveShadow = true
    // After the walls and trees, so rooms behind those are never worked out.
    mesh.renderOrder = 1
    group.add(mesh)
  }
}
