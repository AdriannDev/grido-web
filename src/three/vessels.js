import { CanvasTexture, Color, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector2, Vector3 } from 'three'
import { billow, fbm, noise3, randomFrom, ridged } from './noise.js'
import { ball, blend, paint, rgb, step01, surface } from './props/kit.js'

export const CONE = { height: 3.3, radius: 0.97 }

const coneAt = (angle, v) => {
  const seam = ((angle / (Math.PI * 2) + v * 0.32) % 1 + 1) % 1
  const overlap = 0.045 * step01(0, 0.02, seam) * step01(0.6, 0.35, seam)
  const rho = v * 3.44
  const phi = angle * 0.283
  const X = rho * Math.cos(phi)
  const Y = rho * Math.sin(phi)
  const pitch = 0.215
  const cell = Math.max(Math.pow(Math.abs(Math.cos((X / pitch) * Math.PI)), 5), Math.pow(Math.abs(Math.cos((Y / pitch) * Math.PI)), 5))
  const dipEdge = 0.63 + 0.035 * noise3(Math.cos(angle) * 1.8, Math.sin(angle) * 1.8, 4) + 0.018 * noise3(Math.cos(angle) * 6, Math.sin(angle) * 6, 1)
  const dip = step01(dipEdge, dipEdge + 0.018, v)
  return { overlap, cell, dip, dipEdge, seam }
}

/** Waffle cone dipped in chocolate and peanuts, like the ones in the brand's own photos. */
export function createCone(propMaterial, { around = 190, along = 120 } = {}) {
  const group = new Group()
  const body = surface(
    (u, v) => {
      const angle = -u * Math.PI * 2
      const t = v * 1.02
      const { overlap, cell, dip } = coneAt(angle, Math.min(1, t))
      const grid = 0.034 * cell * (1 - dip * 0.75) * step01(0.02, 0.12, v)
      const r = 0.045 + CONE.radius * Math.min(1, t) + overlap * (1 - dip * 0.6) + grid + dip * (0.055 + 0.012 * noise3(Math.cos(angle) * 3, v * 9, Math.sin(angle) * 3))
      return [Math.cos(angle) * r, -CONE.height + CONE.height * Math.min(1, t), Math.sin(angle) * r]
    },
    around,
    along,
    true,
  )
  paint(body, (x, y, z) => {
    const angle = Math.atan2(z, x)
    const v = (y + CONE.height) / CONE.height
    const { cell, dip, seam } = coneAt(angle, v)
    const toast = fbm(x * 1.5 + 9, y * 1.2, z * 1.5, 3)
    const waffle = blend(blend(rgb('#b56a27'), rgb('#f3c27c'), 0.2 + 0.72 * cell + toast * 0.55), rgb('#8f4a17'), step01(0.03, 0, seam) * 0.55)
    const cocoa = blend(rgb('#2d130a'), rgb('#5a2e1a'), 0.4 + 0.6 * noise3(x * 3, y * 3, z * 3))
    return [...blend(waffle, cocoa, dip), 0.68 - dip * 0.42]
  })
  const cone = new Mesh(body, propMaterial)
  cone.castShadow = cone.receiveShadow = true
  group.add(cone)

  const amount = 330
  const bits = new InstancedMesh(ball(0.5, 2, (x, y, z) => 0.24 * noise3(x * 1.3 + 2, y * 1.3, z * 1.3)), new MeshStandardMaterial({ roughness: 0.5 }), amount)
  const random = randomFrom(21)
  const m = new Matrix4()
  const q = new Quaternion()
  const tone = new Color()
  for (let i = 0; i < amount; i++) {
    const angle = random() * Math.PI * 2
    const { dipEdge } = coneAt(angle, 0.8)
    const v = dipEdge + 0.02 + Math.pow(random(), 0.85) * (0.97 - dipEdge)
    const r = 0.045 + CONE.radius * v + 0.075
    const s = 0.085 + random() * 0.095
    q.set(random() - 0.5, random() - 0.5, random() - 0.5, random() - 0.5).normalize()
    m.compose(new Vector3(Math.cos(angle) * r, -CONE.height + CONE.height * v, Math.sin(angle) * r), q, new Vector3(s * 1.25, s * 0.6, s * 0.9))
    bits.setMatrixAt(i, m)
    bits.setColorAt(i, tone.set('#b8741f').lerp(new Color('#f2c578'), random()))
  }
  bits.castShadow = bits.receiveShadow = true
  group.add(bits)
  return group
}

/** Pot sizes sold by weight. Real proportions, read from the brand's pack shots. */
export const TUBS = {
  cuarto: { top: 1.2, bottom: 0.93, height: 1.42, print: 'wow' },
  medio: { top: 1.55, bottom: 1.2, height: 1.48, print: 'pattern' },
  kilo: { top: 1.78, bottom: 1.4, height: 1.86, print: 'panel' },
}

const BLUE = '#10069f'
const RED = '#e0143c'

function drawWow(ctx, w, h, font) {
  ctx.fillStyle = RED
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.font = `700 ${h * 1.02}px ${font}`
  const word = '¡WOW!'
  const size = ctx.measureText(word).width
  const room = w / 2
  for (let i = 0; i < 2; i++) {
    ctx.save()
    ctx.translate(room * i + room * 0.03, h * 0.87)
    ctx.scale((room * 0.94) / size, 1)
    ctx.fillText(word, 0, 0)
    ctx.restore()
  }
}

/** The pack pattern is the wordmark taken apart: rings, open bowls, dots and stems. */
function drawPattern(ctx, w, h) {
  ctx.fillStyle = BLUE
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = ctx.fillStyle = '#fff'
  ctx.lineCap = 'round'
  const n = 13
  const step = w / n
  const stroke = step * 0.23
  ctx.lineWidth = stroke
  for (let i = -1; i <= n; i++) {
    const x = i * step + step * 0.5
    ctx.beginPath()
    ctx.arc(x, h * 0.115, step * 0.3, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x - step * 0.24, h * 0.42, step * 0.31, Math.PI * 0.05, Math.PI * 1.45)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x - step * 0.1, h * 0.635, stroke * 0.62, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(x + step * 0.2, h * 0.665)
    ctx.lineTo(x + step * 0.42, h * 0.735)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - step * 0.3, h * 0.75)
    ctx.lineTo(x + step * 0.08, h * 0.98)
    ctx.moveTo(x - step * 0.04, h * 0.88)
    ctx.quadraticCurveTo(x + step * 0.1, h * 0.8, x + step * 0.24, h * 0.86)
    ctx.stroke()
  }
}

function drawPanel(ctx, w, h, logo) {
  drawPattern(ctx, w, h)
  const pw = w * 0.21
  for (const cx of [w * 0.25, w * 0.75]) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(cx - pw / 2 - w * 0.002, 0, pw + w * 0.004, h)
    ctx.fillStyle = BLUE
    ctx.fillRect(cx - pw / 2, 0, pw, h)
    if (logo) {
      const lw = pw * 0.72
      const lh = (lw * logo.height) / logo.width
      ctx.drawImage(logo, cx - lw / 2, h * 0.5 - lh / 2, lw, lh)
    }
  }
}

export function createTub(kind, { font, logo } = {}) {
  const { top, bottom, height, print } = TUBS[kind]
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 420
  const ctx = canvas.getContext('2d')
  if (print === 'wow') drawWow(ctx, canvas.width, canvas.height, font)
  else if (print === 'pattern') drawPattern(ctx, canvas.width, canvas.height)
  else drawPanel(ctx, canvas.width, canvas.height, logo)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  const group = new Group()
  const sleeve = new Mesh(new LatheGeometry([new Vector2(bottom, 0), new Vector2(top, height)], 96), new MeshStandardMaterial({ map: texture, roughness: 0.42, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.3 }))
  const card = new MeshStandardMaterial({ color: '#fdfdfb', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 })
  const rim = new Mesh(
    new LatheGeometry(
      [[top - 0.02, height - 0.05], [top + 0.045, height - 0.045], [top + 0.075, height - 0.005], [top + 0.06, height + 0.045], [top + 0.01, height + 0.055], [top - 0.045, height + 0.03], [top - 0.06, height - 0.06], [bottom - 0.06, 0.06], [0, 0.06]].map(([x, y]) => new Vector2(x, y)),
      96,
    ),
    card,
  )
  const foot = new Mesh(new LatheGeometry([[0, 0.02], [bottom - 0.04, 0.02], [bottom - 0.02, -0.02], [bottom + 0.004, 0.0]].map(([x, y]) => new Vector2(x, y)), 72), card)
  for (const mesh of [sleeve, rim, foot]) {
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  group.userData = { top, bottom, height, dispose: () => texture.dispose() }
  return group
}

/**
 * One flavour's share of a pot, paddled in with a spatula: a wedge that domes
 * over the rim and dips where it meets its neighbour.
 */
export function buildFillGeometry({ from, to, radius, seed = 1, around = 90, along = 60 }) {
  const o = seed * 9.7
  const span = to - from
  const full = span > Math.PI * 1.99
  const cavity = []
  const torn = []
  const heightAt = (x, z, r, edge) => {
    const wx = 0.4 * noise3(x * 1.3 + o, 0.3, z * 1.3)
    const wz = 0.4 * noise3(x * 1.3, 5.1, z * 1.3 + o)
    const fold = billow((x + wx) * 1.75 + o, 0.7, (z + wz) * 1.75, 3)
    const crest = ridged((x + wx) * 1.5, 2.2 + o, (z + wz) * 1.5, 3)
    const crumb = billow((x + wx) * 6, 1.4, (z + wz) * 6, 2)
    const dome = 0.34 * Math.sqrt(Math.max(0, 1 - Math.pow(r / radius, 2.6)))
    const mass = (dome + 0.3 * (fold - 0.3) + 0.14 * (crest - 0.4) + 0.05 * crumb) * edge
    return { y: mass - 0.34 * (1 - edge), fold, crumb }
  }
  const geometry = surface(
    (u, v) => {
      const angle = from + u * span
      const r = v * radius
      const x = Math.cos(angle) * r
      const z = Math.sin(angle) * r
      const toWall = full ? 1 : Math.min(u, 1 - u) * span * Math.max(r, 0.02)
      const edge = Math.min(full ? 1 : step01(0, 0.13, toWall + 0.02), 1)
      const { y, fold, crumb } = heightAt(x, z, r, edge)
      cavity.push(Math.min(1, step01(0.24, 0.03, fold) * 0.75 + step01(0.2, 0.02, crumb) * 0.4 + (1 - edge) * 0.7))
      torn.push(0.75)
      const tuck = 1 + Math.min(0, y) * 0.26
      return [x * tuck, y, z * tuck]
    },
    around,
    along,
  )
  geometry.setAttribute('aCav', new Float32BufferAttribute(cavity, 1))
  geometry.setAttribute('aTorn', new Float32BufferAttribute(torn, 1))
  return geometry
}
