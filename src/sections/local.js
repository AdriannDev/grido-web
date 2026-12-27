import { prettyPhone } from '../lib/whatsapp.js'

const $ = (selector) => document.querySelector(selector)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/** The shop: a rolling shutter that lifts with the scroll. Its state comes from src/config/store.js. */
export function createLocal({ store, reduced }) {
  const open = store.status === 'open'
  const section = $('#local')
  const pin = section.querySelector('.local__pin')
  const shutter = section.querySelector('.shutter')
  const header = $('.top')

  $('#local-title').textContent = open ? 'Te esperamos en Santa Catalina' : 'Muy pronto en Santa Catalina'
  $('.local__lead').textContent = open
    ? 'Ven por tu helado o pídelo por WhatsApp y lo recoges listo.'
    : 'Estamos preparando el local. Escríbenos por WhatsApp y te avisamos el día que abramos.'
  shutter.firstElementChild.textContent = open ? 'Abierto' : 'Muy pronto'

  const rows = [
    ['Dirección', `${store.address}<br><a href="${store.links.maps}" target="_blank" rel="noopener">Ver el barrio en el mapa</a>`],
    ...(open ? [] : [['Apertura', store.openingDate]]),
    ['Horario', store.hours.map((slot) => `<span class="slot"><span>${slot.days}</span> <span>${slot.time}</span></span>`).join('')],
    ['WhatsApp', prettyPhone(store.whatsapp)],
  ]
  $('.local__facts').innerHTML = rows.map(([term, detail]) => `<div><dt>${term}</dt><dd>${detail}</dd></div>`).join('')
  if (store.simulated) $('.foot__note').textContent = 'Prototipo. El número de WhatsApp, la dirección, los horarios, la fecha de apertura y los precios son datos de muestra.'
  section.classList.toggle('local--flat', reduced)

  function frame() {
    const box = section.getBoundingClientRect()
    const vh = window.innerHeight
    // The photo shows the brand's sign, so the header drops its own logo there.
    header.classList.toggle('top--sign', box.top < (reduced ? 40 : -vh * 0.62) && box.bottom > vh * 0.45)
    // Once the shop scrolls away its text would run under the menu.
    section.dataset.headBg = box.bottom < vh * 0.985 ? '#10069f' : ''
    if (reduced || box.top > vh || box.bottom < 0) return
    const lift = clamp((-box.top - vh * 0.1) / (vh * 0.85))
    shutter.style.transform = `translateY(${(-lift * 102).toFixed(2)}%)`
    shutter.style.visibility = lift >= 1 ? 'hidden' : 'visible'
    pin.style.setProperty('--lift', lift.toFixed(3))
  }
  return { frame }
}
