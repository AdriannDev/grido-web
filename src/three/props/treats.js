import { billow, fbm, noise3, randomFrom, ridged } from '../noise.js'
import { ball, blend, box, displace, join, paint, put, rgb, step01, surface, tube, turned } from './kit.js'

function chocolateBar({ dark, light, gloss }) {
  const parts = []
  const tone = (x, y, z) => [...blend(rgb(dark), rgb(light), 0.35 + 0.5 * noise3(x * 3, y * 3, z * 3) + step01(0.05, 0.16, y) * 0.35), gloss]
  parts.push(paint(box(1.02, 0.12, 0.78, 0.04, 8), tone))
  for (const [x, z] of [[-0.25, -0.19], [0.25, -0.19], [-0.25, 0.19], [0.25, 0.19]]) {
    const pillow = box(0.47, 0.17, 0.35, 0.05, 8)
    const position = pillow.attributes.position
    for (let i = 0; i < position.count; i++) {
      const lift = step01(0, 0.08, position.getY(i))
      position.setX(i, position.getX(i) * (1 - 0.16 * lift))
      position.setZ(i, position.getZ(i) * (1 - 0.2 * lift))
    }
    pillow.computeVertexNormals()
    parts.push(put(paint(pillow, tone), [x, 0.09, z]))
  }
  return join(parts)
}

export const chocolate = () => chocolateBar({ dark: '#2c130a', light: '#6b3a20', gloss: 0.3 })
export const whiteChocolate = () => chocolateBar({ dark: '#f1dcae', light: '#fff6dc', gloss: 0.34 })

/** Broken shard, the kind that ends up in a granizado. */
export function shard() {
  const body = displace(box(0.86, 0.19, 0.56, 0.025, 14), (x, y, z) => 0.17 * noise3(x * 2.6 + 4, y * 2, z * 2.6) + 0.035 * ridged(x * 4, y * 4, z * 4, 2) - 0.03)
  return paint(body, (x, y, z) => [...blend(rgb('#25100a'), rgb('#5e3420'), 0.35 + 0.8 * noise3(x * 5, y * 5, z * 5)), 0.32])
}

export function almond() {
  const body = turned([[0, -0.5], [0.13, -0.46], [0.25, -0.27], [0.29, -0.02], [0.22, 0.27], [0.09, 0.47], [0, 0.54]], {
    around: 72,
    along: 40,
    shape: (a, v) => 0.012 * noise3(Math.cos(a) * 9, Math.sin(a) * 9, v * 1.6) * Math.sin(Math.PI * v),
  })
  put(body, [0, 0, 0], [0, 0, 0], [1, 1, 0.6])
  return paint(body, (x, y, z) => {
    const grain = noise3(Math.atan2(z, x) * 11, y * 1.4, 3)
    return [...blend(rgb('#8f4f24'), rgb('#d59a5e'), 0.5 + 0.65 * grain), 0.62]
  })
}

/** Garrapiñada: almond under a bumpy caramel coat. */
export function praline() {
  const body = ball(0.42, 26, (x, y, z) => 0.3 * billow(x * 2.6 + 2, y * 2.6, z * 2.6, 3) - 0.08, [0.8, 1.15, 0.72])
  return paint(body, (x, y, z) => [...blend(rgb('#7b3410'), rgb('#e59a48'), billow(x * 6, y * 6, z * 6, 2) * 1.1), 0.24])
}

export function walnut() {
  const fold = (x, y, z) => billow(Math.abs(x) * 1.9 + 1.7, y * 1.7 + 3.1, z * 1.6, 2)
  const body = ball(0.5, 40, (x, y, z) => -0.3 * Math.exp(-(x * x) * 90) * step01(-0.6, 0.1, z) + 0.34 * fold(x, y, z) - 0.12, [0.98, 1.12, 0.52])
  return paint(body, (x, y, z) => {
    const len = Math.hypot(x / 0.98, y / 1.12, z / 0.52) || 1
    const f = fold(x / 0.98 / len, y / 1.12 / len, z / 0.52 / len)
    return [...blend(rgb('#7d4722'), rgb('#e6bb84'), step01(0.0, 0.42, f) * 0.9 + 0.12 * noise3(x * 14, y * 14, z * 14)), 0.6]
  })
}

export function peanut() {
  const body = turned([[0, -0.62], [0.17, -0.58], [0.27, -0.36], [0.22, -0.05], [0.24, 0.12], [0.3, 0.36], [0.19, 0.58], [0, 0.63]], {
    around: 90,
    along: 70,
    shape: (a, v) => {
      const long = Math.pow(Math.abs(Math.sin(a * 5)), 3)
      const cross = Math.pow(Math.abs(Math.sin(v * 27 + Math.sin(a * 10) * 0.5)), 3)
      return 0.018 * Math.max(long, cross * 0.8) * Math.sin(Math.PI * v)
    },
  })
  return paint(body, (x, y, z) => {
    const a = Math.atan2(z, x)
    const net = Math.max(Math.pow(Math.abs(Math.sin(a * 5)), 3), Math.pow(Math.abs(Math.sin(((y + 0.62) / 1.25) * 27 + Math.sin(a * 10) * 0.5)), 3) * 0.8)
    return [...blend(rgb('#b27a3a'), rgb('#efc98a'), net * 0.8 + 0.25 * noise3(x * 6, y * 6, z * 6)), 0.78]
  })
}

export function pistachio() {
  const shell = (side) => {
    const half = surface(
      (u, v) => {
        const a = (u - 0.5) * Math.PI
        const b = v * Math.PI
        const r = Math.sin(b)
        const lip = 1 - 0.12 * Math.pow(Math.abs(u - 0.5) * 2, 6)
        return [side * Math.cos(a) * r * 0.33 * lip, -Math.cos(b) * 0.48, Math.sin(a) * r * 0.36 * lip]
      },
      36,
      36,
    )
    paint(half, (x, y, z) => [...blend(rgb('#c99c5f'), rgb('#f8e6bf'), 0.62 + 0.5 * noise3(x * 5, y * 2, z * 9)), 0.5])
    put(half, [0, 0.44, 0])
    return put(half, [side * 0.02, -0.44, 0], [0, 0, side * -0.36])
  }
  const nut = ball(0.3, 18, (x, y, z) => 0.05 * noise3(x * 4, y * 4, z * 4), [0.8, 1.32, 0.98])
  paint(nut, (x, y, z) => [...blend(blend(rgb('#7fae2f'), rgb('#c3dd6a'), 0.5 + 0.6 * noise3(x * 6, y * 3, z * 6)), rgb('#8c4a68'), step01(0.1, 0.34, fbm(x * 4, y * 2.4, z * 4, 3)) * 0.7), 0.5])
  return put(join([shell(1), shell(-1), put(nut, [0, 0.1, 0])]), [0, 0, 0], [0.25, 0, 0])
}

export function sandwichCookie() {
  const wafer = (y, up) => {
    const disc = turned([[0, -0.055], [0.43, -0.055], [0.485, -0.03], [0.485, 0.03], [0.43, 0.055], [0, 0.055]], { around: 132, along: 44 })
    const position = disc.attributes.position
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const z = position.getZ(i)
      const top = up ? position.getY(i) > 0.03 : position.getY(i) < -0.03
      if (!top) continue
      const r = Math.hypot(x, z)
      const a = Math.atan2(z, x)
      const teeth = r > 0.36 && r < 0.455 ? Math.max(0, Math.sin(a * 44)) : 0
      const ring = Math.exp(-((r - 0.33) ** 2) * 2600) + Math.exp(-((r - 0.12) ** 2) * 2600)
      const petals = r > 0.15 && r < 0.3 ? Math.pow(Math.abs(Math.cos(a * 4)), 14) : 0
      position.setY(i, position.getY(i) + (up ? 1 : -1) * 0.02 * Math.min(1, teeth + ring + petals))
    }
    disc.computeVertexNormals()
    paint(disc, (px, py, pz) => [...blend(rgb('#170d0b'), rgb('#3d2620'), 0.4 + 0.5 * noise3(px * 22, py * 22, pz * 22)), 0.72])
    return put(disc, [0, y, 0])
  }
  const cream = paint(turned([[0, -0.055], [0.41, -0.055], [0.44, 0], [0.41, 0.055], [0, 0.055]], { around: 48, along: 14 }), '#fdf6e6', 0.55)
  return join([wafer(0.105, true), cream, wafer(-0.105, false)])
}

export function brownie() {
  const cube = displace(box(0.86, 0.56, 0.86, 0.07, 30), (x, y, z) => (y > 0.24 ? 0.05 * ridged(x * 2.4, 1, z * 2.4, 3) : 0.1 * billow(x * 5, y * 5, z * 5, 3)) - 0.03)
  return paint(cube, (x, y, z) => {
    const crust = step01(0.22, 0.29, y)
    const crumb = billow(x * 8, y * 8, z * 8, 2)
    return [...blend(blend(rgb('#26100a'), rgb('#5a2d18'), crumb), blend(rgb('#5b3018'), rgb('#a36a3c'), ridged(x * 3, 1, z * 3, 3)), crust), 0.72 - crust * 0.32]
  })
}

export function coffeeBean() {
  const body = ball(0.42, 26, (x, y, z) => (z > 0 ? -0.34 * Math.exp(-((x - 0.13 * Math.sin(y * 3)) ** 2) * 190) : 0), [0.82, 1.18, 0.62])
  return paint(body, (x, y, z) => {
    const groove = z > 0 ? Math.exp(-((x / 0.345 - 0.13 * Math.sin((y / 0.5) * 3)) ** 2) * 120) : 0
    return [...blend(blend(rgb('#2c140a'), rgb('#6a3a1f'), 0.45 + 0.5 * noise3(x * 6, y * 3, z * 6)), rgb('#c08a55'), groove * 0.55), 0.34]
  })
}

function pipedDollop({ color, shade, gloss, points = 7, twist = 4.2, depth = 0.15 }) {
  const body = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const t = v
      const base = 0.52 * Math.pow(1 - t, 0.72) * (0.86 + 0.14 * step01(0, 0.12, t))
      const tier = 1 + 0.12 * Math.sin(t * Math.PI * 5.2)
      const r = base * tier * (1 + depth * Math.cos(points * a + t * twist * points * 0.45))
      return [Math.cos(a) * r + 0.05 * t * t, -0.4 + t * 0.92, Math.sin(a) * r]
    },
    112,
    48,
    true,
  )
  return paint(body, (x, y, z) => {
    const v = (y + 0.4) / 0.92
    const a = Math.atan2(z, x)
    return [...blend(rgb(shade), rgb(color), 0.55 + 0.45 * Math.cos(points * a + v * twist * points * 0.45)), gloss]
  })
}

export const cream = () => pipedDollop({ color: '#fffdf6', shade: '#efe2c8', gloss: 0.5 })
export const creamPink = () => pipedDollop({ color: '#ffc0d6', shade: '#f08cb0', gloss: 0.5 })
export const creamBlue = () => pipedDollop({ color: '#b5e2fb', shade: '#78bfe8', gloss: 0.5 })
export const creamYellow = () => pipedDollop({ color: '#fff0a6', shade: '#f0d264', gloss: 0.5 })

/** A spoon loaded with dulce de leche, with one drip about to fall. */
export function manjar() {
  const bowl = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const r = v
      const long = Math.cos(a) * (1 + 0.12 * Math.cos(a))
      return [long * r * 0.42, -0.17 * (1 - r * r), Math.sin(a) * r * 0.29]
    },
    56,
    14,
    true,
  )
  const steel = (x, y, z) => [...blend(rgb('#c9ced6'), rgb('#ffffff'), 0.5 + 0.5 * noise3(x * 3, y * 3, z * 3)), 0.16]
  const handle = surface(
    (u, v) => {
      const a = u * Math.PI * 2
      const w = 0.035 + 0.045 * step01(0.35, 1, v) + 0.03 * step01(0.12, 0, v)
      return [0.4 + v * 0.95, 0.02 + 0.1 * Math.sin(v * 2.6) + Math.sin(a) * 0.018, Math.cos(a) * w]
    },
    14,
    30,
    true,
  )
  const heap = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const lobe = 1 + 0.06 * noise3(Math.cos(a) * 1.6 + 3, Math.sin(a) * 1.6, v * 2)
      const swirl = 0.035 * Math.sin(a * 2 + v * 11) * Math.sin(Math.PI * v)
      const long = Math.cos(a) * (1 + 0.1 * Math.cos(a))
      return [long * v * 0.41 * lobe, 0.27 * Math.pow(1 - v * v, 0.75) + swirl - 0.01, Math.sin(a) * v * 0.285 * lobe]
    },
    64,
    30,
    true,
  )
  const drip = turned([[0, -0.52], [0.05, -0.49], [0.062, -0.43], [0.03, -0.32], [0.026, -0.2], [0.05, -0.08], [0.02, -0.03]], { around: 20, along: 26 })
  const caramel = (x, y, z) => [...blend(rgb('#8f3f0c'), rgb('#dd8a34'), 0.42 + 0.6 * noise3(x * 2.6, y * 2.6, z * 2.6) + step01(0, 0.25, y) * 0.25), 0.1]
  return put(join([paint(bowl, steel), paint(handle, steel), paint(heap, caramel), put(paint(drip, caramel), [-0.36, 0.02, 0.1])]), [-0.3, 0.08, 0], [0.2, 0, 0.12], 1.05)
}

export function flan() {
  const body = turned([[0, -0.36], [0.5, -0.36], [0.53, -0.32], [0.42, 0.2], [0.37, 0.27], [0, 0.28]], {
    around: 96,
    along: 48,
    shape: (a, v) => (v > 0.4 && v < 0.82 ? 0.018 * Math.cos(a * 14) : 0),
  })
  paint(body, (x, y, z) => [...blend(rgb('#eda92f'), rgb('#ffd878'), 0.5 + 0.5 * noise3(x * 4, y * 4, z * 4)), 0.3])
  const syrup = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const drip = 0.12 + 0.34 * Math.pow(Math.max(0, noise3(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7, 2) + 0.35), 1.4)
      const top = Math.min(1, v / 0.55)
      if (v < 0.55) return [Math.cos(a) * 0.39 * top, 0.305 - 0.012 * top, Math.sin(a) * 0.39 * top]
      const t = (v - 0.55) / 0.45
      const y = 0.29 - t * drip
      const r = 0.4 + (0.29 - y) * 0.215 + 0.022 * Math.sin(Math.PI * Math.min(1, t * 1.02))
      return [Math.cos(a) * r, y, Math.sin(a) * r]
    },
    96,
    36,
    true,
  )
  paint(syrup, (x, y, z) => [...blend(rgb('#5e1f05'), rgb('#b4540f'), 0.35 + 0.7 * noise3(x * 3, y * 3, z * 3)), 0.07])
  return join([body, syrup])
}

export function eggYolk() {
  const shell = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const rim = 0.05 * noise3(Math.cos(a) * 5, Math.sin(a) * 5, 3) + 0.03 * noise3(Math.cos(a) * 13, Math.sin(a) * 13, 1)
      const b = v * (Math.PI / 2) * (1.04 + rim)
      return [Math.cos(a) * Math.sin(b) * 0.46, -Math.cos(b) * 0.54, Math.sin(a) * Math.sin(b) * 0.46]
    },
    72,
    26,
    true,
  )
  paint(shell, (x, y, z) => [...blend(rgb('#e9b98d'), rgb('#ffe2c4'), 0.55 + 0.5 * noise3(x * 4, y * 4, z * 4)), 0.6])
  const white = paint(turned([[0, -0.1], [0.3, -0.09], [0.43, -0.03], [0.44, -0.02]], { around: 40, along: 12 }), '#fff8ea', 0.2)
  return join([shell, white, put(paint(ball(0.27, 14, null, [1, 0.8, 1]), (x, y) => [...blend(rgb('#ff8f00'), rgb('#ffc21f'), step01(-0.1, 0.2, y)), 0.08]), [0.02, 0.02, 0])])
}

export function sponge() {
  const cube = displace(box(0.92, 0.5, 0.66, 0.06, 34), (x, y, z) => (y > 0.22 ? 0.02 * noise3(x * 5, 1, z * 5) : -0.055 * step01(0.24, 0.02, billow(x * 7, y * 7, z * 7, 2))))
  return paint(cube, (x, y, z) => {
    const holes = step01(0.24, 0.03, billow(x * 7, y * 7, z * 7, 2))
    return [...blend(blend(rgb('#ffdf8e'), rgb('#e5ac4b'), holes), blend(rgb('#8f4f1e'), rgb('#c98842'), 0.5 + noise3(x * 8, 1, z * 8)), step01(0.17, 0.23, y)), 0.82]
  })
}

export function chocoBall() {
  return paint(ball(0.42, 20, (x, y, z) => 0.012 * noise3(x * 3, y * 3, z * 3)), (x, y, z) => [...blend(rgb('#2a120a'), rgb('#5b2f1b'), 0.4 + 0.5 * noise3(x * 2, y * 2, z * 2)), 0.13])
}

export function toffee() {
  const cube = displace(box(0.66, 0.44, 0.66, 0.11, 14), (x, y, z) => 0.03 * noise3(x * 3, y * 3, z * 3))
  return paint(cube, (x, y, z) => [...blend(rgb('#a4520f'), rgb('#f0a03c'), 0.5 + 0.6 * noise3(x * 2.4, y * 2.4, z * 2.4)), 0.16])
}

/** Toasted kataifi threads, the crunch inside the Dubai flavour. */
export function kataifi() {
  const random = randomFrom(5)
  const parts = []
  for (let i = 0; i < 34; i++) {
    const a = random() * Math.PI * 2
    const r = 0.1 + random() * 0.36
    const y = (random() - 0.5) * 0.36
    const points = []
    for (let k = 0; k <= 5; k++) {
      const t = a + (k / 5) * (1.6 + random() * 0.5)
      points.push([Math.cos(t) * (r + (random() - 0.5) * 0.12), y + (random() - 0.5) * 0.13, Math.sin(t) * (r + (random() - 0.5) * 0.12)])
    }
    const tone = blend(rgb('#c47a22'), rgb('#ffd98a'), random())
    parts.push(paint(tube(points, 0.018 + random() * 0.008, 14, 5), () => [...tone, 0.5]))
  }
  return join(parts)
}

/** Round pizzelle stuck in the top scoop, as in the brand's cones. */
export function wafer() {
  const disc = surface(
    (u, v) => {
      const a = -u * Math.PI * 2
      const scallop = 1 + 0.03 * Math.cos(a * 18)
      const face = v < 0.5 ? 1 : -1
      const r = (v < 0.5 ? v * 2 : (1 - v) * 2) * 0.62 * scallop
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      const cell = Math.max(Math.pow(Math.abs(Math.cos(x * 17)), 7), Math.pow(Math.abs(Math.cos(y * 17)), 7))
      return [x, y, face * (0.022 + 0.024 * cell * step01(0.62, 0.56, r))]
    },
    96,
    84,
    true,
  )
  return paint(disc, (x, y) => {
    const cell = Math.max(Math.pow(Math.abs(Math.cos(x * 17)), 7), Math.pow(Math.abs(Math.cos(y * 17)), 7))
    return [...blend(blend(rgb('#d18f3f'), rgb('#f6cf88'), cell), rgb('#a4601f'), 0.35 * step01(0.05, 0.4, fbm(x * 2.4, y * 2.4, 1, 3)) + step01(0.56, 0.64, Math.hypot(x, y)) * 0.3), 0.66]
  })
}
