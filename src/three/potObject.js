import gsap from 'gsap'
import { Group, Mesh, Vector3 } from 'three'
import { createChunks } from './chunks.js'
import { createIceCreamMaterial } from './iceCreamMaterial.js'
import { randomFrom } from './noise.js'
import { Scoop } from './scoopObject.js'
import { buildFillGeometry, createTub, TUBS } from './vessels.js'

const cache = new Map()
function wedge(size, count, i) {
  const key = `${size}-${count}-${i}`
  if (!cache.has(key)) {
    const turn = (Math.PI * 2) / count
    cache.set(key, buildFillGeometry({ from: i * turn + 0.6, to: (i + 1) * turn + 0.6, radius: TUBS[size].top - 0.045, seed: i + count * 3, around: Math.round(54 + 70 / count), along: 58 }))
  }
  return cache.get(key)
}

function scatterOnFill(geometry, amount, seed) {
  const random = randomFrom(seed + 5)
  const { position, normal } = geometry.attributes
  const spots = []
  for (let guard = 0; spots.length < amount && guard < amount * 40; guard++) {
    const i = Math.floor(random() * position.count)
    const point = new Vector3().fromBufferAttribute(position, i)
    if (point.y < 0.02 || spots.some((spot) => spot.point.distanceToSquared(point) < 0.03)) continue
    spots.push({ point, normal: new Vector3().fromBufferAttribute(normal, i), spin: random() * 6.28, size: random(), tilt: random() })
  }
  return spots
}

/** The pot being filled: brand tub, paddled ice cream and a scoop that falls in with each new flavour. */
export class PotObject {
  constructor({ scoopGeometry, keyDirection, brand, still }) {
    this.key = keyDirection
    this.brand = brand
    this.still = still
    this.group = new Group()
    this.body = new Group()
    this.group.add(this.body)
    this.tubs = {}
    this.fills = []
    this.press = { value: 0 }
    this.swap = { value: 1 }
    this.size = null
    this.falling = new Scoop(scoopGeometry, { look: { base: '#fff', deep: '#fff' }, chunks: [] }, keyDirection, 9)
    this.falling.group.visible = false
    this.body.add(this.falling.group)
  }

  get metrics() {
    return TUBS[this.size ?? 'medio']
  }

  #squash(power = 1) {
    if (this.still) return
    gsap.killTweensOf(this.press)
    gsap.timeline().to(this.press, { value: power, duration: 0.09, ease: 'power2.out' }).to(this.press, { value: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.34)' })
  }

  set(size, flavors, added = null) {
    const resized = size !== this.size
    if (resized) {
      const change = () => {
        this.size = size
        this.tubs[size] ??= createTub(size, this.brand)
        for (const [id, tub] of Object.entries(this.tubs)) tub.visible = id === size
        this.body.add(this.tubs[size])
        this.#fill(flavors)
      }
      if (this.size === null || this.still) change()
      else gsap.timeline().to(this.swap, { value: 0, duration: 0.2, ease: 'power2.in' }).add(change).to(this.swap, { value: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' })
      return
    }
    if (added && !this.still) this.#drop(added, flavors)
    else {
      this.#fill(flavors)
      this.#squash(0.6)
    }
  }

  #drop(flavor, flavors) {
    const { group } = this.falling
    this.falling.set(flavor)
    this.fall?.kill()
    const { height, top } = this.metrics
    const scale = top * 0.52
    group.visible = true
    group.rotation.set(0, 0, 0)
    const at = { y: height + 7, flat: 0 }
    const place = () => {
      group.position.set(0, at.y, 0)
      group.scale.set(scale * (1 + at.flat * 0.9), scale * (1 - at.flat * 0.75), scale * (1 + at.flat * 0.9))
      group.rotation.y = at.y * 0.6
    }
    place()
    this.fall = gsap
      .timeline({ onUpdate: place })
      .to(at, { y: height + 0.45, duration: 0.42, ease: 'power2.in' })
      .to(at, { y: height + 0.1, flat: 1, duration: 0.11, ease: 'power1.out' })
      .add(() => {
        group.visible = false
        this.#fill(flavors)
      })
      .add(() => this.#squash(1), 0.42)
  }

  #fill(flavors) {
    for (const mesh of this.fills) {
      gsap.killTweensOf(mesh.scale)
      mesh.removeFromParent()
      mesh.material.dispose()
      for (const piece of mesh.children) {
        piece.material.dispose()
        piece.dispose()
      }
    }
    this.fills = flavors.map((flavor, i) => {
      const geometry = wedge(this.size, flavors.length, i)
      const mesh = new Mesh(geometry, createIceCreamMaterial(flavor.look, this.key))
      mesh.castShadow = mesh.receiveShadow = true
      mesh.position.y = this.metrics.height - 0.02
      const pieces = createChunks(geometry, flavor.chunks, i + 3, { scatter: scatterOnFill, share: 1.5 / flavors.length })
      if (pieces.length) mesh.add(...pieces)
      this.body.add(mesh)
      if (!this.still) gsap.fromTo(mesh.scale, { y: 0.15 }, { y: 1, duration: 0.8, delay: i * 0.05, ease: 'elastic.out(1.1, 0.42)' })
      return mesh
    })
  }

  update({ x, y, scale, turn, tilt }) {
    const { height } = this.metrics
    const p = this.press.value
    this.group.position.set(x, y, 0)
    this.group.rotation.set(tilt, 0, 0)
    this.group.scale.setScalar(Math.max(0.0001, scale * this.swap.value))
    this.body.rotation.y = turn + (1 - this.swap.value) * 5
    this.body.scale.set(1 + p * 0.07, 1 - p * 0.13, 1 + p * 0.07)
    this.body.position.y = -height * 0.62
  }
}
