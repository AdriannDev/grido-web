import { sizes } from '../data/products.js'

const listeners = new Set()

/** The visitor's pot: one size and up to `size.max` flavours. */
export const order = {
  size: sizes[1],
  picks: [],
  touched: false,

  has(flavor) {
    return this.picks.includes(flavor)
  },

  /** Adds a flavour; a full pot moves up to the next size. Returns false when 1 kg is already full. */
  add(flavor, { auto = false } = {}) {
    if (this.has(flavor)) return true
    if (this.picks.length >= this.size.max) {
      const next = sizes[sizes.indexOf(this.size) + 1]
      if (!next) return false
      this.size = next
    }
    this.picks = [...this.picks, flavor]
    if (!auto) this.touched = true
    this.emit(auto ? null : flavor)
    return true
  },

  remove(flavor) {
    this.picks = this.picks.filter((pick) => pick !== flavor)
    this.touched = true
    this.emit()
  },

  toggle(flavor) {
    if (!this.has(flavor)) return this.add(flavor)
    this.remove(flavor)
    return true
  },

  resize(size) {
    this.size = size
    this.picks = this.picks.slice(0, size.max)
    this.touched = true
    this.emit()
  },

  emit(added = null) {
    for (const listener of listeners) listener(added)
  },

  watch(listener) {
    listeners.add(listener)
    listener(null)
  },
}
