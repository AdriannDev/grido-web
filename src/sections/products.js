import { productFamilies } from '../data/products.js'
import { isCompact, isShort } from '../lib/compact.js'
import { fitRows, upper } from '../lib/fit.js'
import { whatsappIcon } from '../lib/icons.js'

const SIDES = productFamilies.length
const TURN = 360 / SIDES
const REST = 0.3 // share of each step in which a face stays still, at both ends
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (t) => t * t * t * (t * (6 * t - 15) + 10)
const art = (name) => `${import.meta.env.BASE_URL}img/products/${name}.webp`
const joined = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} y ${items.at(-1)}` : items[0])

const item = (product) => `<li class="item">
  <div class="item__art" data-count="${product.images.length}">${product.images.map((image) => `<img src="${art(image.src)}" width="${image.w}" height="${image.h}" alt="" loading="lazy" decoding="async" draggable="false">`).join('')}</div>
  <div class="item__text">
    <h4>${product.name}</h4>
    <p>${product.detail}</p>
    <div class="item__buy"><b>S/ ${product.price.toFixed(2)}</b><a class="btn btn--wa" data-wa="product" data-product="${product.name}" href="#local" aria-label="Pedir ${product.name} por WhatsApp"><span class="wa-icon">${whatsappIcon}</span><span>Pedir</span></a></div>
  </div></li>`

const face = (family, i) => `<article class="face face--${family.id}" style="--bg:${family.bg};--ink:${family.ink};--i:${i}" aria-labelledby="face-${family.id}">
  <h3 class="face__title" id="face-${family.id}">${upper(family.title)}</h3>
  <ul class="face__items" data-count="${family.items.length}">${family.items.map(item).join('')}</ul>
  <p class="face__more"><b>${family.line}</b>${family.more.length ? ` También hay ${joined(family.more)}.` : ''}</p>
</article>`

/** Five product families on the sides of a box that turns with the scroll. */
export function createProducts({ reduced }) {
  const section = document.querySelector('#productos')
  const pin = section.querySelector('.prism__pin')
  const body = section.querySelector('.prism__body')
  body.innerHTML = productFamilies.map(face).join('')
  const faces = [...body.children]
  section.classList.toggle('prism--flat', reduced)
  section.style.setProperty('--sides', SIDES)
  let apothem = 1
  let width = 1
  let front = -1

  function measure() {
    width = section.clientWidth
    apothem = width / (2 * Math.tan(Math.PI / SIDES))
    section.style.setProperty('--apothem', `${apothem}px`)
    const share = isCompact() ? 0.13 : isShort() ? 0.25 : 0.34 // of the window's height, for the title
    faces.forEach((node, i) => {
      const size = fitRows([upper(productFamilies[i].title)], width * 0.92, pin.clientHeight * share)
      node.firstElementChild.style.fontSize = `${size.toFixed(1)}px`
    })
  }

  function paintHeader(i) {
    if (i === front) return
    front = i
    const family = productFamilies[i]
    section.dataset.head = family.ink
    section.dataset.headOn = family.bg
  }

  body.addEventListener('focusin', (event) => {
    const i = faces.indexOf(event.target.closest('.face'))
    if (reduced || i < 0 || i === front || !event.target.matches(':focus-visible')) return
    window.scrollTo({ top: section.offsetTop + (i / (SIDES - 1)) * (section.offsetHeight - pin.clientHeight), behavior: 'instant' })
  })

  function frame(pointer) {
    const box = section.getBoundingClientRect()
    const vh = pin.clientHeight
    if (box.top > vh || box.bottom < 0) return
    if (reduced) {
      paintHeader(Math.max(0, faces.findLastIndex((node) => node.getBoundingClientRect().top <= 40)))
      return
    }
    const enter = 1 - Math.pow(1 - clamp(1 - box.top / vh), 2.4)
    const raw = clamp(-box.top / (box.height - vh)) * (SIDES - 1)
    const i = Math.min(SIDES - 2, Math.floor(raw))
    const t = smooth(clamp((raw - i - REST) / (1 - 2 * REST)))
    const angle = (i + t) * TURN - (1 - enter) * 66
    const pull = Math.sin(Math.PI * t) * 0.36 + (1 - enter) * 0.6
    const sway = 1 - Math.min(1, pull * 3)
    body.style.transform = `translateZ(${(-apothem + (sway * 0.045 - pull) * width).toFixed(1)}px) rotateX(${(-pointer.y * 1.6 * sway).toFixed(3)}deg) rotateY(${(-angle + pointer.x * 1.4 * sway).toFixed(3)}deg)`
    faces.forEach((node, k) => {
      const off = Math.abs(k * TURN - angle)
      node.style.visibility = off < 96 ? 'visible' : 'hidden'
      node.style.setProperty('--shade', Math.min(0.6, (off / TURN) * 0.55).toFixed(3))
    })
    paintHeader(clamp(Math.round(angle / TURN), 0, SIDES - 1))
  }

  paintHeader(0)
  measure()
  return { frame, measure }
}
