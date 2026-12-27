import gsap from 'gsap'
import { Group, Mesh } from 'three'
import { createChunks } from './chunks.js'
import { createIceCreamMaterial } from './iceCreamMaterial.js'

/** A scoop that can change flavour in place: the new one pours over the old one. */
export class Scoop {
  constructor(geometry, flavor, keyDirection, seed = 1) {
    this.geometry = geometry
    this.seed = seed
    this.flavor = flavor
    this.group = new Group()
    this.material = createIceCreamMaterial(flavor.look, keyDirection)
    this.mesh = new Mesh(geometry, this.material)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
    this.group.add(this.mesh)
    this.pieces = this.#embed(flavor)
    this.tween = null
  }

  #embed(flavor) {
    const pieces = createChunks(this.geometry, flavor.chunks, this.seed)
    if (pieces.length) this.group.add(...pieces)
    return pieces
  }

  #drop(pieces) {
    for (const piece of pieces) {
      piece.removeFromParent()
      piece.material.dispose()
      piece.dispose()
    }
  }

  /** Swap with no animation. */
  set(flavor) {
    this.tween?.progress(1)
    if (flavor === this.flavor) return
    this.flavor = flavor
    this.#drop(this.pieces)
    this.pieces = this.#embed(flavor)
    this.material.userData.setLook(flavor.look)
  }

  change(flavor, { duration = 0.95, delay = 0 } = {}) {
    this.tween?.progress(1)
    if (flavor === this.flavor) return
    this.flavor = flavor
    const { pourTo, settle, mix } = this.material.userData
    const old = this.pieces
    const next = this.#embed(flavor)
    this.pieces = next
    next.forEach((piece) => (piece.userData.grow.value = 0.0001))
    pourTo(flavor.look)
    this.tween = gsap
      .timeline({
        delay,
        onComplete: () => {
          settle()
          this.#drop(old)
          this.tween = null
        },
      })
      .fromTo(mix, { value: 0 }, { value: 1, duration, ease: 'power1.inOut' }, 0)
    if (old.length) this.tween.to(old.map((piece) => piece.userData.grow), { value: 0.0001, duration: duration * 0.45, ease: 'power2.in' }, 0)
    if (next.length) this.tween.to(next.map((piece) => piece.userData.grow), { value: 1, duration: duration * 0.6, ease: 'back.out(2.2)', stagger: 0.08 }, duration * 0.55)
  }
}
