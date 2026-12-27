/**
 * Único archivo que hay que tocar cuando lleguen los datos reales del local.
 * Mientras `simulated` sea true, la web avisa que son datos de muestra y el
 * botón de WhatsApp nunca apunta al número de otra persona.
 */
export const store = {
  simulated: true,
  status: 'soon', // 'soon' = muy pronto, 'open' = abierto
  name: 'Grido Santa Catalina',
  district: 'La Victoria, Lima',
  address: 'Av. Santa Catalina 000, La Victoria',
  openingDate: 'Febrero de 2027',
  hours: [
    { days: 'Domingo a jueves', time: '11 a. m. a 10:30 p. m.' },
    { days: 'Viernes y sábado', time: '11 a. m. a 11:30 p. m.' },
  ],
  whatsapp: '51900000000', // código de país + número, sin espacios
  links: {
    pedidosya: 'https://www.pedidosya.com.pe/',
    rappi: 'https://www.rappi.com.pe/',
    instagram: 'https://www.instagram.com/gridosantacatalina/',
    instagramPeru: 'https://www.instagram.com/gridoperu/',
    maps: 'https://www.google.com/maps/search/?api=1&query=Santa+Catalina%2C+La+Victoria%2C+Lima',
  },
}
