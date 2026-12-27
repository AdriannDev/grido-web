import { Vector3 } from 'three'
import { cravings, flavorById, flavors } from '../data/flavors.js'
import { sizes } from '../data/products.js'
import { closeIcon, logo, plusIcon } from '../lib/icons.js'
import { order } from '../lib/order.js'
import { PotObject } from '../three/potObject.js'

const $ = (selector) => document.querySelector(selector)
const money = (value) => `S/ ${value.toFixed(2)}`
const scoopImage = (flavor) => `${import.meta.env.BASE_URL}img/scoops/${flavor.id}.webp`

function whiteLogo() {
  const svg = logo('tub').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1010" height="690" color="#fff" ')
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
  return image.decode().then(() => image, () => null)
}

export async function createPot({ stage, reduced, scoopGeometry }) {
  const section = $('#pote')
  const spot = $('.pot__stage')
  const sizeBox = $('.sizes')
  const picks = $('.picks')
  const menu = $('.menu__list')
  const filters = $('.menu__filters')
  const mini = $('.pot__mini')

  sizeBox.insertAdjacentHTML(
    'beforeend',
    sizes
      .map(
        (size) => `<label class="size"><input type="radio" name="size" value="${size.id}">
          <span><b>${size.label}</b>Hasta ${size.max} sabores<i>${money(size.price)}</i></span></label>`,
      )
      .join(''),
  )
  sizeBox.addEventListener('change', (event) => order.resize(sizes.find((size) => size.id === event.target.value)))

  filters.innerHTML = cravings.map((craving, i) => `<button type="button" data-craving="${craving.id}" aria-pressed="${i === 0}">${craving.name}</button>`).join('')
  menu.innerHTML = flavors
    .map(
      (flavor) => `<li data-id="${flavor.id}" style="--tone:${flavor.bg};--on-tone:${flavor.ink}">
        <button type="button" aria-pressed="false">
          <img src="${scoopImage(flavor)}" alt="" width="320" height="320" loading="lazy" decoding="async">
          <span class="menu__text"><b>${flavor.name}</b><span>${flavor.contains.join(', ')}</span><small>${flavor.nutrition ? `${flavor.nutrition[0]} kcal` : 'Calorías por confirmar'}</small></span>
          <span class="menu__add">${plusIcon}</span>
        </button></li>`,
    )
    .join('')

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-craving]')
    if (!button) return
    const { craving } = button.dataset
    const apply = () => {
      for (const other of filters.children) other.setAttribute('aria-pressed', other === button)
      for (const row of menu.children) row.hidden = craving !== 'todos' && !flavorById.get(row.dataset.id).tags.includes(craving)
    }
    if (document.startViewTransition && !reduced) document.startViewTransition(apply)
    else apply()
  })
  menu.addEventListener('click', (event) => {
    const row = event.target.closest('li')
    if (!row || !event.target.closest('button')) return
    if (!order.toggle(flavorById.get(row.dataset.id))) {
      picks.classList.remove('picks--full')
      void picks.offsetWidth
      picks.classList.add('picks--full')
    }
  })
  picks.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]')
    if (button) order.remove(flavorById.get(button.dataset.remove))
  })

  let pot = null
  if (stage) {
    pot = new PotObject({ scoopGeometry, keyDirection: stage.keyDirection, still: reduced, brand: { font: '"Fredoka Variable"', logo: await whiteLogo() } })
    pot.group.visible = false
    stage.scene.add(pot.group)
  }

  order.watch((added) => {
    const { size, picks: list } = order
    sizeBox.querySelector(`[value="${size.id}"]`).checked = true
    picks.innerHTML =
      list
        .map((flavor) => `<li><button type="button" data-remove="${flavor.id}" aria-label="Quitar ${flavor.name}"><img src="${scoopImage(flavor)}" alt="" width="320" height="320"><span>${flavor.name}</span>${closeIcon}</button></li>`)
        .join('') + Array.from({ length: size.max - list.length }, (_, i) => `<li class="picks__free">${i === 0 ? (list.length ? 'Elige otro sabor' : 'Elige un sabor') : ''}</li>`).join('')
    mini.innerHTML = `${list.map((flavor) => `<img src="${scoopImage(flavor)}" alt="" width="320" height="320">`).join('')}<span>${list.length} de ${size.max}<br>${size.label}</span>`
    $('.pot__price').innerHTML = `<b>${money(size.price)}</b> precio de muestra`
    for (const row of menu.children) row.firstElementChild.setAttribute('aria-pressed', order.has(flavorById.get(row.dataset.id)))
    const count = document.querySelector('.top__nav a[href="#pote"]')
    list.length && order.touched ? count.setAttribute('data-count', list.length) : count.removeAttribute('data-count')
    if (pot) pot.set(size.id, list, added)
    else spot.style.backgroundImage = `url(${import.meta.env.BASE_URL}img/products/pote-${size.id}.webp)`
  })

  new ResizeObserver(([entry]) => section.style.setProperty('--panel', `${entry.contentRect.height}px`)).observe($('.pot__panel'))

  // ---- 3D placement ------------------------------------------------------
  const spin = { angle: 0, speed: 0, on: false, x: 0 }
  spot.addEventListener('pointerdown', (event) => Object.assign(spin, { on: true, x: event.clientX }))
  window.addEventListener('pointermove', (event) => {
    if (!spin.on) return
    spin.speed = (event.clientX - spin.x) * 0.5
    spin.x = event.clientX
  })
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => (spin.on = false))

  const at = new Vector3()
  const share = { near: false, takes: true, drop: 0, x: 0, y: 0, size: 1, lit: false }
  let landed = false
  let unit = 0

  /** Runs before the journey's frame: tells it where the pot's mouth is on screen. */
  function frame(time, dt, journey) {
    const box = section.getBoundingClientRect()
    const vh = window.innerHeight
    share.near = box.top < vh && box.bottom > 0
    if (!pot) return share
    pot.group.visible = share.near
    // The travelling scoop lands when the pot has fully entered.
    share.drop = Math.min(1, Math.max(0, 1 - (box.top - vh * 0.06) / (vh * 0.82)))
    share.takes = order.picks.length === 0 || order.has(journey.panel.current)
    if (share.drop >= 0.985 && !landed) {
      landed = true
      if (order.picks.length === 0) order.add(journey.panel.current, { auto: true })
      else if (share.takes) pot.set(order.size.id, order.picks)
    } else if (share.drop < 0.9) landed = false
    if (!share.near) {
      share.lit = false
      return share
    }

    spin.speed *= Math.exp(-dt * 2.4)
    spin.angle += (spin.speed + (reduced ? 0 : 0.22)) * dt
    const r = spot.getBoundingClientRect()
    const tilt = 0.5
    const { height, top } = pot.metrics
    const fit = Math.min(r.width / 4.1, r.height / (height * 0.88 + top * 1.05 + 0.75))
    unit += (fit - unit) * (unit ? Math.min(1, dt * 9) : 1)
    const x = r.left + r.width / 2
    const y = r.top + r.height * 0.55
    stage.point(x, y, 0, at)
    pot.update({ x: at.x, y: at.y, scale: unit * stage.view.unit, turn: spin.angle, tilt })
    share.x = x
    share.y = y - height * 0.38 * unit * Math.cos(tilt)
    share.size = top * unit * 0.62
    share.lit = share.drop > 0.6
    if (share.lit) stage.light(at, Math.max(3.4, unit * stage.view.unit * 3.1))
    return share
  }

  return { frame, share, pot }
}
