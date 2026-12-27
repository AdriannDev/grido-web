import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three'
import { billow, fbm, noise3, randomFrom, ridged } from './noise.js'

/**
 * Side profile of a hand-rolled scoop: smooth dome, a groove where the spoon
 * closes, and the torn skirt that spills over the cone. x: radius, y: height,
 * z: how torn the surface is (0 dome, 1 skirt).
 */
function buildProfile(samples) {
  const points = []
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 0.53
    points.push(new Vector3(Math.sin(a), Math.cos(a), 0))
  }
  points.push(
    new Vector3(0.965, -0.24, 0.3),
    new Vector3(1.0, -0.275, 0.85),
    new Vector3(1.085, -0.31, 1),
    new Vector3(1.15, -0.4, 1),
    new Vector3(1.145, -0.52, 1),
    new Vector3(1.05, -0.62, 1),
    new Vector3(0.86, -0.67, 0.8),
    new Vector3(0.5, -0.68, 0.3),
    new Vector3(0.0, -0.68, 0),
  )
  const curve = new CatmullRomCurve3(points, false, 'centripetal')
  curve.arcLengthDivisions = 400
  return curve.getSpacedPoints(samples)
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Sculpts one scoop. `aCav` stores how deep each vertex sits in a crease, so
 * the shader can tint creases the way light bleeds through real ice cream.
 */
export function buildScoopGeometry({ seed = 1, around = 200, along = 130, tilt = 0.35 } = {}) {
  const profile = buildProfile(along)
  const rings = along - 1
  const count = rings * around + 2
  const position = new Float32Array(count * 3)
  const cavity = new Float32Array(count)
  const torn = new Float32Array(count)
  const o = seed * 17.31
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)

  const place = (index, p, n, theta) => {
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    const w = p.z
    const flare = 1 + 0.55 * noise3(c * 1.4 + o, s * 1.4, o) + 0.35 * noise3(c * 3.6, s * 3.6 + o, 3.1)
    const drop = 0.13 * noise3(c * 1.9 + o, s * 1.9, 9.7)
    const r = w > 0 ? 0.97 + (p.x - 0.97) * (p.x > 0.97 ? Math.max(0.15, flare) : 1) : p.x
    let x = r * c
    let y = p.y + (p.x > 0.8 ? w * drop : 0)
    let z = r * s

    const tornness = smooth(0.25, 0.95, w)
    const dome = 1 - tornness
    const lumps = 0.055 * fbm(x * 1.25 + o, y * 1.25, z * 1.25, 2) + 0.016 * noise3(x * 3.3, y * 3.3 + o, z * 3.3)

    const ry = y * ct - x * st
    const rx = x * ct + y * st
    const streak = noise3(rx * 1.6 + o, ry * 8.5, z * 1.6)
    const tear = smooth(0.52, 0.86, ridged(rx * 0.9 + o, ry * 3.4, z * 0.9, 2)) * smooth(0.05, 0.4, fbm(x * 1.7, y * 1.7 + o, z * 1.7, 2) + 0.18)
    const domeShift = lumps + 0.006 * streak - 0.03 * tear

    const wx = 0.32 * noise3(x * 2.3 + o, y * 2.3, z * 2.3)
    const wy = 0.32 * noise3(x * 2.3, y * 2.3 + o, z * 2.3 + 5.2)
    const wz = 0.32 * noise3(x * 2.3 + 8.1, y * 2.3, z * 2.3 + o)
    const fold = billow((x + wx) * 2.1 + o, (y + wy) * 2.9, (z + wz) * 2.1, 3)
    const crumb = billow((x + wx) * 6.4, (y + wy) * 6.4 + o, (z + wz) * 6.4, 2)
    const skirtShift = (fold - 0.3) * 0.36 + (crumb - 0.32) * 0.095

    const shift = domeShift * dome + skirtShift * tornness
    x += n.x * c * shift
    y += n.y * shift
    z += n.x * s * shift

    position[index * 3] = x
    position[index * 3 + 1] = Math.max(y, -0.74)
    position[index * 3 + 2] = z
    const groove = smooth(0.12, 0.42, w) * (1 - smooth(0.42, 0.9, w))
    cavity[index] = Math.min(1, tear * 0.8 * dome + groove * 0.55 + tornness * (smooth(0.26, 0.04, fold) * 0.9 + smooth(0.2, 0.02, crumb) * 0.55))
    torn[index] = tornness
  }

  const normalAt = (i) => {
    const a = profile[Math.max(0, i - 1)]
    const b = profile[Math.min(along, i + 1)]
    const tx = b.x - a.x
    const ty = b.y - a.y
    const len = Math.hypot(tx, ty) || 1
    return { x: -ty / len, y: tx / len }
  }

  place(0, profile[0], { x: 0, y: 1 }, 0)
  for (let i = 1; i <= rings; i++) {
    const n = normalAt(i)
    for (let j = 0; j < around; j++) place(1 + (i - 1) * around + j, profile[i], n, (j / around) * Math.PI * 2)
  }
  const last = count - 1
  place(last, profile[along], { x: 0, y: -1 }, 0)

  const index = new Uint32Array(around * 6 * rings)
  let k = 0
  for (let j = 0; j < around; j++) {
    const j1 = (j + 1) % around
    index[k++] = 0
    index[k++] = 1 + j1
    index[k++] = 1 + j
    for (let i = 0; i < rings - 1; i++) {
      const a = 1 + i * around + j
      const b = 1 + i * around + j1
      const c = a + around
      const d = b + around
      index[k++] = a
      index[k++] = b
      index[k++] = d
      index[k++] = a
      index[k++] = d
      index[k++] = c
    }
    const base = 1 + (rings - 1) * around
    index[k++] = last
    index[k++] = base + j
    index[k++] = base + j1
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setAttribute('aCav', new BufferAttribute(cavity, 1))
  geometry.setAttribute('aTorn', new BufferAttribute(torn, 1))
  geometry.setIndex(new BufferAttribute(index, 1))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

/** Points on the visible part of a scoop, used to embed chips, nuts and fruit. */
export function scatterOnScoop(geometry, amount, seed = 1, { minY = -0.5 } = {}) {
  const random = randomFrom(seed + 11)
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  const spots = []
  let guard = 0
  while (spots.length < amount && guard++ < amount * 60) {
    const u = random() * 2 - 1
    const a = random() * Math.PI * 2
    const target = new Vector3(Math.sqrt(1 - u * u) * Math.cos(a), u, Math.sqrt(1 - u * u) * Math.sin(a))
    if (target.y < minY) continue
    const i = nearestVertex(position, target, random)
    const p = new Vector3().fromBufferAttribute(position, i)
    if (p.y < minY) continue
    if (spots.some((s) => s.point.distanceToSquared(p) < 0.012)) continue
    spots.push({ point: p, normal: new Vector3().fromBufferAttribute(normal, i), spin: random() * Math.PI * 2, size: random(), tilt: random() })
  }
  return spots
}

function nearestVertex(position, target, random) {
  let best = 0
  let score = -Infinity
  const step = 7
  for (let i = Math.floor(random() * step); i < position.count; i += step) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const d = (x * target.x + y * target.y + z * target.z) / Math.hypot(x, y, z)
    if (d > score) {
      score = d
      best = i
    }
  }
  return best
}
