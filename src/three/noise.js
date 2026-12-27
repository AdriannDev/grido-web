import { Data3DTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three'

/** Gradient noise with an optional integer period, so volumes can tile. */
const table = new Uint8Array(512)
{
  const p = Array.from({ length: 256 }, (_, i) => i)
  let x = 90210
  for (let i = 255; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    const j = x % (i + 1)
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) table[i] = p[i & 255]
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a, b, t) => a + (b - a) * t

function grad(hash, x, y, z) {
  const h = hash & 15
  const u = h < 8 ? x : y
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v)
}

export function noise3(x, y, z, period = 256) {
  const fx = Math.floor(x)
  const fy = Math.floor(y)
  const fz = Math.floor(z)
  const wrap = (n) => (((n % period) + period) % period) & 255
  const X = wrap(fx)
  const Y = wrap(fy)
  const Z = wrap(fz)
  const X1 = wrap(fx + 1)
  const Y1 = wrap(fy + 1)
  const Z1 = wrap(fz + 1)
  const dx = x - fx
  const dy = y - fy
  const dz = z - fz
  const u = fade(dx)
  const v = fade(dy)
  const w = fade(dz)
  const h = (i, j, k) => table[table[table[i] + j] + k]
  return mix(
    mix(
      mix(grad(h(X, Y, Z), dx, dy, dz), grad(h(X1, Y, Z), dx - 1, dy, dz), u),
      mix(grad(h(X, Y1, Z), dx, dy - 1, dz), grad(h(X1, Y1, Z), dx - 1, dy - 1, dz), u),
      v,
    ),
    mix(
      mix(grad(h(X, Y, Z1), dx, dy, dz - 1), grad(h(X1, Y, Z1), dx - 1, dy, dz - 1), u),
      mix(grad(h(X, Y1, Z1), dx, dy - 1, dz - 1), grad(h(X1, Y1, Z1), dx - 1, dy - 1, dz - 1), u),
      v,
    ),
    w,
  )
}

export function fbm(x, y, z, octaves = 3) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * f, y * f, z * f)
    f *= 2.03
    amp *= 0.5
  }
  return sum
}

/** Sharp creases, 0..1. High values are the crests. */
export function ridged(x, y, z, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let f = 1
  let prev = 1
  let total = 0
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise3(x * f, y * f, z * f)) * 1.6
    const c = Math.max(0, n)
    sum += c * c * amp * prev
    total += amp
    prev = Math.min(1, c * 1.4)
    f *= 2.1
    amp *= 0.55
  }
  return sum / total
}

/** Puffy crumbs: round hills with sharp valleys, 0..1. */
export function billow(x, y, z, octaves = 3) {
  let sum = 0
  let amp = 0.5
  let f = 1
  let total = 0
  for (let i = 0; i < octaves; i++) {
    sum += Math.min(1, Math.abs(noise3(x * f, y * f, z * f)) * 1.9) * amp
    total += amp
    f *= 2.15
    amp *= 0.48
  }
  return sum / total
}

export function randomFrom(seed) {
  let s = (seed * 2654435761) >>> 0 || 1
  return () => {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    return s / 4294967296
  }
}

let volume = null

/**
 * One tiling RGBA volume shared by every ice cream material.
 * r: soft marbling, g: warp, b: pores, a: grain.
 */
export function noiseVolume(size = 64) {
  if (volume) return volume
  const data = new Uint8Array(size * size * size * 4)
  const tile = (x, y, z, period, octaves) => {
    let sum = 0
    let amp = 0.5
    let f = period
    for (let o = 0; o < octaves; o++) {
      sum += amp * noise3(x * f + o * 31, y * f, z * f, f)
      f *= 2
      amp *= 0.5
    }
    return sum
  }
  const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)))
  let i = 0
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size
        const v = y / size
        const w = z / size
        data[i++] = byte(0.5 + tile(u, v, w, 4, 3) * 0.95)
        data[i++] = byte(0.5 + tile(v, w, u, 5, 2) * 0.95)
        data[i++] = byte(0.5 + tile(w, u, v, 12, 2) * 0.95)
        data[i++] = byte(0.5 + tile(u, w, v, 24, 1) * 1.3)
      }
    }
  }
  volume = new Data3DTexture(data, size, size, size)
  volume.format = RGBAFormat
  volume.type = UnsignedByteType
  volume.minFilter = LinearMipmapLinearFilter
  volume.magFilter = LinearFilter
  volume.wrapS = volume.wrapT = volume.wrapR = RepeatWrapping
  volume.generateMipmaps = true
  volume.unpackAlignment = 1
  volume.needsUpdate = true
  return volume
}
