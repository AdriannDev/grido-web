import { billow, fbm, noise3, randomFrom } from '../noise.js'
import { alongProfile, ball, blend, halved, join, leaf, paint, put, rgb, spread, step01, surface, tube, turned } from './kit.js'

const LEAF = '#3f8f2e'
const LEAF_LIGHT = '#79b83f'

const leafPaint = (dark = LEAF, light = LEAF_LIGHT) => (x, y, z) => [...blend(rgb(dark), rgb(light), 0.35 + 0.4 * noise3(x * 6, y * 6, z * 6) + (Math.abs(x) < 0.012 ? 0.5 : 0)), 0.55]

export function strawberry() {
  const profile = [[0, -0.66], [0.1, -0.635], [0.27, -0.46], [0.43, -0.16], [0.51, 0.1], [0.47, 0.32], [0.3, 0.43], [0.1, 0.42], [0, 0.4]]
  const rows = 8
  const per = 12
  const body = turned(profile, {
    around: 108,
    along: 66,
    shape: (angle, v) => {
      const row = v * rows
      const k = Math.floor(row)
      const col = (angle / (Math.PI * 2)) * per + (k % 2 ? 0.5 : 0)
      const dx = col - Math.floor(col) - 0.5
      const dy = row - k - 0.5
      return -0.026 * Math.exp(-(dx * dx + dy * dy) * 16) * step01(0.02, 0.2, v) * step01(0.99, 0.86, v)
    },
  })
  paint(body, (x, y, z) => [...blend(rgb('#c70d1e'), rgb('#f2543f'), step01(0.12, 0.46, y) * 0.75 + fbm(x * 3, y * 3, z * 3, 2) * 0.35), 0.26])
  const parts = [body]
  const at = alongProfile(profile)
  const seedAt = (k, i) => {
    const point = at((k + 0.5) / rows)
    const angle = -((i + 0.5 - (k % 2 ? 0.5 : 0)) / per) * Math.PI * 2
    const r = point.x - 0.014
    return [Math.cos(angle) * r, point.y, Math.sin(angle) * r, angle]
  }
  for (let k = 0; k < rows; k++) {
    for (let i = 0; i < per; i++) {
      const [x, y, z, angle] = seedAt(k, i)
      if (Math.hypot(x, z) < 0.12) continue
      parts.push(put(paint(ball(0.021, 1, null, [0.5, 1.35, 0.8]), '#f3cf6a', 0.4), [x, y, z], [0, -angle, 0]))
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    parts.push(put(paint(leaf(0.4, 0.17, -0.12), leafPaint()), [0, 0.42, 0], [i % 2 ? -0.18 : 0.08, a, 0]))
  }
  parts.push(paint(tube([[0, 0.4, 0], [0.02, 0.52, 0.01], [0.07, 0.6, 0.03]], 0.022, 8, 6), '#6fae3c', 0.6))
  return join(parts)
}

function profileRadius(profile, y) {
  for (let i = 1; i < profile.length; i++) {
    if (y <= profile[i][1]) {
      const [r0, y0] = profile[i - 1]
      const [r1, y1] = profile[i]
      return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1)
    }
  }
  return 0
}

export function strawberryHalf() {
  const profile = [[0, -0.62], [0.12, -0.59], [0.29, -0.4], [0.43, -0.12], [0.49, 0.1], [0.44, 0.31], [0.26, 0.4], [0, 0.36]]
  return halved(profile, {
    skin: () => [...rgb('#cf1022'), 0.28],
    relief: (x, y) => 0.02 - 0.05 * Math.exp(-(x * x * 60 + (y - 0.05) ** 2 * 9)),
    face: (x, y) => {
      const edge = Math.abs(x) / Math.max(0.05, profileRadius(profile, y))
      const core = Math.exp(-(x * x * 70 + (y - 0.06) ** 2 * 10))
      const rays = 0.5 + 0.5 * Math.sin(Math.atan2(y + 0.1, x) * 34)
      const flesh = blend(rgb('#ff8d7e'), rgb('#e2202f'), step01(0.45, 0.98, edge))
      return [...blend(blend(flesh, rgb('#ffd9cf'), rays * 0.35 * (1 - edge)), rgb('#fff0e8'), core), 0.3]
    },
  })
}

function berryCluster({ color, deep, count, drupe, height, gloss }) {
  const parts = []
  for (let i = 0; i < count; i++) {
    const [x, y, z] = spread(count, i)
    if (y > 0.93) continue
    const taper = 1 - 0.18 * Math.max(0, -y)
    const px = x * 0.36 * taper
    const py = y * height
    const pz = z * 0.36 * taper
    parts.push(put(paint(ball(drupe, 3), (a, b, c) => [...blend(rgb(deep), rgb(color), 0.55 + (a * x + b * y + c * z) * 4), gloss]), [px, py, pz]))
  }
  return parts
}

export function raspberry() {
  const parts = berryCluster({ color: '#ee3f63', deep: '#a30f35', count: 58, drupe: 0.098, height: 0.4, gloss: 0.32 })
  parts.push(paint(ball(0.3, 4, null, [1, 1.1, 1]), '#8d0f2e', 0.7))
  for (let i = 0; i < 5; i++) parts.push(put(paint(leaf(0.26, 0.1, 0.1), leafPaint()), [0, 0.42, 0], [0.12, (i / 5) * Math.PI * 2, 0]))
  return join(parts)
}

export function blackberry() {
  return join(berryCluster({ color: '#4b2a66', deep: '#1d0f2e', count: 54, drupe: 0.1, height: 0.42, gloss: 0.2 }).concat(paint(ball(0.3, 4, null, [1, 1.15, 1]), '#1b0d28', 0.6)))
}

export function blueberry() {
  const body = ball(0.46, 26, (x, y, z) => {
    const ring = Math.hypot(x, z)
    const star = 0.16 + 0.05 * Math.cos(Math.atan2(z, x) * 5)
    return y > 0 ? (ring < star ? -0.16 * step01(star, star * 0.5, ring) : 0.05 * Math.exp(-((ring - star - 0.05) ** 2) * 500)) : 0
  }, [1, 0.9, 1])
  return paint(body, (x, y, z) => {
    const bloom = 0.35 + 0.65 * fbm(x * 3.4, y * 3.4, z * 3.4, 3) + 0.22
    const inside = y > 0.3 && Math.hypot(x, z) < 0.09
    return inside ? [...rgb('#1a1836'), 0.8] : [...blend(rgb('#26336f'), rgb('#7d93cf'), bloom), 0.55]
  })
}

function cherryBody() {
  return paint(ball(0.36, 20, (x, y, z) => -0.2 * Math.exp(-(x * x + z * z) * 16) * (y > 0 ? 1 : 0.25)), (x, y, z) => [...blend(rgb('#8f0418'), rgb('#d9112b'), 0.4 + 0.6 * step01(-0.3, 0.3, y) + noise3(x * 4, y * 4, z * 4) * 0.3), 0.14])
}

export function cherries() {
  return join([
    put(cherryBody(), [-0.3, -0.26, 0.05], [0, 0, 0.15]),
    put(cherryBody(), [0.36, -0.36, -0.06], [0, 0, -0.2], 0.95),
    paint(tube([[-0.27, 0.02, 0.05], [-0.17, 0.35, 0.02], [0.08, 0.72, 0]], 0.018, 16, 6), '#6b8f2f', 0.6),
    paint(tube([[0.33, -0.08, -0.06], [0.3, 0.3, -0.03], [0.08, 0.72, 0]], 0.018, 16, 6), '#6b8f2f', 0.6),
    put(paint(leaf(0.5, 0.25, -0.15), leafPaint()), [0.08, 0.72, 0], [0.4, 1.9, 0]),
  ])
}

function citrusHalf({ rind, rindLight, pulp, pulpLight }) {
  const segments = 9
  const shell = surface(
    (u, v) => {
      const a = u * Math.PI * 2
      const b = (v * Math.PI) / 2
      const pore = 0.006 * noise3(Math.cos(a) * 14, Math.sin(a) * 14, v * 14)
      const r = 0.5 + pore
      return [Math.cos(a) * Math.cos(b) * r, Math.sin(a) * Math.cos(b) * r, -Math.sin(b) * r * 1.08]
    },
    72,
    22,
    true,
  )
  const face = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const r = 0.5 * v
      const seg = Math.abs((((u * segments) % 1) + 1) % 1 - 0.5) * 2
      const membrane = Math.max(step01(0.84, 1, seg), step01(0.8, 0.88, v), step01(0.12, 0.03, v))
      return [Math.cos(a) * r, Math.sin(a) * r, 0.02 * (1 - membrane) + 0.004 * noise3(a * 22, v * 7, 1)]
    },
    segments * 16,
    26,
    true,
  )
  paint(shell, (x, y, z) => [...blend(rgb(rind), rgb(rindLight), 0.45 + 0.6 * noise3(x * 5, y * 5, z * 5)), 0.42])
  paint(face, (x, y) => {
    const r = Math.hypot(x, y) / 0.5
    const u = Math.atan2(y, x) / (Math.PI * 2)
    const seg = Math.abs((((u * segments) % 1) + 1) % 1 - 0.5) * 2
    if (r > 0.965) return [...rgb(rindLight), 0.45]
    const fibre = 0.5 + 0.5 * noise3(u * 170, r * 5, 2)
    const flesh = blend(rgb(pulp), rgb(pulpLight), fibre)
    return [...blend(flesh, rgb('#fdf8e4'), Math.max(step01(0.86, 0.97, seg), step01(0.84, 0.9, r), step01(0.1, 0.04, r))), 0.24]
  })
  return join([shell, face])
}

export const limeHalf = () => citrusHalf({ rind: '#3f8f22', rindLight: '#7cbf33', pulp: '#a9cf3e', pulpLight: '#dcee8a' })
export const orangeHalf = () => citrusHalf({ rind: '#f27a0c', rindLight: '#ffa12b', pulp: '#ff8a10', pulpLight: '#ffc04d' })

function wholeCitrus(dark, light, tip = 0) {
  const body = ball(0.46, 22, (x, y, z) => 0.012 * noise3(x * 16, y * 16, z * 16) + tip * Math.exp(-(x * x + z * z) * 26) * (y < 0 ? 1 : 0.4))
  paint(body, (x, y, z) => [...blend(rgb(dark), rgb(light), 0.45 + 0.7 * noise3(x * 3, y * 3, z * 3)), 0.42])
  return join([body, put(paint(leaf(0.46, 0.22, -0.2), leafPaint()), [0, 0.46, 0], [0.1, 0.6, 0]), put(paint(ball(0.045, 2), '#7a8b3a', 0.8), [0, 0.47, 0])])
}

export const lime = () => wholeCitrus('#3c8a22', '#83c33c', 0.12)
export const orange = () => wholeCitrus('#f27a0c', '#ffa733')

export function kumquat() {
  const body = ball(0.36, 16, (x, y, z) => 0.012 * noise3(x * 14, y * 14, z * 14), [0.82, 1.18, 0.82])
  paint(body, (x, y, z) => [...blend(rgb('#ee7d10'), rgb('#ffb340'), 0.45 + 0.6 * noise3(x * 3, y * 3, z * 3)), 0.3])
  return join([body, put(paint(leaf(0.42, 0.18, -0.15), leafPaint()), [0, 0.42, 0], [0, 0.9, 0]), put(paint(leaf(0.34, 0.15, -0.1), leafPaint()), [0, 0.42, 0], [0, 3.4, 0])])
}

export function peach() {
  const body = ball(0.5, 26, (x, y, z) => {
    const groove = -0.1 * Math.exp(-(x * x) * 90) * step01(-0.2, 0.3, z) * step01(-0.98, -0.3, y)
    return groove - 0.14 * Math.exp(-(x * x + z * z) * 18) * (y > 0 ? 1 : 0)
  })
  paint(body, (x, y, z) => [...blend(rgb('#ffb04c'), rgb('#e8443a'), 0.42 + 0.95 * fbm(x * 1.6 + 3, y * 1.6, z * 1.6, 3) + x * 0.6), 0.78])
  return join([body, put(paint(leaf(0.62, 0.24, -0.18), leafPaint()), [0, 0.42, 0], [0.12, 1.3, 0]), paint(tube([[0, 0.38, 0], [0.02, 0.5, 0], [0.05, 0.56, 0.02]], 0.026, 6, 6), '#6b4a26', 0.8)])
}

export function peachHalf() {
  const profile = [[0, -0.48], [0.22, -0.44], [0.42, -0.25], [0.5, 0], [0.43, 0.26], [0.24, 0.43], [0, 0.44]]
  const half = halved(profile, {
    skin: (x, y, z) => [...blend(rgb('#ffa845'), rgb('#e0433a'), 0.5 + 0.8 * noise3(x * 2, y * 2, z * 2)), 0.75],
    relief: (x, y) => -0.1 * step01(0.22, 0.15, Math.hypot(x, y * 0.85)),
    face: (x, y) => {
      const d = Math.hypot(x, y * 0.85)
      return [...blend(rgb('#d83a2c'), blend(rgb('#ffb23e'), rgb('#ffd06a'), 0.5 + 0.5 * noise3(Math.atan2(y, x) * 12, d * 5, 0)), step01(0.16, 0.27, d)), 0.32]
    },
  })
  const pit = ball(0.19, 12, (x, y, z) => 0.16 * billow(x * 3.4, y * 3.4, z * 3.4, 2), [0.85, 1.15, 0.7])
  return join([half, paint(pit, (x, y, z) => [...blend(rgb('#6b2d17'), rgb('#a85a30'), billow(x * 14, y * 14, z * 14, 2)), 0.8])])
}

export function pineapple() {
  const cells = 8
  const body = turned([[0, -0.6], [0.2, -0.57], [0.34, -0.36], [0.38, -0.05], [0.34, 0.24], [0.22, 0.4], [0, 0.43]], {
    around: 112,
    along: 76,
    shape: (angle, v) => {
      const u = (angle / (Math.PI * 2)) * cells
      const w = v * 7
      return 0.055 * Math.pow(Math.abs(Math.sin(Math.PI * (u + w / 2)) * Math.sin(Math.PI * (u - w / 2))), 0.6)
    },
  })
  paint(body, (x, y, z) => {
    const u = (Math.atan2(z, x) / (Math.PI * 2)) * cells
    const w = ((y + 0.6) / 1.03) * 7
    const h = Math.pow(Math.abs(Math.sin(Math.PI * (u + w / 2)) * Math.sin(Math.PI * (u - w / 2))), 0.6)
    return [...blend(blend(rgb('#7a4a12'), rgb('#e79a1c'), h), rgb('#8a9a2a'), step01(0.1, 0.45, y) * 0.35), 0.55]
  })
  const parts = [body]
  for (let i = 0; i < 24; i++) {
    const tier = Math.floor(i / 8)
    parts.push(put(paint(leaf(0.5 - tier * 0.05, 0.12, 0.95 + tier * 0.9), leafPaint('#2f7a3a', '#74b04a')), [0, 0.38 + tier * 0.045, 0], [-0.25 - tier * 0.28, i * 2.399, 0]))
  }
  return join(parts)
}

export function pineappleChunk() {
  const wedge = surface(
    (u, v) => {
      const a = (u - 0.5) * 1.15
      const r = 0.18 + v * 0.62
      return [Math.sin(a) * r, Math.cos(a) * r - 0.5, 0.13]
    },
    24,
    20,
  )
  const back = put(wedge.clone(), [0, 0, -0.26])
  const colour = (x, y) => {
    const r = Math.hypot(x, y + 0.5)
    const fibre = 0.5 + 0.5 * Math.sin(Math.atan2(x, y + 0.5) * 60 + noise3(x * 8, y * 8, 1) * 4)
    return [...blend(blend(rgb('#ffc928'), rgb('#ffe68a'), fibre * 0.7), rgb('#c98b1d'), step01(0.745, 0.79, r)), 0.3]
  }
  const rim = surface(
    (u, v) => {
      const t = u * 4
      const z = 0.13 - v * 0.26
      const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r - 0.5, z]
      if (t < 1) return at(-0.575 + t * 1.15, 0.8)
      if (t < 2) return at(0.575, 0.8 - (t - 1) * 0.62)
      if (t < 3) return at(0.575 - (t - 2) * 1.15, 0.18)
      return at(-0.575, 0.18 + (t - 3) * 0.62)
    },
    64,
    4,
  )
  return join([paint(wedge, colour), paint(back, colour), paint(rim, colour)])
}

export function banana() {
  const body = surface(
    (u, v) => {
      const a = u * Math.PI * 2
      const bend = (v - 0.5) * 1.75
      const R = 0.78
      const taper = Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, 0.03 + v * 0.94))), 0.42)
      const edge = 1 + 0.045 * Math.cos(a * 5)
      const r = 0.165 * taper * edge
      const cx = Math.sin(bend) * R
      const cy = -Math.cos(bend) * R + 0.62
      return [cx + Math.sin(bend) * Math.cos(a) * r, cy - Math.cos(bend) * Math.cos(a) * r, Math.sin(a) * r]
    },
    30,
    56,
    true,
  )
  paint(body, (x, y, z) => {
    const v = Math.atan2(x, 0.62 - y) / 1.75 + 0.5
    const tip = Math.max(step01(0.06, 0.0, v), step01(0.95, 1, v))
    const green = Math.max(step01(0.16, 0.05, v), step01(0.86, 0.96, v)) * 0.45
    const freckle = step01(0.42, 0.5, noise3(x * 13, y * 13, z * 13)) * 0.6
    return [...blend(blend(blend(rgb('#ffd02e'), rgb('#ffe064'), 0.5 + 0.5 * noise3(x * 3, y * 3, z * 3)), rgb('#b9c23a'), green), rgb('#4d3216'), Math.max(tip, freckle)), 0.42]
  })
  return body
}

export function bananaSlice() {
  const disc = turned([[0, -0.11], [0.3, -0.11], [0.4, -0.08], [0.41, 0.08], [0.3, 0.115], [0, 0.11]], { around: 48, along: 26 })
  return paint(disc, (x, y, z) => {
    const r = Math.hypot(x, z)
    const a = Math.atan2(z, x)
    const star = 0.13 + 0.035 * Math.cos(a * 3)
    const seed = Math.abs(r - star) < 0.022 && Math.cos(a * 9) > 0.55
    return seed ? [...rgb('#6d4a24'), 0.5] : [...blend(rgb('#fdf3cf'), rgb('#f2dc97'), step01(0.2, 0.08, r) * 0.7 + step01(0.36, 0.41, r) * 0.7), 0.35]
  })
}

export function passionHalf() {
  const shell = surface(
    (u, v) => {
      const a = u * Math.PI * 2
      const b = (v * Math.PI) / 2
      return [Math.cos(a) * Math.cos(b) * 0.5, Math.sin(a) * Math.cos(b) * 0.5, -Math.sin(b) * 0.52]
    },
    56,
    18,
    true,
  )
  paint(shell, (x, y, z) => [...blend(rgb('#e9a313'), rgb('#ffd34a'), 0.5 + 0.7 * noise3(x * 6, y * 6, z * 6)), 0.36])
  const bowl = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const r = 0.5 * v
      return [Math.cos(a) * r, Math.sin(a) * r, v < 0.8 ? -0.16 * step01(0.82, 0.5, v) : 0.004]
    },
    56,
    24,
    true,
  )
  paint(bowl, (x, y) => {
    const r = Math.hypot(x, y) / 0.5
    return [...blend(blend(rgb('#ff9a08'), rgb('#fff1cf'), step01(0.74, 0.84, r)), rgb('#f0ac1c'), step01(0.95, 0.99, r)), 0.35]
  })
  const parts = [shell, bowl]
  const random = randomFrom(7)
  for (let i = 0; i < 34; i++) {
    const a = i * 2.399963
    const r = 0.37 * Math.sqrt((i + 0.4) / 34)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const z = -0.075 + random() * 0.05
    parts.push(put(paint(ball(0.078, 3, null, [0.8, 1.2, 0.75]), '#ffab14', 0.12), [x, y, z], [0, 0, a]))
    parts.push(put(paint(ball(0.036, 2, null, [0.7, 1.25, 0.6]), '#1b1410', 0.2), [x * 1.01, y * 1.01, z + 0.05], [0, 0, a]))
  }
  return join(parts)
}

export function lucuma() {
  const body = turned([[0, -0.5], [0.24, -0.47], [0.44, -0.28], [0.5, 0], [0.42, 0.27], [0.2, 0.44], [0.07, 0.52], [0, 0.6]], { around: 52, along: 44, shape: (a) => 0.008 * Math.cos(a * 3) })
  paint(body, (x, y, z) => [...blend(rgb('#4f8a2b'), rgb('#b0a63a'), 0.3 + 0.9 * fbm(x * 2.4, y * 2.4, z * 2.4, 3) + step01(0.1, 0.5, y) * 0.25), 0.4])
  return join([body, put(paint(leaf(0.5, 0.17, -0.12), leafPaint()), [0, 0.52, 0], [0.2, 2.2, 0])])
}

export function lucumaHalf() {
  const profile = [[0, -0.5], [0.24, -0.47], [0.44, -0.28], [0.5, 0], [0.42, 0.27], [0.2, 0.44], [0.06, 0.52], [0, 0.55]]
  const half = halved(profile, {
    skin: (x, y, z) => [...blend(rgb('#4f8a2b'), rgb('#a7a339'), 0.4 + 0.7 * noise3(x * 3, y * 3, z * 3)), 0.42],
    relief: (x, y) => -0.13 * step01(0.24, 0.17, Math.hypot(x, (y + 0.04) * 0.82)) + 0.004 * noise3(x * 20, y * 20, 0),
    face: (x, y) => {
      const edge = Math.abs(x) / Math.max(0.03, profileRadius(profile, y))
      const pith = step01(0.27, 0.2, Math.hypot(x, (y + 0.04) * 0.82))
      const flesh = blend(rgb('#f29a16'), rgb('#ffc14a'), 0.5 + 0.6 * noise3(x * 9, y * 9, 4))
      return [...blend(blend(flesh, rgb('#ffe1a0'), pith * 0.7), rgb('#7c9a33'), step01(0.95, 0.995, edge)), 0.62]
    },
  })
  const seed = paint(ball(0.2, 14, null, [0.92, 1.2, 0.72]), (x, y) => [...blend(rgb('#4a1d0b'), rgb('#8a4a1f'), step01(0.02, 0.09, x) * step01(0.2, 0.05, Math.abs(y)) * 0.8), 0.12])
  return join([half, put(seed, [0, -0.04, -0.01])])
}

export function mint() {
  const parts = []
  for (let i = 0; i < 6; i++) {
    const tier = Math.floor(i / 2)
    parts.push(put(paint(leaf(0.62 - tier * 0.13, 0.34 - tier * 0.07, 0.1 + tier * 0.35, { lobes: 9, us: 16, vs: 40 }), (x, y, z) => {
      const vein = Math.abs(Math.sin(z * 26 + Math.abs(x) * 26)) < 0.16 || Math.abs(x) < 0.012
      return [...blend(rgb('#1f8a45'), rgb('#63c56a'), 0.35 + 0.5 * noise3(x * 5, y * 5, z * 5) + (vein ? 0.45 : 0)), 0.5]
    }), [0, tier * 0.09, 0], [-0.1 - tier * 0.3, i * Math.PI + tier * Math.PI * 0.5, 0]))
  }
  parts.push(paint(tube([[0, 0.2, 0], [0.01, -0.1, 0.01], [0.05, -0.42, 0.03]], 0.024, 12, 6), '#4c9a4c', 0.6))
  return put(join(parts), [0, 0, 0], [0.95, 0.5, 0], 1.1)
}

export function vanilla() {
  const flower = []
  for (let i = 0; i < 5; i++) {
    flower.push(put(paint(leaf(0.52, 0.29, 0.14, { fold: 0.2 }), (x, y, z) => [...blend(rgb('#fff9e2'), rgb('#f3e394'), step01(0.25, 0.02, z)), 0.55]), [0, 0.05, 0], [-0.3, (i / 5) * Math.PI * 2, 0]))
  }
  const trumpet = turned([[0.03, -0.05], [0.07, 0.08], [0.13, 0.22], [0.21, 0.3]], { around: 30, along: 14, shape: (a, v) => 0.025 * v * Math.cos(a * 9) })
  flower.push(paint(trumpet, (x, y) => [...blend(rgb('#e8b923'), rgb('#fff0a8'), step01(0, 0.3, y)), 0.5]))
  const pod = (bend, z) => paint(tube([[-0.72, -0.12, z], [-0.25, -0.02 + bend, z], [0.25, -0.1 + bend, z + 0.05], [0.74, -0.34, z]], 0.036, 30, 8), (x, y, zz) => [...blend(rgb('#2a150c'), rgb('#5a3420'), 0.4 + 0.6 * noise3(x * 12, y * 30, zz * 30)), 0.42])
  return join([put(join(flower), [0.08, 0.1, 0.12], [1.0, 0.3, 0], 0.95), pod(-0.1, -0.1), pod(-0.24, 0.02)])
}
