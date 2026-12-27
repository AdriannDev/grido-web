import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, IcosahedronGeometry, Matrix4, Quaternion, Euler, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

const cache = new Map()

/** Hex to linear RGB, cached: these run once per vertex. */
export function rgb(hex) {
  if (!cache.has(hex)) {
    const c = new Color(hex)
    cache.set(hex, [c.r, c.g, c.b])
  }
  return cache.get(hex)
}

export const blend = (a, b, t) => {
  const k = Math.min(1, Math.max(0, t))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

export const step01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Grid surface from fn(u, v) -> [x, y, z]; u wraps around when `loop` is set. */
export function surface(fn, us, vs, loop = false) {
  const cols = loop ? us : us + 1
  const position = new Float32Array(cols * (vs + 1) * 3)
  let p = 0
  for (let j = 0; j <= vs; j++) {
    for (let i = 0; i < cols; i++) {
      const [x, y, z] = fn(i / us, j / vs)
      position[p++] = x
      position[p++] = y
      position[p++] = z
    }
  }
  const index = []
  for (let j = 0; j < vs; j++) {
    for (let i = 0; i < us; i++) {
      const i1 = loop ? (i + 1) % us : i + 1
      const a = j * cols + i
      const b = j * cols + i1
      index.push(a, b, b + cols, a, b + cols, a + cols)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** Arc-length lookup on a [radius, y] profile: at(0..1) -> { x: radius, y }. */
export function alongProfile(profile) {
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal')
  return (v) => curve.getPointAt(Math.min(1, Math.max(0, v)))
}

/** Solid of revolution. profile: [[radius, y], ...] from bottom to top. */
export function turned(profile, { around = 48, along = 40, arc = 1, shape } = {}) {
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal')
  const points = curve.getSpacedPoints(along)
  return surface(
    (u, v) => {
      const point = points[Math.round(v * along)]
      const angle = -u * Math.PI * 2 * arc
      const extra = shape ? shape(-angle, v, point) : 0
      const r = Math.max(0, point.x + (Array.isArray(extra) ? extra[0] : extra))
      return [Math.cos(angle) * r, point.y + (Array.isArray(extra) ? extra[1] : 0), Math.sin(angle) * r]
    },
    around,
    along,
    arc === 1,
  )
}

/** Displaced sphere. shift(x, y, z) works on the unit direction. */
export function ball(radius = 0.5, detail = 12, shift, scale = [1, 1, 1]) {
  let geometry = new IcosahedronGeometry(1, detail)
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  geometry = mergeVertices(geometry, 1e-4)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const r = radius * (1 + (shift ? shift(x, y, z) : 0))
    position.setXYZ(i, x * r * scale[0], y * r * scale[1], z * r * scale[2])
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Rounded box with subdivided faces, so its sides can be crumbled too. */
export function box(w, h, d, radius = 0.06, segments = 10) {
  let geometry = new BoxGeometry(w, h, d, segments, segments, segments)
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  geometry = mergeVertices(geometry, 1e-4)
  const position = geometry.attributes.position
  const half = [w / 2, h / 2, d / 2]
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const core = p.map((v, k) => Math.max(-half[k] + radius, Math.min(half[k] - radius, v)))
    const out = p.map((v, k) => v - core[k])
    const len = Math.hypot(...out)
    if (len > 1e-6) position.setXYZ(i, ...core.map((v, k) => v + (out[k] / len) * radius))
  }
  geometry.computeVertexNormals()
  return geometry
}

export function tube(points, radius, segments = 24, sides = 8) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  const geometry = new TubeGeometry(curve, segments, radius, sides, false)
  geometry.deleteAttribute('uv')
  return geometry
}

/** Curled leaf lying along +z, base at the origin. */
export function leaf(length, width, curl = 0.25, { lobes = 0, fold = 0.12, us = 10, vs = 18 } = {}) {
  return surface(
    (u, v) => {
      const side = u * 2 - 1
      const saw = lobes ? 1 + 0.12 * Math.abs(Math.sin(v * Math.PI * lobes)) : 1
      const half = width * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.85) * saw
      return [side * half, curl * v * v * length + Math.abs(side) * fold * half * 2, v * length]
    },
    us,
    vs,
  )
}

export function displace(geometry, fn) {
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const d = fn(x, y, z)
    position.setXYZ(i, x + normal.getX(i) * d, y + normal.getY(i) * d, z + normal.getZ(i) * d)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Vertex paint. fn(x, y, z, nx, ny, nz) -> [r, g, b, roughness]. A hex paints it flat. */
export function paint(geometry, fn, roughness = 0.5) {
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  const colors = new Float32Array(position.count * 4)
  const flat = typeof fn === 'string' ? rgb(fn) : null
  for (let i = 0; i < position.count; i++) {
    const c = flat ?? fn(position.getX(i), position.getY(i), position.getZ(i), normal.getX(i), normal.getY(i), normal.getZ(i))
    colors[i * 4] = c[0]
    colors[i * 4 + 1] = c[1]
    colors[i * 4 + 2] = c[2]
    colors[i * 4 + 3] = c[3] ?? roughness
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 4))
  return geometry
}

const matrix = new Matrix4()
const quaternion = new Quaternion()
const euler = new Euler()

export function put(geometry, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], scale = 1) {
  const s = Array.isArray(scale) ? new Vector3(...scale) : new Vector3(scale, scale, scale)
  matrix.compose(new Vector3(x, y, z), quaternion.setFromEuler(euler.set(rx, ry, rz)), s)
  return geometry.applyMatrix4(matrix)
}

export function join(parts) {
  const ready = parts.map((part) => {
    for (const name of Object.keys(part.attributes)) if (!['position', 'normal', 'color'].includes(name)) part.deleteAttribute(name)
    return part.index ? part : mergeVertices(part)
  })
  return mergeGeometries(ready, false)
}

/** Evenly spread directions on a sphere. */
export function spread(count, i) {
  const y = 1 - ((i + 0.5) / count) * 2
  const r = Math.sqrt(1 - y * y)
  const a = i * 2.399963
  return [Math.cos(a) * r, y, Math.sin(a) * r]
}

/** Half of a turned fruit with its cut face towards +z. face(x, y, r01) paints the flesh. */
export function halved(profile, { around = 40, along = 40, skin, face, relief, faceColumns = 48 }) {
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal')
  const points = curve.getSpacedPoints(along)
  const shell = surface(
    (u, v) => {
      const point = points[Math.round(v * along)]
      const a = Math.PI + u * Math.PI
      return [Math.cos(a) * point.x, point.y, Math.sin(a) * point.x]
    },
    around,
    along,
  )
  const cut = surface(
    (u, v) => {
      const point = points[Math.round(v * along)]
      const s = u * 2 - 1
      const x = s * point.x
      return [x, point.y, relief ? relief(x, point.y, Math.abs(s)) : 0]
    },
    faceColumns,
    along,
  )
  return join([paint(shell, skin), paint(cut, (x, y) => face(x, y))])
}
