import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './styles/base.css'
import './styles/journey.css'
import './styles/pot.css'
import './styles/products.css'
import './styles/tunnel.css'
import './styles/local.css'
import './styles/chat.css'
import gsap from 'gsap'
import { store as settings } from './config/store.js'
import { isCompact, isShort } from './lib/compact.js'
import { updateHeader } from './lib/header.js'
import { logo, whatsappIcon } from './lib/icons.js'
import { order } from './lib/order.js'
import { createChat } from './sections/chat.js'
import { createJourney } from './sections/journey.js'
import { createLocal } from './sections/local.js'
import { createPot } from './sections/pot.js'
import { createProducts } from './sections/products.js'
import { createTunnel } from './sections/tunnel.js'
import { createStage } from './three/stage.js'

const root = document.documentElement
// ?estado=abierto shows how the page will look once the shop opens.
const preview = { abierto: 'open', pronto: 'soon' }[new URLSearchParams(location.search).get('estado')]
const store = { ...settings, status: preview ?? settings.status }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const small = isCompact() || isShort()
const tick = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)))
const progress = (k) => root.style.setProperty('--load', k)

document.querySelector('.top__logo').innerHTML = logo('top')
document.querySelector('.foot__logo').innerHTML = logo('foot')
for (const icon of document.querySelectorAll('.wa-icon')) icon.innerHTML = whatsappIcon
for (const node of document.querySelectorAll('[data-status="cta"]')) node.textContent = store.status === 'open' ? 'Pedir por WhatsApp' : 'Avísame cuándo abren'
for (const link of document.querySelectorAll('[data-link]')) link.href = store.links[link.dataset.link]

function openStage() {
  try {
    return createStage(document.querySelector('.stage'), { small })
  } catch (error) {
    console.warn('Sin WebGL: la página usa imágenes.', error)
    root.classList.add('no-3d')
    return null
  }
}

async function start() {
  progress(0.06)
  await Promise.all(['700 100px "Fredoka Variable"', '600 16px "Nunito Variable"'].map((font) => document.fonts.load(font)))
  const stage = openStage()
  if (stage) root.classList.add('has-3d')
  await tick()
  progress(0.12)
  const journey = await createJourney({ stage, reduced, small, progress, tick })
  const pot = await createPot({ stage, reduced, scoopGeometry: journey.scoopGeometry })
  const sections = [createProducts({ reduced }), createTunnel({ reduced }), createLocal({ store, reduced })]
  createChat({ store, order, currentFlavor: () => journey.panel.current })

  if (stage) {
    journey.frame(0, 0.016, pot.share)
    await stage.renderer.compileAsync(stage.scene, stage.camera)
    stage.render()
  }
  progress(1)
  await tick()

  gsap.ticker.lagSmoothing(250, 33)
  gsap.ticker.add((time, delta) => {
    const dt = Math.min(delta, 60) / 1000
    const live = journey.frame(time, dt, pot.frame(time, dt, journey))
    if (live && stage) {
      stage.adapt(delta)
      stage.render()
    }
    for (const section of sections) section.frame(journey.pointer)
    updateHeader()
  })
  let width = window.innerWidth
  let height = window.innerHeight
  window.addEventListener('resize', () => {
    // Mobile address bars change only the height, a little: nothing to rebuild.
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 130 && small) return
    width = window.innerWidth
    height = window.innerHeight
    stage?.resize()
    journey.measure()
    for (const section of sections) section.measure?.()
  })
  root.classList.add('ready')
  journey.intro()
  setTimeout(() => journey.warm(), reduced ? 200 : 2600)
  if (import.meta.env.DEV) window.grido = { stage, journey, pot, store }
}

start().catch((error) => {
  console.error(error)
  root.classList.add('ready')
})
