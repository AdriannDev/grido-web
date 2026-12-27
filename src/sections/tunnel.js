import { isCompact } from '../lib/compact.js'

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const LENS = 900
const GAP = 640
const LEAD = 760 // depth between the opening words and the first photo

/** Photos from the brand's Instagram. x and y are offsets from the centre in % of the window, w is the width in vw. */
const SHOTS = [
  { id: 'lucuma', w: 500, h: 500, at: [-31, -9, 29], phone: [-24, -17, 58] },
  { id: 'dubai', w: 1080, h: 641, at: [31, 13, 38], phone: [22, 19, 74] },
  { id: 'oreo', w: 400, h: 438, at: [28, -20, 25], phone: [25, -20, 54] },
  { id: 'bombones', w: 885, h: 1300, at: [-30, 15, 24], phone: [-25, 18, 54] },
  { id: 'doble-crunch', w: 450, h: 550, at: [31, 4, 25], phone: [25, -14, 54] },
  { id: 'torta', w: 1040, h: 1060, at: [-32, -14, 31], phone: [-23, 18, 62] },
  { id: 'naranja', w: 400, h: 438, at: [-29, 17, 25], phone: [25, -18, 54] },
  { id: 'bocaditos', w: 544, h: 405, at: [31, -16, 33], phone: [-22, 17, 66] },
  { id: 'postres', w: 1400, h: 816, at: [-33, 6, 40], phone: [20, -19, 78] },
  { id: 'familiar', w: 1500, h: 781, at: [33, 18, 40], phone: [-20, 20, 78] },
]
const DEPTH = LEAD * 2 + GAP * (SHOTS.length - 1)

export function createTunnel({ reduced }) {
  const section = document.querySelector('#redes')
  const pin = section.querySelector('.tunnel__pin')
  const space = section.querySelector('.tunnel__space')
  const [first, last] = section.querySelectorAll('.tunnel__word')
  const link = section.querySelector('.tunnel__link')
  space.innerHTML = SHOTS.map((shot) => `<img src="${import.meta.env.BASE_URL}img/social/${shot.id}.webp" width="${shot.w}" height="${shot.h}" alt="" loading="lazy" decoding="async">`).join('')
  const photos = [...space.children]
  section.classList.toggle('tunnel--flat', reduced)

  function place(node, x, y, z, tilt = 0) {
    const hidden = z < -4300 || z > 730
    node.style.visibility = hidden ? 'hidden' : 'visible'
    if (hidden) return
    const scale = LENS / (LENS - z)
    const opacity = Math.min(clamp((z + 4300) / 1500), clamp((730 - z) / 260))
    node.style.opacity = opacity.toFixed(3)
    node.style.transform = `translate(-50%, -50%) translate3d(${(x * scale).toFixed(1)}px, ${(y * scale).toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotate(${tilt}deg)`
  }

  function frame(pointer) {
    if (reduced) return
    const box = section.getBoundingClientRect()
    const vh = pin.clientHeight
    if (box.top > vh || box.bottom < 0) return
    const width = pin.clientWidth
    const phone = isCompact()
    const travel = clamp(-box.top / (box.height - vh)) * DEPTH
    const sx = -pointer.x * 26
    const sy = -pointer.y * 18
    place(first, sx, sy, travel)
    photos.forEach((photo, i) => {
      const [x, y] = phone ? SHOTS[i].phone : SHOTS[i].at
      place(photo, (x / 100) * width + sx, (y / 100) * vh + sy, travel - LEAD - i * GAP, i % 2 ? 2.5 : -2.5)
    })
    place(last, sx, sy - vh * 0.06, travel - DEPTH)
    const arrived = travel > DEPTH - 260
    link.classList.toggle('is-in', arrived)
  }

  // Nearer things cover farther ones.
  first.style.zIndex = SHOTS.length + 2
  photos.forEach((photo, i) => (photo.style.zIndex = SHOTS.length + 1 - i))

  function measure() {
    const phone = isCompact()
    photos.forEach((photo, i) => (photo.style.width = `${(phone ? SHOTS[i].phone : SHOTS[i].at)[2]}vw`))
  }
  if (!reduced) measure()
  return { frame, measure: reduced ? () => {} : measure }
}
