import { BackSide, BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, Vector3 } from 'three'

/** Studio softboxes baked into a small environment map: cheap, and it gives syrup and fruit real highlights. */
export function createStudio(renderer) {
  const room = new Scene()
  const wall = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: new Color(0.52, 0.52, 0.56), side: BackSide }))
  room.add(wall)
  const softbox = (w, h, x, y, z, power) => {
    const box = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(power, power, power * 0.97) }))
    box.position.set(x, y, z)
    box.lookAt(0, 0, 0)
    room.add(box)
  }
  softbox(7, 5, -6, 7, 5, 7)
  softbox(3, 8, 8, 2, 3, 3.2)
  softbox(8, 3, 0, 9, -3, 3)
  softbox(5, 5, -3, 1, -9, 1.6)
  const generator = new PMREMGenerator(renderer)
  const texture = generator.fromScene(room, 0.03).texture
  generator.dispose()
  room.traverse((node) => {
    node.geometry?.dispose()
    node.material?.dispose()
  })
  return texture
}

export function createLights({ shadowSize = 1024 } = {}) {
  const key = new DirectionalLight('#fff4e4', 2.7)
  key.position.set(-3.4, 5.6, 4.6)
  key.castShadow = shadowSize > 0
  if (shadowSize > 0) {
    key.shadow.mapSize.set(shadowSize, shadowSize)
    key.shadow.radius = 5
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.025
    const cam = key.shadow.camera
    cam.left = cam.bottom = -4
    cam.right = cam.top = 4
    cam.near = 0.5
    cam.far = 16
  }
  const rim = new DirectionalLight('#ffffff', 1.1)
  rim.position.set(4.5, 2.5, -4)
  const sky = new HemisphereLight('#ffffff', '#a98f98', 0.35)
  return { key, rim, sky }
}

/** Key light direction in view space, refreshed each frame for the subsurface term. */
export function keyInView(light, camera, target = new Vector3()) {
  return target.copy(light.position).sub(light.target.position).normalize().transformDirection(camera.matrixWorldInverse)
}
