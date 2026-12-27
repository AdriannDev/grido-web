import { families, familyOf, flavorById, flavors, flavorsOf } from '../data/flavors.js'
import { isCompact, isShort } from '../lib/compact.js'
import { fitRows, upper } from '../lib/fit.js'
import { arrowIcon } from '../lib/icons.js'
import { order } from '../lib/order.js'

const $ = (selector, scope = document) => scope.querySelector(selector)
const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })

const splits = (words) => {
  const ways = []
  for (let mask = 0; mask < 1 << (words.length - 1); mask++) {
    const rows = [[words[0]]]
    for (let i = 1; i < words.length; i++) (mask >> (i - 1)) & 1 ? rows.push([words[i]]) : rows.at(-1).push(words[i])
    ways.push(rows.map((row) => row.join(' ')))
  }
  return ways
}

/** Text and controls of the flavour window. Knows nothing about 3D. */
export function createFlavorWindow({ choose }) {
  const front = $('.journey__front')
  const ui = $('.show-ui')
  const name = $('.name')
  const title = $('#flavor-name')
  const line = $('.show-ui__line')
  const list = $('.show-ui__contains ul')
  const facts = $('.show-ui__facts')
  const add = $('[data-add]')
  const tabs = $('.tabs')
  const rail = $('.rail')
  let current = flavorById.get('fresa')

  $('.arrow--prev').innerHTML = arrowIcon(true)
  $('.arrow--next').innerHTML = arrowIcon(false)

  tabs.innerHTML = families.map((family) => `<button type="button" data-family="${family.id}" aria-pressed="false">${family.name}</button>`).join('')
  rail.innerHTML = flavors
    .map((flavor) => `<li><button type="button" data-flavor="${flavor.id}" aria-label="${flavor.name}"><img src="${import.meta.env.BASE_URL}img/scoops/${flavor.id}.webp" alt="" width="320" height="320" loading="lazy" decoding="async" draggable="false"></button></li>`)
    .join('')

  function step(direction) {
    const next = flavors[(flavors.indexOf(current) + direction + flavors.length) % flavors.length]
    choose(next, direction)
  }

  $('.arrow--prev').addEventListener('click', () => step(-1))
  $('.arrow--next').addEventListener('click', () => step(1))
  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-family]')
    if (button && button.dataset.family !== current.family) choose(flavorsOf(button.dataset.family)[0], 1)
  })
  rail.addEventListener('click', (event) => {
    const button = event.target.closest('[data-flavor]')
    if (!button) return
    const flavor = flavorById.get(button.dataset.flavor)
    if (flavor !== current) choose(flavor, Math.sign(flavors.indexOf(flavor) - flavors.indexOf(current)))
  })
  window.addEventListener('keydown', (event) => {
    if (ui.inert || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
  })
  add.addEventListener('click', () => {
    if (order.has(current)) document.querySelector('#pote').scrollIntoView()
    else order.add(current)
  })

  function paintAdd() {
    const { size, picks } = order
    const full = picks.length >= size.max && size.id === 'kilo'
    add.textContent = order.has(current) ? `Ver mi pote (${picks.length} de ${size.max})` : full ? 'Tu pote está lleno' : 'Agregar a mi pote'
    add.disabled = !order.has(current) && full
  }
  order.watch(paintAdd)

  function centerRail(smooth = true) {
    const button = rail.querySelector(`[data-flavor="${current.id}"]`)
    if (!button) return
    const item = button.parentElement
    rail.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - rail.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' })
  }

  /** Largest size at which the name fills the window, on one or more rows. */
  function fitName() {
    const small = isCompact()
    const arrow = $('.arrow--prev')
    const width = small ? front.clientWidth * 0.9 : front.clientWidth - 2 * (arrow.offsetLeft + arrow.offsetWidth + 14)
    const top = tabs.offsetTop + tabs.offsetHeight + 8
    const bottom = front.clientHeight * (small ? (current.rest ? 0.312 : 0.33) : current.rest ? 0.405 : 0.47)
    const side = small || isShort() ? 21 : 38
    const height = bottom - top - (current.pre ? side * 1.4 : 0) - (current.rest ? side * 1.5 : 0)
    let best = { size: 0, rows: [] }
    for (const rows of splits(upper(current.big).split(' '))) {
      const size = fitRows(rows, width, height)
      if (size > best.size) best = { size, rows }
    }
    name.style.setProperty('--fit', `${best.size.toFixed(1)}px`)
    name.style.setProperty('--side', `${side}px`)
    const letters = (row) => [...row].map((letter) => `<i>${letter}</i>`).join('')
    name.innerHTML =
      (current.pre ? `<span class="name__pre">${upper(current.pre)}</span>` : '') +
      best.rows.map((row) => `<span class="name__row">${letters(row)}</span>`).join('') +
      (current.rest ? `<span class="name__rest">${upper(current.rest)}</span>` : '')
  }

  function paint(flavor, { smooth = true } = {}) {
    current = flavor
    title.textContent = `${flavor.name}. ${familyOf(flavor).name}`
    line.textContent = flavor.line
    list.innerHTML = flavor.contains.map((item) => `<li>${item}</li>`).join('')
    if (flavor.nutrition) {
      const [kcal, sugar, protein, fat] = flavor.nutrition
      facts.innerHTML = `<b>${kcal} kcal</b> por bola de 60 g<span><br>${number.format(sugar)} g de azúcares, ${number.format(protein)} g de proteína y ${number.format(fat)} g de grasa</span>`
    } else {
      facts.innerHTML = '<b>Calorías</b> por confirmar<span>. La marca aún no las publica para este sabor</span>'
    }
    paintAdd()
    for (const button of tabs.children) {
      const on = button.dataset.family === flavor.family
      button.setAttribute('aria-pressed', on)
      if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: button.offsetLeft - (tabs.clientWidth - button.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' })
    }
    for (const button of rail.querySelectorAll('button')) button.dataset.flavor === flavor.id ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current')
    centerRail(smooth)
    fitName()
  }

  return {
    ui,
    name,
    step,
    select(flavor) {
      current = flavor
    },
    paint,
    fitName,
    centerRail,
    get current() {
      return current
    },
    get blocks() {
      return [line, ui.querySelector('.show-ui__contains'), facts, ui.querySelector('.show-ui__actions')]
    },
  }
}
