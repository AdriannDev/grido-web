import gsap from 'gsap'
import { Group, Mesh } from 'three'
import { propGeometry } from './props/index.js'

// x, y, z and size, in scoop radii. The lower corners stay free for the text.
const SLOTS = {
  wide: [
    [-1.98, 0.55, -0.5, 0.62],
    [2.02, 0.92, -0.7, 0.6],
    [-1.3, -0.6, 1.0, 0.35],
    [1.25, -0.48, 0.95, 0.34],
    [-3.15, 0.42, -1.9, 0.52],
    [3.3, 0.98, -1.8, 0.52],
    [0.9, 1.62, -1.5, 0.4],
  ],
  tall: [
    [-1.38, 0.72, -0.6, 0.46],
    [1.4, 0.86, -0.7, 0.45],
    [-1.22, -0.72, 0.9, 0.36],
    [1.26, -0.6, 0.9, 0.37],
    [-1.62, 0.02, -1.4, 0.34],
    [1.66, 0.16, -1.3, 0.34],
    [0.5, 1.5, -1.4, 0.32],
  ],
  square: [
    [-1.42, 0.8, -0.6, 0.46],
    [1.46, 0.9, -0.7, 0.45],
    [-1.22, -0.72, 0.9, 0.34],
    [1.2, -0.68, 0.9, 0.3],
    [-1.5, 0.1, -1.4, 0.3],
    [0.5, 1.5, -1.4, 0.32],
  ],
}

// Long, thin models need a push to look as big as the round ones.
const BOOST = { manjar: 1.75, vanilla: 1.4, banana: 1.25, chocolate: 1.2, shard: 1.15, kataifi: 1.15, cherries: 1.15, mint: 1.15, wafer: 1.1 }

/** The ingredients of the current flavour, floating around the scoop. */
export class PropField {
  constructor(material) {
    this.material = material
    this.group = new Group()
    this.items = []
    this.leaving = []
    this.layout = 'wide'
    this.still = false
    this.depth = 11 // distance to the camera, in scoop radii
    /** Text columns beside the scoop, in scoop radii: beyond x, nothing floats lower than y. */
    this.text = { left: { x: Infinity, y: 0 }, right: { x: Infinity, y: 0 } }
    this.floor = { left: null, right: null }
  }

  show(names, { delay = 0, duration = 0.95 } = {}) {
    this.hide()
    const slots = SLOTS[this.layout]
    this.items = names.slice(0, slots.length).map((name, i) => {
      const geometry = propGeometry(name)
      if (!geometry.boundingSphere) geometry.computeBoundingSphere()
      const pivot = new Group()
      const mesh = new Mesh(geometry, this.material)
      mesh.castShadow = mesh.receiveShadow = true
      mesh.position.copy(geometry.boundingSphere.center).multiplyScalar(-1)
      pivot.add(mesh)
      this.group.add(pivot)
      const item = { pivot, slot: i, size: (BOOST[name] ?? 1) / geometry.boundingSphere.radius, phase: i * 1.9 + names.length, k: 0, out: 0 }
      gsap.to(item, { k: 1, duration: duration + i * 0.05, delay: delay + i * 0.045, ease: this.still ? 'power1.out' : 'back.out(1.5)' })
      return item
    })
  }

  hide() {
    const old = this.items
    this.items = []
    this.leaving.push(...old)
    old.forEach((item, i) => {
      gsap.killTweensOf(item)
      gsap.to(item, {
        out: 1,
        duration: 0.5,
        delay: i * 0.018,
        ease: 'power2.in',
        onComplete: () => {
          item.pivot.removeFromParent()
          this.leaving = this.leaving.filter((other) => other !== item)
        },
      })
    })
  }

  update(time, pointer) {
    const slots = SLOTS[this.layout]
    for (const side of ['left', 'right']) {
      const from = this.floor[side] ?? this.text[side].y
      this.floor[side] = from + (this.text[side].y - from) * 0.1
    }
    for (const item of [...this.items, ...this.leaving]) {
      const [x, rest, z, size] = slots[item.slot]
      const side = x < 0 ? 'left' : 'right'
      const far = this.depth / (this.depth - z)
      const beside = (Math.abs(x) + size) * far > this.text[side].x
      const y = beside ? Math.max(rest, this.floor[side] / far + size * 0.95 + 0.06) : rest
      const { pivot, k, out, phase } = item
      const calm = this.still ? 0 : 1
      const bob = Math.sin(time * 0.9 + phase) * 0.075 * calm
      const push = k * (1 + out * 1.5)
      const near = 1 + z * 0.16
      pivot.position.set(x * push + pointer.x * 0.1 * near, y * push + bob * k - pointer.y * 0.08 * near + Math.sin(k * Math.PI) * 0.25, z * push + out * 3.2)
      pivot.scale.setScalar(Math.max(0.0001, size * item.size * Math.min(k, 1.15) * (1 - out)))
      pivot.rotation.set(
        0.28 + Math.sin(time * 0.6 + phase) * 0.22 * calm + out * 2,
        phase + time * 0.32 * calm * (item.slot % 2 ? 1 : -1) + (1 - Math.min(1, k)) * 5,
        Math.sin(time * 0.5 + phase * 2) * 0.24 * calm + out,
      )
    }
  }
}
