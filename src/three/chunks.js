import { Color, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three'
import { noise3 } from './noise.js'
import { ball, box, displace } from './props/kit.js'
import { scatterOnScoop } from './scoop.js'

/** Small pieces that sit inside the ice cream itself. */
const shapes = {
  chip: () => displace(box(1, 0.3, 0.62, 0.04, 4), (x, y, z) => 0.3 * noise3(x * 2.2 + 1, y * 2, z * 2.2)),
  rock: () => ball(0.5, 4, (x, y, z) => 0.34 * noise3(x * 1.35 + 3, y * 1.35, z * 1.35)),
  cube: () => displace(box(0.86, 0.7, 0.8, 0.14, 5), (x, y, z) => 0.16 * noise3(x * 2.4 + 7, y * 2.4, z * 2.4)),
  round: () => ball(0.5, 8),
  seed: () => ball(0.5, 5, null, [0.62, 1.2, 0.4]),
  strip: () => displace(box(1.3, 0.16, 0.2, 0.05, 5), (x, y, z) => 0.22 * noise3(x * 1.7 + 5, y * 2, z * 2)),
}
const built = new Map()
const shapeOf = (name) => {
  if (!built.has(name)) built.set(name, shapes[name]())
  return built.get(name)
}

const UP = new Vector3(0, 1, 0)

/** Embeds the flavour's pieces in a scoop. `grow` (0..1) lets them pop in and out. */
export function createChunks(geometry, pieces, seed = 1, { scatter = scatterOnScoop, share = 1 } = {}) {
  return pieces.map((piece, i) => {
    const spots = scatter(geometry, Math.max(4, Math.round(piece.count * share)), seed * 7 + i * 13)
    const material = new MeshStandardMaterial({ roughness: piece.rough ?? 0.4 })
    const grow = { value: 1 }
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uGrow = grow
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uGrow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= uGrow;')
    }
    material.customProgramCacheKey = () => 'chunk'
    const mesh = new InstancedMesh(shapeOf(piece.shape), material, spots.length)
    const light = new Color(piece.light ?? piece.color)
    const dark = new Color(piece.color)
    const m = new Matrix4()
    const q = new Quaternion()
    const spin = new Quaternion()
    const size = new Vector3()
    const tone = new Color()
    spots.forEach((spot, k) => {
      const s = piece.size * (0.65 + spot.size * 0.7)
      q.setFromUnitVectors(UP, spot.normal).multiply(spin.setFromAxisAngle(UP, spot.spin))
      q.multiply(spin.setFromAxisAngle(new Vector3(1, 0, 0), (spot.tilt - 0.5) * 1.1))
      size.set(s, s * (piece.flat ?? 1), s)
      const depth = piece.sink ?? 0.18
      m.compose(spot.point.clone().addScaledVector(spot.normal, -s * depth), q, size)
      mesh.setMatrixAt(k, m)
      mesh.setColorAt(k, tone.copy(dark).lerp(light, spot.size))
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.userData.grow = grow
    return mesh
  })
}
