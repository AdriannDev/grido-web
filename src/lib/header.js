const zones = [...document.querySelectorAll('[data-head]')]
const header = document.querySelector('.top')
const links = [...document.querySelectorAll('.top__nav a')]
let shown = null

/** The header takes the ink of whatever section passes under it. */
export function updateHeader() {
  const line = header.offsetHeight * 0.55
  const zone = zones.find((node) => {
    const box = node.getBoundingClientRect()
    return box.top <= line && box.bottom > line
  })
  if (!zone) return
  const { head, headBg = '', headOn = '', headSmile = '', nav = zone.id } = zone.dataset
  const key = `${zone.id}${head}${headBg}${nav}`
  if (key === shown) return
  shown = key
  for (const [name, value] of [['--head', head], ['--head-bg', headBg], ['--head-on', headOn], ['--head-smile', headSmile]]) value ? header.style.setProperty(name, value) : header.style.removeProperty(name)
  for (const link of links) link.hash === `#${nav}` ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')
}
