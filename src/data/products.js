/** Precios de muestra, en soles. Se cambian aquí cuando el local confirme los suyos. */
export const sizes = [
  { id: 'cuarto', label: '¼ kg', spoken: 'un cuarto de kilo', max: 2, serves: 'Para 2 personas', price: 10.9 },
  { id: 'medio', label: '½ kg', spoken: 'medio kilo', max: 3, serves: 'Para 4 personas', price: 18.9 },
  { id: 'kilo', label: '1 kg', spoken: 'un kilo', max: 4, serves: 'Para 8 personas', price: 31.9 },
]

export const productFamilies = [
  {
    id: 'palitos',
    title: 'Palitos',
    line: 'Para comer caminando.',
    bg: '#ff8fb8',
    ink: '#4a0620',
    items: [
      { name: 'Palito Doble Crunch', detail: 'Baño de chocolate con maní crocante.', price: 4.5, images: [{ src: 'palito-doble-crunch', w: 270, h: 853 }] },
      { name: 'Palito Bombón', detail: 'Crema americana con baño de repostería.', price: 3, images: [{ src: 'palito-bombon', w: 337, h: 799 }] },
      { name: 'Palito Cremoso', detail: 'De fresa con pulpa o de crema americana.', price: 2.5, images: [{ src: 'palito-cremoso', w: 344, h: 827 }] },
    ],
    more: ['Palito Frutal de fresa, naranja o limón', 'Pico Dulce'],
  },
  {
    id: 'bombones',
    title: 'Bombones',
    line: 'Se parten y ahí está lo bueno.',
    bg: '#10069f',
    ink: '#ffffff',
    items: [
      { name: 'Bombón Escocés', detail: 'Chocolate y crema americana, corazón de manjar y crocante de maní.', price: 5.5, images: [{ src: 'bombon-escoces', w: 546, h: 373 }] },
      { name: 'Bombón Suizo', detail: 'Dulce de leche y crema americana con baño de repostería.', price: 4.9, images: [{ src: 'bombon-suizo', w: 682, h: 384 }] },
      { name: 'Bombón Crocante', detail: 'Dulce de leche, chocolate con leche y cereal inflado.', price: 4.5, images: [{ src: 'bombon-crocante', w: 636, h: 390 }] },
    ],
    more: ['Bombón Split de vainilla con dulce de leche'],
  },
  {
    id: 'tortas',
    title: 'Tortas',
    line: 'Doce porciones, cero horno.',
    bg: '#ffc21a',
    ink: '#3a1408',
    items: [
      { name: 'Torta Grido rellena', detail: 'Chocolate, dulce de leche y crema americana con salsa de chocolate.', price: 39.9, images: [{ src: 'torta-rellena', w: 999, h: 623 }] },
      { name: 'Torta Cookies and Cream', detail: 'Crema americana, corazón de dulce de leche y galletas Oreo.', price: 39.9, images: [{ src: 'torta-cookies', w: 1000, h: 722 }] },
    ],
    more: ['Torta Cookies Mousse'],
  },
  {
    id: 'postres',
    title: 'Postres',
    line: 'Para el final, o para empezar.',
    bg: '#d80f36',
    ink: '#ffffff',
    items: [
      { name: 'Almendrado', detail: 'Crema americana bajo una capa de maní crocante.', price: 4.5, images: [{ src: 'almendrado', w: 602, h: 317 }] },
      { name: 'Alfajor Cookies and Cream', detail: 'Galleta de cacao, dulce de leche y chocolate con leche.', price: 5.5, images: [{ src: 'alfajor', w: 455, h: 375 }] },
      { name: 'Bocaditos', detail: 'Frambuesas o fresas en doble baño de chocolate.', price: 16.9, images: [{ src: 'bocaditos', w: 520, h: 405 }] },
    ],
    more: ['Casatta', 'Crocantino', 'Delicia', 'Lemon pie', 'Semifríos'],
  },
  {
    id: 'casa',
    title: 'Para la casa',
    line: 'El congelador también merece.',
    bg: '#41aee3',
    ink: '#06104f',
    items: [
      { name: 'Familiar 3 L', detail: 'Tres sabores en un balde. Hay cuatro combinaciones.', price: 42.9, images: [{ src: 'familiar', w: 443, h: 377 }] },
      { name: 'Tentación 1 L', detail: 'Un solo sabor: chocolate, crema cookie, crema americana, fresa y más.', price: 19.9, images: ['americana', 'chocolate', 'fresa', 'cookie'].map((id) => ({ src: `tentacion-${id}`, w: 278, h: 328 })) },
    ],
    more: [],
  },
]

export const products = productFamilies.flatMap((family) => family.items)
