const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`)

export const greeting = (store) => `Hola, ${store.name}.`

export function generalMessage(store) {
  return store.status === 'open'
    ? `${greeting(store)} Quiero hacer un pedido. ¿Qué sabores tienen hoy?`
    : `${greeting(store)} Vi su página y quiero saber cuándo abren.`
}

export function flavorMessage(store, flavor) {
  return `${greeting(store)} Se me antojó el sabor ${flavor.name}. ¿Lo tienen disponible?`
}

export function potMessage(store, size, flavors) {
  if (flavors.length === 0) return `${greeting(store)} Quiero un pote de ${size.label}. ¿Qué sabores tienen hoy?`
  const lines = flavors.map((flavor) => `• ${flavor.name}`)
  return [`${greeting(store)} Quiero un pote de ${size.label} con:`, ...lines, '¿Me confirman precio y hora de recojo?'].join('\n')
}

export function productMessage(store, product) {
  return `${greeting(store)} Me interesa: ${product.name}. ¿Lo tienen disponible y a qué precio?`
}

export { list as joinList }

/** While the number is simulated the link carries only the text, so no stranger gets the message. */
export function whatsappUrl(store, text) {
  const target = store.simulated ? '' : store.whatsapp.replace(/\D/g, '')
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`
}

export function prettyPhone(number) {
  const digits = number.replace(/\D/g, '')
  const local = digits.slice(-9)
  return `+${digits.slice(0, -9)} ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
}
