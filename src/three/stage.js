import { NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { createLights, createStudio, keyInView } from './lighting.js'
import { createPour } from './pour.js'

const FOV = 26
export const DISTANCE = 20
const HALF_TAN = Math.tan((FOV * Math.PI) / 360)

/** One transparent canvas over the page. Objects are placed in CSS pixels, so 3D and type share a layout. */
export function createStage(canvas, { small = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.4, 60)
  camera.position.z = DISTANCE
  scene.environment = createStudio(renderer)
  scene.environmentIntensity = 0.42
  const lights = createLights({ shadowSize: small ? 1024 : 2048 })
  const lightOffset = lights.key.position.clone()
  scene.add(lights.key, lights.key.target, lights.rim, lights.sky)
  const keyDirection = new Vector3()

  const pour = createPour()
  scene.add(pour.mesh)

  const view = { width: 1, height: 1, unit: 1 }
  const ceiling = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.5)
  let ratio = ceiling

  function resize() {
    view.width = canvas.clientWidth || window.innerWidth
    view.height = canvas.clientHeight || window.innerHeight
    view.unit = (2 * DISTANCE * HALF_TAN) / view.height
    camera.aspect = view.width / view.height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(ratio)
    renderer.setSize(view.width, view.height, false)
    pour.resize(camera.aspect)
  }

  /** CSS pixel → world position on the plane at depth z that covers that same pixel. */
  function point(x, y, z = 0, out = new Vector3()) {
    const k = ((DISTANCE - z) / DISTANCE) * view.unit
    return out.set((x - view.width / 2) * k, (view.height / 2 - y) * k, z)
  }

  /** Follows the subject with the key light so its shadow map stays sharp. */
  function light(target, half) {
    lights.key.target.position.copy(target)
    lights.key.position.copy(target).addScaledVector(lightOffset, Math.max(1, half / 3.4))
    const cam = lights.key.shadow.camera
    if (Math.abs(cam.right - half) > 0.05) {
      cam.left = cam.bottom = -half
      cam.right = cam.top = half
      cam.far = 10 + half * 5
      cam.updateProjectionMatrix()
    }
  }

  // If a weak GPU cannot keep up, trade resolution for smoothness.
  let sum = 0
  let samples = 0
  function adapt(ms) {
    if (ms > 120 || document.hidden) return
    sum += ms
    if (++samples < 50) return
    const mean = sum / samples
    sum = samples = 0
    if (mean > 27 && ratio > 0.72) {
      ratio = Math.max(0.7, ratio * 0.84)
      resize()
    }
  }

  function render() {
    keyInView(lights.key, camera, keyDirection)
    renderer.render(scene, camera)
  }

  resize()
  return { renderer, scene, camera, view, pour, keyDirection, resize, point, light, adapt, render, get ratio() { return ratio } }
}
