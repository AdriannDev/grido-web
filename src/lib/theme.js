const root = document.documentElement
const meta = document.querySelector('meta[name="theme-color"]')

/** Page colours follow the flavour on screen. */
export function setTheme({ bg, ink, smile }) {
  root.style.setProperty('--bg', bg)
  root.style.setProperty('--ink', ink)
  root.style.setProperty('--smile', smile ?? 'currentColor')
  if (meta) meta.content = bg
}
