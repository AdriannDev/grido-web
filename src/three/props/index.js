import { DoubleSide, MeshStandardMaterial } from 'three'
import * as fruits from './fruits.js'
import * as treats from './treats.js'

const makers = { ...fruits, ...treats }
const geometries = new Map()

export const propNames = Object.keys(makers)

export function propGeometry(name) {
  if (!makers[name]) throw new Error(`Ingrediente 3D desconocido: ${name}`)
  if (!geometries.has(name)) geometries.set(name, makers[name]())
  return geometries.get(name)
}

/** One material for every ingredient: vertex alpha carries roughness, so fruit shines and crumbs do not. */
export function createPropMaterial(keyDirection) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, side: DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uKey = { value: keyDirection }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uKey;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vColor.a;')
      .replace(
        '#include <lights_fragment_end>',
        /* glsl */ `#include <lights_fragment_end>
        {
          float wrap = clamp(dot(normal, uKey) * 0.5 + 0.5, 0.0, 1.0);
          float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (0.2 * wrap * wrap + 0.14 * rim);
        }`,
      )
  }
  material.customProgramCacheKey = () => 'prop'
  return material
}
