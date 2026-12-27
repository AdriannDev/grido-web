import gsap from 'gsap'
import { Group, Mesh, Object3D, Vector3 } from 'three'
import { families, flavorById, flavorsOf } from '../data/flavors.js'
import { isCompact, isShort } from '../lib/compact.js'
import { setTheme } from '../lib/theme.js'
import { PropField } from '../three/propField.js'
import { createPropMaterial, propGeometry } from '../three/props/index.js'
import { buildScoopGeometry } from '../three/scoop.js'
import { Scoop } from '../three/scoopObject.js'
import { DISTANCE } from '../three/stage.js'
import { createCone } from '../three/vessels.js'
import { createFlavorWindow } from './flavorWindow.js'

const $ = (selector) => document.querySelector(selector)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

const COVER = { bg: '#10069f', ink: '#ffffff', smile: '#e4002b' }
const DIVE = 1.15 // screens of scroll the camera takes to dive into the top scoop
const STEP = 0.85 // screens per family of flavours
export const JOURNEY = DIVE + STEP * families.length + 1

const CONE_HEIGHT = 3.3
const SEATS = [
  { y: 0.5, x: 0.03, tilt: 0.05, size: 1 },
  { y: 1.56, x: -0.05, tilt: -0.07, size: 0.95 },
  { y: 2.6, x: 0.02, tilt: 0.04, size: 0.9 },
]
const MODEL = CONE_HEIGHT + 3.62
const CUTOUT = 7.13 // height of img/cono.webp, in the same units as the model
const CYCLES = [
  ['chocolate', 'ddl-brownie', 'cappuccino', 'dubai', 'super-ddl', 'almendras'],
  ['menta', 'maracuya', 'pistacho', 'oreo', 'super-gridito', 'frutos-rojos', 'naranja'],
  ['fresa', 'lucuma', 'cereza', 'pina', 'durazno', 'banana-manjar', 'quinotos'],
]

export async function createJourney({ stage, reduced, small, progress, tick }) {
  const journey = $('#journey')
  const back = $('.journey__back')
  const front = $('.journey__front')
  const spot = $('.scoop-spot')
  const seats = $('.hero-ui__scoops')
  journey.style.setProperty('--journey', JOURNEY)
  $('#sabores').style.top = `${(DIVE + 0.08) * 100}svh`

  let world = 'cover'
  let flow = null
  let wantedFamily = null
  let wantedSince = 0

  const panel = createFlavorWindow({ choose: (flavor, direction) => choose(flavor, direction, true) })
  panel.ui.hidden = false
  panel.ui.inert = true

  // ---- 3D pieces -------------------------------------------------------
  let star, lower, cone, root, mount, wafer, props, cutout
  const layout = { cx: 0, tip: 0, unit: 1, spotX: 0, spotY: 0, spotSize: 1, height: 1 }
  const entry = { cone: 1, a: 1, b: 1, c: 1, wafer: 1 }
  const squash = { value: 0 }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const spin = { angle: 0.4, speed: 0 }

  if (stage) {
    const detail = small ? { around: 150, along: 100 } : { around: 210, along: 135 }
    const seeds = [1, 2, 3]
    const geometries = []
    for (const seed of seeds) {
      geometries.push(buildScoopGeometry({ seed, ...detail }))
      await tick()
      progress(0.15 + geometries.length * 0.15)
    }
    const material = createPropMaterial(stage.keyDirection)
    root = new Group()
    cone = createCone(material, small ? { around: 130, along: 90 } : undefined)
    cone.position.y = CONE_HEIGHT
    root.add(cone)
    await tick()
    progress(0.72)

    const made = CYCLES.map((ids, i) => new Scoop(geometries[i], flavorById.get(ids[0]), stage.keyDirection, i + 2))
    lower = made.slice(0, 2)
    star = made[2]
    lower.forEach((scoop) => root.add(scoop.group))
    mount = new Object3D()
    root.add(mount)
    wafer = new Mesh(propGeometry('wafer'), material)
    wafer.castShadow = wafer.receiveShadow = true
    root.add(wafer)
    props = new PropField(material)
    props.still = reduced
    stage.scene.add(root, star.group, props.group)
    await tick()
    progress(0.8)
  } else {
    spot.classList.add('scoop-spot--image')
    seats.insertAdjacentHTML('beforebegin', `<img class="hero-cone" src="${import.meta.env.BASE_URL}img/cono.webp" alt="" width="433" height="1100">`)
    cutout = seats.previousElementSibling
  }

  // ---- Cover: tap a scoop to change it ----------------------------------
  const turns = [0, 0, 0]
  seats.innerHTML = CYCLES.map((ids, i) => `<button type="button" data-seat="${i}"><span>${flavorById.get(ids[0]).name}</span></button>`).join('')
  const labelSeats = () =>
    [...seats.children].forEach((button, i) => {
      const flavor = flavorById.get(CYCLES[i][turns[i]])
      button.firstElementChild.textContent = flavor.name
      button.setAttribute('aria-label', `${flavor.name}. Cambiar el sabor de esta bola`)
    })
  labelSeats()
  seats.addEventListener('click', (event) => {
    const button = event.target.closest('[data-seat]')
    if (!button || drag.moved > 8) return
    const i = Number(button.dataset.seat)
    turns[i] = (turns[i] + 1) % CYCLES[i].length
    const flavor = flavorById.get(CYCLES[i][turns[i]])
    if (i === 2) {
      star?.change(flavor)
      panel.paint(flavor, { smooth: false })
    } else lower?.[i].change(flavor)
    labelSeats()
    button.classList.remove('bump')
    void button.offsetWidth
    button.classList.add('bump')
    spin.speed += 5
  })

  // ---- Drag to spin, swipe to change ------------------------------------
  const drag = { on: false, x: 0, y: 0, start: 0, moved: 0 }
  front.addEventListener('pointerdown', (event) => {
    if (event.target.closest('a, .rail, .tabs, .arrow, [data-add]')) return
    Object.assign(drag, { on: true, x: event.clientX, start: event.clientX, moved: 0 })
  })
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') {
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1
    }
    if (!drag.on) return
    const dx = event.clientX - drag.x
    drag.x = event.clientX
    drag.moved = Math.max(drag.moved, Math.abs(event.clientX - drag.start))
    spin.speed = mix(spin.speed, dx * 0.55, 0.5)
  })
  const release = (event) => {
    if (!drag.on) return
    drag.on = false
    const distance = event.clientX - drag.start
    if (event.type === 'pointerup' && event.pointerType !== 'mouse' && world === 'show' && Math.abs(distance) > 48) panel.step(distance < 0 ? 1 : -1)
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)

  // ---- Changing flavour --------------------------------------------------
  const letters = () => panel.name.querySelectorAll('i, .name__pre, .name__rest')
  const dropLetters = (delay = 0) =>
    gsap.fromTo(
      letters(),
      { yPercent: reduced ? 0 : -130, rotate: reduced ? 0 : () => gsap.utils.random(-16, 16), opacity: 0 },
      { yPercent: 0, rotate: 0, opacity: 1, duration: 0.75, ease: 'back.out(1.7)', stagger: 0.03, delay, overwrite: true },
    )
  const swapBlocks = (on, delay = 0) =>
    gsap.to(panel.blocks, { opacity: on ? 1 : 0, y: on ? 0 : 14, duration: on ? 0.5 : 0.18, ease: on ? 'power3.out' : 'power1.in', stagger: on ? 0.05 : 0, delay, overwrite: true })

  function choose(flavor, direction = 1, byHand = false) {
    if (flavor === panel.current) return
    if (byHand) keepScrollOn(flavor)
    flow?.progress(1)
    panel.select(flavor)
    const land = () => {
      setTheme(flavor)
      panel.paint(flavor)
      keepTextClear()
      if (spot.classList.contains('scoop-spot--image')) paintImage()
      dropLetters()
      swapBlocks(true, 0.12)
    }
    if (!stage || reduced) {
      star?.set(flavor)
      props?.show(flavor.props, { duration: 0.4 })
      land()
      return
    }
    stage.pour.aim(flavor.bg)
    star.change(flavor, { duration: 0.85, delay: 0.14 })
    props.hide()
    swapBlocks(false)
    flow = gsap
      .timeline({ onComplete: () => (flow = null) })
      .to(stage.pour.progress, { value: 1, duration: 0.8, ease: 'power1.inOut' }, 0)
      .to(letters(), { yPercent: 30, opacity: 0, duration: 0.3, stagger: 0.012, ease: 'power2.in' }, 0.08)
      .to(spin, { angle: `+=${Math.PI * 2 * (direction || 1)}`, duration: 1.25, ease: 'power3.out' }, 0.02)
      .fromTo(squash, { value: 0 }, { value: 1, duration: 0.16, ease: 'power2.out' }, 0)
      .to(squash, { value: 0, duration: 0.95, ease: 'elastic.out(1.1, 0.35)' }, 0.16)
      .add(() => props.show(flavor.props), 0.55)
      .add(() => {
        land()
        stage.pour.clear()
      }, 0.8)
  }

  /** Scroll position and family always agree, whoever moved first. */
  function keepScrollOn(flavor) {
    if (world !== 'show' || flavor.family === panel.current.family) return
    const i = families.findIndex((family) => family.id === flavor.family)
    const top = journey.offsetTop + (DIVE + STEP * (i + 0.5)) * layout.height
    window.scrollTo({ top, behavior: 'instant' })
  }

  function paintImage() {
    spot.style.backgroundImage = `url(${import.meta.env.BASE_URL}img/scoops/${panel.current.id}.webp)`
  }

  function enter(next) {
    world = next
    const show = next === 'show'
    document.documentElement.classList.toggle('world-show', show)
    journey.dataset.nav = show ? 'sabores' : ''
    flow?.progress(1)
    if (show) {
      setTheme(panel.current)
      panel.fitName()
      panel.centerRail(false)
      keepTextClear()
      dropLetters(0.05)
      gsap.set(panel.blocks, { opacity: 1, y: 0 })
      if (!stage) paintImage()
      props?.show(panel.current.props, { delay: reduced ? 0 : 0.12 })
    } else {
      setTheme(COVER)
      props?.hide()
      // The cover keeps whatever fruit flavour the visitor left on top.
      const at = CYCLES[2].indexOf(panel.current.id)
      if (at < 0) {
        const flavor = flavorsOf('frutas')[0]
        star?.set(flavor)
        panel.paint(flavor, { smooth: false })
      }
      turns[2] = Math.max(0, at)
      labelSeats()
    }
  }

  // ---- Layout -------------------------------------------------------------
  /** Tells the floating ingredients where the text columns are. */
  function keepTextClear() {
    if (!props) return
    const { spotX, spotY, spotSize } = layout
    const about = $('.show-ui__about')
    const buy = $('.show-ui__buy')
    props.text = {
      left: { x: (spotX - about.offsetLeft - about.offsetWidth) / spotSize, y: (spotY - about.offsetTop) / spotSize },
      right: { x: (buy.offsetLeft - spotX) / spotSize, y: (spotY - buy.offsetTop) / spotSize },
    }
  }

  function measure() {
    layout.height = front.clientHeight
    const box = back.getBoundingClientRect()
    const v = $('.hero-title__v').getBoundingClientRect()
    const base = $('.hero-title__base').getBoundingClientRect().bottom - box.top
    const size = parseFloat(getComputedStyle($('.hero-title')).fontSize)
    const cap = size * 0.7
    const compact = isCompact()
    const roof = compact ? $('.hero-title__a').getBoundingClientRect().bottom - 4 : $('.top').offsetHeight * 0.72
    layout.cx = v.left + v.width / 2 - box.left
    layout.unit = (base - cap / 2 + v.width * 1.7007 - roof) / (MODEL + 0.153)
    layout.tip = base - cap / 2 + v.width * 1.7007 - 0.153 * layout.unit
    const s = spot.getBoundingClientRect()
    layout.spotX = s.left + s.width / 2 - box.left
    layout.spotY = s.top + s.height / 2 - box.top
    layout.spotSize = s.width / 2.42
    ;[...seats.children].forEach((button, i) => {
      const r = layout.unit * SEATS[i].size
      button.style.cssText = `left:${layout.cx}px;top:${layout.tip - (CONE_HEIGHT + SEATS[i].y + 0.12) * layout.unit}px;width:${r * 2}px;height:${layout.unit * 1.04}px`
    })
    if (props) props.layout = compact || isShort() ? 'tall' : front.clientWidth / layout.height < 1.5 ? 'square' : 'wide'
    if (cutout) cutout.style.cssText = `left:${layout.cx}px;top:${layout.tip}px;height:${CUTOUT * layout.unit}px`
    panel.fitName()
    panel.centerRail(false)
    keepTextClear()
  }

  // ---- Every frame ----------------------------------------------------------
  const heroAt = new Vector3()
  const center = new Vector3()
  const pose = { x: 0, y: 0, z: 0, size: 1 }

  function frame(time, dt, pot) {
    if (!stage) {
      pointer.x += (pointer.tx - pointer.x) * 0.1
      pointer.y += (pointer.ty - pointer.y) * 0.1
    }
    const box = journey.getBoundingClientRect()
    const vh = layout.height
    const scroll = -box.top / vh
    const left = Math.min(0, box.bottom - vh) // the window scrolls away once its stretch ends
    // Reduced motion: no camera dive, the cover simply gives way to the flavours.
    const dive = reduced ? Number(scroll / DIVE >= 0.5) : clamp(scroll / DIVE)
    if (world === 'cover' && dive >= 0.5) enter('show')
    else if (world === 'show' && dive < 0.5) enter('cover')
    const parting = (dive < 0.5 ? dive : 1).toFixed(4)
    front.style.setProperty('--dive', parting)
    back.style.setProperty('--dive', parting)
    const open = world === 'show' && dive > 0.78
    if (panel.ui.inert === open) panel.ui.inert = !open
    $('.hero-ui').inert = dive > 0.12

    if (open) {
      const family = families[clamp(Math.floor((scroll - DIVE) / STEP), 0, families.length - 1)]
      if (family.id === panel.current.family) wantedFamily = null
      else if (wantedFamily !== family.id) {
        wantedFamily = family.id
        wantedSince = time
      } else if (time - wantedSince > 0.12) {
        wantedFamily = null
        const ahead = families.indexOf(family) > families.findIndex((f) => f.id === panel.current.family)
        choose(flavorsOf(family.id)[0], ahead ? 1 : -1)
      }
    }

    panel.ui.style.opacity = left < 0 ? clamp(1 + (left / vh) * 11).toFixed(3) : ''
    const visible = box.bottom > 0 || pot.near
    if (!stage || !visible) return visible

    const calm = reduced ? 0 : 1
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5)
    spin.speed *= Math.exp(-dt * 2.6)
    spin.angle += (spin.speed + 0.28 * calm) * dt

    // Cone
    const u = stage.view.unit
    const fall = ease(clamp(dive / 0.44))
    root.visible = dive < 0.47
    if (root.visible) {
      stage.point(layout.cx, layout.tip, 0, root.position)
      root.scale.setScalar(layout.unit * u)
      root.position.y += (1 - entry.cone) * 11 - fall * 9
      root.position.x -= fall * 1.2
      root.rotation.set(pointer.y * 0.05, spin.angle + pointer.x * 0.25, Math.sin(time * 0.9) * 0.012 * calm + fall * 0.35)
      ;[entry.a, entry.b].forEach((k, i) => {
        const seat = SEATS[i]
        const { group } = lower[i]
        const press = k > 1 ? (k - 1) * 0.5 : 0
        group.position.set(seat.x, CONE_HEIGHT + seat.y + Math.max(0, 1 - k) * 9 - press * 0.4, 0)
        group.scale.set(seat.size * (1 + press), seat.size * (1 - press), seat.size * (1 + press))
        group.rotation.set(seat.tilt, i * 1.3, seat.tilt)
      })
      mount.position.set(SEATS[2].x, CONE_HEIGHT + SEATS[2].y, 0)
      wafer.position.set(0.7, CONE_HEIGHT + SEATS[2].y + 0.78 + (1 - entry.wafer) * 3 + fall * 5, -0.38)
      wafer.rotation.set(-0.15, -0.35 + (1 - entry.wafer) * 6, -0.35 + fall)
      wafer.scale.setScalar(Math.max(0.001, 0.92 * entry.wafer))
      root.updateMatrixWorld()
    }

    // The top scoop travels: cone → face to face with the camera → flavour window → pot
    if (dive < 0.5) {
      const t = dive / 0.5
      const e = ease(t)
      const heroY = layout.tip - (CONE_HEIGHT + SEATS[2].y) * layout.unit
      pose.z = 16.3 * Math.pow(e, 1.25)
      pose.x = mix(layout.cx, stage.view.width / 2, e)
      pose.y = mix(heroY, vh * 0.5, e)
      pose.size = mix(layout.unit * SEATS[2].size, 2.5 / u, Math.pow(e, 1.6))
      stage.point(pose.x, pose.y, pose.z, star.group.position)
      if (root.visible) star.group.position.add(mount.getWorldPosition(heroAt).sub(stage.point(layout.cx, heroY, 0, center)).multiplyScalar(1 - e))
      star.group.position.y += Math.max(0, 1 - entry.c) * 11
    } else {
      const t = clamp((dive - 0.5) / 0.5)
      const e = 1 - Math.pow(1 - t, 3)
      pose.z = 16.3 * (1 - e)
      pose.x = mix(stage.view.width / 2, layout.spotX, e)
      pose.y = mix(vh * 0.5, layout.spotY, e) + left
      pose.size = mix(2.5 / u, layout.spotSize, e)
      if (pot.drop > 0) {
        const q = ease(pot.drop)
        pose.x = mix(pose.x, pot.x, q)
        pose.y = mix(pose.y, pot.y, q) - Math.sin(q * Math.PI) * vh * 0.12
        pose.size = mix(pose.size, pot.size, q)
        // A flavour the visitor left out of the pot melts away on the way down.
        if (!pot.takes) pose.size *= 1 - ease(clamp(pot.drop * 1.5))
      }
      stage.point(pose.x, pose.y, pose.z, star.group.position)
    }
    const press = squash.value * 0.13 + (entry.c > 1 ? (entry.c - 1) * 0.5 : 0)
    const size = pose.size * u
    star.group.scale.set(size * (1 + press), size * (1 - press), size * (1 + press))
    const bob = world === 'show' ? Math.sin(time * 1.1) * 0.03 * calm : 0
    star.group.position.y += bob * size
    star.group.rotation.set(
      mix(SEATS[2].tilt, 0.2 + pointer.y * 0.12, clamp(dive * 2)) + (pot.drop > 0 ? ease(pot.drop) * 0.4 : 0),
      spin.angle + pointer.x * 0.25 + dive * 4.5 + pot.drop * 3,
      Math.sin(time * 0.7) * 0.03 * calm,
    )
    star.group.visible = pot.drop < 0.985 && box.bottom > -vh && size > 0.001

    props.group.visible = dive > 0.5 && pot.drop < 0.6
    if (props.group.visible) {
      props.group.position.copy(star.group.position)
      const open = clamp(1 - pot.drop * 2.4)
      props.group.scale.setScalar(Math.max(0.0001, layout.spotSize * u * mix(2.4, 1, ease(clamp((dive - 0.5) / 0.5))) * open))
      props.depth = DISTANCE / (layout.spotSize * u)
      props.update(time, pointer)
    }

    if (!pot.lit) {
      if (dive < 0.2) stage.light(stage.point(layout.cx, layout.tip - 3.4 * layout.unit, 0, center), 4.9)
      else stage.light(star.group.position, clamp(size * 3.3, 3, 7.5))
    }
    return true
  }

  function intro() {
    if (!stage || reduced || window.scrollY > layout.height * 0.3) return
    Object.assign(entry, { cone: 0, a: 0, b: 0, c: 0, wafer: 0 })
    const land = (key, at) =>
      gsap
        .timeline()
        .to(entry, { [key]: 1, duration: 0.42, ease: 'power2.in' }, at)
        .to(entry, { [key]: 1.42, duration: 0.09, ease: 'power2.out' })
        .to(entry, { [key]: 1, duration: 0.75, ease: 'elastic.out(1.2, 0.34)' })
    const type = document.querySelectorAll('.hero-title__a, .hero-title__pro i, .hero-title__oca i')
    gsap
      .timeline()
      .to(entry, { cone: 1, duration: 0.9, ease: 'back.out(1.15)' }, 0)
      .from(type, { yPercent: 160, rotate: () => gsap.utils.random(-22, 22), opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.05, clearProps: 'transform,opacity' }, 0.18)
      .add(land('a', 0), 0.45)
      .add(land('b', 0), 0.68)
      .add(land('c', 0), 0.91)
      .to(entry, { wafer: 1, duration: 0.7, ease: 'back.out(1.8)' }, 1.45)
      .from('.hero-ui__copy, .hero-ui__actions, .hero-ui__also, .hero-ui__hint, .hero-ui__scoops', { opacity: 0, y: 18, duration: 0.6, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.1)
      .to(spin, { speed: 0, duration: 0.01 }, 0)
  }

  setTheme(COVER)
  panel.paint(panel.current, { smooth: false })
  measure()
  return {
    frame,
    measure,
    intro,
    panel,
    star,
    choose,
    pointer,
    layout,
    scoopGeometry: lower?.[0].geometry,
    /** Builds the ingredients little by little while nothing else is moving. */
    async warm() {
      if (!stage) return
      for (const family of families)
        for (const flavor of flavorsOf(family.id))
          for (const name of new Set(flavor.props)) {
            propGeometry(name)
            await new Promise((done) => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 400 }) : setTimeout(done, 40)))
          }
    },
  }
}
