import { closeIcon, logo } from '../lib/icons.js'
import { flavorMessage, generalMessage, potMessage, prettyPhone, productMessage, whatsappUrl } from '../lib/whatsapp.js'

/**
 * Every WhatsApp button writes its own message. With the real number the link opens WhatsApp directly;
 * while the number is simulated a preview shows what the shop would receive.
 */
export function createChat({ store, order, currentFlavor }) {
  const dialog = document.querySelector('.chat')
  const bubble = dialog.querySelector('.chat__bubble')
  const go = dialog.querySelector('.btn--go')
  dialog.querySelector('#chat-title').textContent = store.name
  dialog.querySelector('.chat__phone').textContent = `${prettyPhone(store.whatsapp)} (de muestra)`
  dialog.querySelector('.chat__avatar').innerHTML = logo('chat')
  dialog.querySelector('.chat__close').innerHTML = closeIcon

  const messages = {
    general: () => generalMessage(store),
    flavor: () => flavorMessage(store, currentFlavor()),
    pot: () => potMessage(store, order.size, order.picks),
    product: (link) => productMessage(store, { name: link.dataset.product }),
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-wa]')
    if (!link) return
    const text = messages[link.dataset.wa](link)
    if (!store.simulated) {
      link.href = whatsappUrl(store, text)
      link.target = '_blank'
      link.rel = 'noopener'
      return
    }
    event.preventDefault()
    bubble.textContent = text
    go.href = whatsappUrl(store, text)
    dialog.showModal()
  })
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
}
