/**
 * Los 38 sabores. Lo que distingue a cada uno y sus calorías salen de la página
 * y la tabla nutricional de Grido Perú (porción de 60 g, una bola). La base
 * (leche y crema de leche, o agua y azúcar) está puesta según el tipo de helado:
 * no es la lista oficial de ingredientes ni sirve para alergias.
 * `nutrition: null` = ese sabor no está en la tabla de la marca.
 * nutrition: [kcal, azúcares g, proteínas g, grasas g]
 */
export const families = [
  { id: 'frutas', name: 'Frutas a la crema', line: 'Fruta de verdad en crema helada' },
  { id: 'agua', name: 'Al agua', line: 'Sin crema de leche, bien refrescantes' },
  { id: 'cremas', name: 'Cremas', line: 'Suaves, los clásicos de siempre' },
  { id: 'chocolates', name: 'Chocolates', line: 'Del blanco al más intenso' },
  { id: 'manjar', name: 'Dulce de leche', line: 'El corazón argentino de Grido' },
  { id: 'especiales', name: 'Especiales', line: 'Postres enteros en una bola' },
]

/** Para elegir por antojo en la carta. */
export const cravings = [
  { id: 'todos', name: 'Todos' },
  { id: 'fruta', name: 'Con fruta' },
  { id: 'chocolate', name: 'Con chocolate' },
  { id: 'manjar', name: 'Con manjar' },
  { id: 'crocante', name: 'Con algo crocante' },
  { id: 'suave', name: 'Lisos y suaves' },
  { id: 'agua', name: 'Sin crema de leche' },
]

const WHITE = '#ffffff'
const COCOA = '#33120a'
const NAVY = '#06104f'

const darkChips = (count = 46, size = 0.15) => ({ shape: 'chip', color: '#23100a', light: '#57301e', count, size, rough: 0.3 })
const caramel = (amount) => ({ color: '#a8581c', amount })

export const flavors = [
  // Frutas a la crema
  {
    id: 'fresa', name: 'Fresa', family: 'frutas', big: 'Fresa',
    line: 'Crema rosada con pulpa de fresa, la de toda la vida.',
    contains: ['Pulpa de fresa', 'Leche', 'Crema de leche'], tags: ['fruta'],
    nutrition: [117, 15, 2.1, 4.9], bg: '#d80f36', ink: WHITE,
    look: { base: '#f6b9c6', deep: '#e27c93', swirl: { color: '#c81e34', amount: 0.35 }, gloss: 0.12 },
    chunks: [{ shape: 'rock', color: '#b50f22', light: '#ef4a4a', count: 20, size: 0.16, rough: 0.15 }],
    props: ['strawberry', 'strawberryHalf', 'strawberry', 'strawberryHalf', 'mint', 'strawberry', 'cream'],
  },
  {
    id: 'lucuma', name: 'Lúcuma', family: 'frutas', big: 'Lúcuma',
    line: 'La fruta más peruana, cremosa y con ese dulzor a caramelo.',
    contains: ['Lúcuma', 'Leche', 'Crema de leche'], tags: ['fruta', 'suave'],
    nutrition: null, bg: '#5a2d91', ink: WHITE,
    look: { base: '#efbf7c', deep: '#d08d3e', gloss: 0.08 }, chunks: [],
    props: ['lucuma', 'lucumaHalf', 'lucumaHalf', 'lucuma', 'lucumaHalf', 'lucuma'],
  },
  {
    id: 'durazno', name: 'Durazno', family: 'frutas', big: 'Durazno',
    line: 'Pulpa de durazno batida con crema helada.',
    contains: ['Pulpa de durazno', 'Leche', 'Crema de leche'], tags: ['fruta'],
    nutrition: [114, 14, 2, 4.7], bg: '#0b6e4f', ink: WHITE,
    look: { base: '#fbc49a', deep: '#ec8f58', gloss: 0.1 },
    chunks: [{ shape: 'cube', color: '#f08a2c', light: '#ffc061', count: 20, size: 0.16, rough: 0.18 }],
    props: ['peach', 'peachHalf', 'peach', 'peachHalf', 'mint', 'peachHalf'],
  },
  {
    id: 'pina', name: 'Piña', family: 'frutas', big: 'Piña',
    line: 'Trozos de piña que se sienten en cada cucharada.',
    contains: ['Trozos de piña', 'Leche', 'Crema de leche'], tags: ['fruta'],
    nutrition: [113, 13, 1.9, 4.1], bg: '#00702f', ink: WHITE,
    look: { base: '#fbf2a6', deep: '#ead35a', gloss: 0.1 },
    chunks: [{ shape: 'cube', color: '#f2c21c', light: '#ffe678', count: 24, size: 0.15, rough: 0.2 }],
    props: ['pineapple', 'pineappleChunk', 'pineappleChunk', 'mint', 'pineappleChunk', 'pineappleChunk'],
  },
  {
    id: 'cereza', name: 'Cereza', family: 'frutas', big: 'Cereza',
    line: 'Crema de cereza con trozos de la fruta.',
    contains: ['Trozos de cereza', 'Leche', 'Crema de leche'], tags: ['fruta'],
    nutrition: [130, 17, 2.2, 5.9], bg: '#7d0a2a', ink: WHITE,
    look: { base: '#f3b0bb', deep: '#d86a80', swirl: { color: '#a50f2d', amount: 0.22 }, gloss: 0.12 },
    chunks: [{ shape: 'rock', color: '#7d0a1e', light: '#c8203a', count: 18, size: 0.18, rough: 0.12 }],
    props: ['cherries', 'cherries', 'cream', 'cherries', 'cherries', 'creamPink'],
  },
  {
    id: 'banana-manjar', name: 'Banana con manjar blanco', family: 'frutas', big: 'Banana', rest: 'con manjar blanco',
    line: 'Banana triturada con vetas de dulce de leche repostero.',
    contains: ['Banana', 'Dulce de leche repostero', 'Leche'], tags: ['fruta', 'manjar'],
    nutrition: null, bg: '#ffc917', ink: COCOA,
    look: { base: '#fbefc6', deep: '#ecd38b', swirl: caramel(0.5), gloss: 0.12 }, chunks: [],
    props: ['banana', 'bananaSlice', 'manjar', 'bananaSlice', 'banana', 'bananaSlice', 'toffee'],
  },
  {
    id: 'quinotos', name: 'Quinotos al whisky', family: 'frutas', big: 'Quinotos', rest: 'al whisky',
    line: 'Vainilla con quinotos en almíbar y un toque de whisky.',
    contains: ['Quinotos en almíbar', 'Vainilla', 'Toque de whisky', 'Leche'], tags: ['fruta', 'alcohol'],
    nutrition: [134, 18, 2.2, 5.9], bg: '#a23b00', ink: WHITE,
    look: { base: '#f7e9c4', deep: '#e6c77a', swirl: { color: '#e8851a', amount: 0.3 }, gloss: 0.16 },
    chunks: [{ shape: 'rock', color: '#e06c0a', light: '#ffa837', count: 20, size: 0.16, rough: 0.14 }],
    props: ['kumquat', 'kumquat', 'orangeHalf', 'kumquat', 'vanilla', 'kumquat'],
  },

  // Al agua
  {
    id: 'maracuya', name: 'Maracuyá', family: 'agua', big: 'Maracuyá',
    line: 'Pulpa de maracuyá: ácido, intenso y directo.',
    contains: ['Pulpa de maracuyá', 'Agua', 'Azúcar'], tags: ['fruta', 'agua'],
    nutrition: [76, 18, 0, 0], bg: '#c4006a', ink: WHITE,
    look: { base: '#ffb31a', deep: '#ee8303', gloss: 0.2 },
    chunks: [{ shape: 'seed', color: '#1b1208', light: '#3a2a14', count: 44, size: 0.085, rough: 0.25 }],
    props: ['passionHalf', 'passionHalf', 'mint', 'passionHalf', 'passionHalf', 'passionHalf'],
  },
  {
    id: 'limon', name: 'Limón', family: 'agua', big: 'Limón',
    line: 'Jugo de limón helado. El que limpia el paladar.',
    contains: ['Jugo de limón', 'Agua', 'Azúcar'], tags: ['fruta', 'agua', 'suave'],
    nutrition: [68, 17, 0, 0], bg: '#b9e01f', ink: '#12330b',
    look: { base: '#fbfdf0', deep: '#d9e8a8', gloss: 0.24 },
    chunks: [{ shape: 'strip', color: '#6fae1c', light: '#a5d63c', count: 16, size: 0.1, rough: 0.35 }],
    props: ['lime', 'limeHalf', 'limeHalf', 'mint', 'lime', 'limeHalf'],
  },
  {
    id: 'naranja', name: 'Naranja', family: 'agua', big: 'Naranja',
    line: 'Como exprimir la naranja y congelar el momento.',
    contains: ['Jugo de naranja', 'Agua', 'Azúcar'], tags: ['fruta', 'agua', 'suave'],
    nutrition: null, bg: '#0a3bb5', ink: WHITE,
    look: { base: '#ff9a3c', deep: '#ee6a0c', gloss: 0.22 }, chunks: [],
    props: ['orange', 'orangeHalf', 'orangeHalf', 'mint', 'orange', 'orangeHalf'],
  },
  {
    id: 'fresa-agua', name: 'Fresa al agua', family: 'agua', big: 'Fresa', rest: 'al agua',
    line: 'Trocitos de fresa en helado de agua, sin nada que la tape.',
    contains: ['Trocitos de fresa', 'Agua', 'Azúcar'], tags: ['fruta', 'agua'],
    nutrition: [68, 17, 0, 0], bg: '#ffa3c0', ink: '#5e0520',
    look: { base: '#ee5d84', deep: '#c42a55', gloss: 0.26 },
    chunks: [{ shape: 'rock', color: '#a30b26', light: '#e0304a', count: 22, size: 0.14, rough: 0.14 }],
    props: ['strawberryHalf', 'strawberry', 'strawberryHalf', 'mint', 'strawberry', 'strawberryHalf'],
  },
  {
    id: 'frutos-rojos', name: 'Frutos rojos', family: 'agua', big: 'Frutos rojos',
    line: 'Arándano, frambuesa y fresa en un helado al agua.',
    contains: ['Pulpa de arándano', 'Pulpa de frambuesa', 'Pulpa de fresa', 'Agua'], tags: ['fruta', 'agua'],
    nutrition: [76, 19, 0, 0], bg: '#3f1466', ink: WHITE,
    look: { base: '#cf5a83', deep: '#8f2350', swirl: { color: '#6a1140', amount: 0.3 }, gloss: 0.24 },
    chunks: [{ shape: 'round', color: '#5a0f35', light: '#a6204e', count: 20, size: 0.12, rough: 0.2 }],
    props: ['raspberry', 'blackberry', 'blueberry', 'strawberryHalf', 'blueberry', 'raspberry', 'blueberry'],
  },

  // Cremas
  {
    id: 'vainilla', name: 'Vainilla', family: 'cremas', big: 'Vainilla',
    line: 'Hecha con huevos frescos: amarilla, sedosa, clásica.',
    contains: ['Huevos frescos', 'Vainilla', 'Leche', 'Crema de leche'], tags: ['suave', 'huevo'],
    nutrition: [133, 14, 2.6, 7.3], bg: '#1447d4', ink: WHITE,
    look: { base: '#fce59a', deep: '#e9c14f', fleck: { color: '#6b4a1c', amount: 0.12 }, gloss: 0.1 }, chunks: [],
    props: ['vanilla', 'creamYellow', 'eggYolk', 'vanilla', 'cream', 'vanilla'],
  },
  {
    id: 'granizada', name: 'Crema granizada', family: 'cremas', pre: 'Crema', big: 'granizada',
    line: 'Crema chantilly con trozos de chocolate semiamargo.',
    contains: ['Crema chantilly', 'Chocolate semiamargo', 'Leche'], tags: ['chocolate', 'crocante'],
    nutrition: [158, 15, 2.2, 9.5], bg: '#ff7a1a', ink: COCOA,
    look: { base: '#fffaf0', deep: '#ead9bf', gloss: 0.1 }, chunks: [darkChips(58, 0.15)],
    props: ['chocolate', 'shard', 'cream', 'shard', 'chocolate', 'shard'],
  },
  {
    id: 'americana', name: 'Crema americana', family: 'cremas', pre: 'Crema', big: 'americana',
    line: 'Crema chantilly pura. Combina con todo.',
    contains: ['Crema chantilly', 'Leche', 'Crema de leche'], tags: ['suave'],
    nutrition: [134, 14, 2.3, 7.4], bg: '#cf1257', ink: WHITE,
    look: { base: '#fdf8dc', deep: '#ebdfae', gloss: 0.12 }, chunks: [],
    props: ['cream', 'creamYellow', 'cream', 'wafer', 'cream', 'creamYellow'],
  },
  {
    id: 'menta', name: 'Menta granizada', family: 'cremas', big: 'Menta', rest: 'granizada',
    line: 'Menta fresca con chocolate semiamargo que cruje.',
    contains: ['Menta', 'Chocolate semiamargo', 'Leche'], tags: ['chocolate', 'crocante'],
    nutrition: [158, 15, 2.2, 9.5], bg: '#00594a', ink: WHITE,
    look: { base: '#b3dcc2', deep: '#78b592', gloss: 0.1 }, chunks: [darkChips(58, 0.15)],
    props: ['mint', 'shard', 'mint', 'chocolate', 'mint', 'shard', 'mint'],
  },
  {
    id: 'rusa', name: 'Crema rusa', family: 'cremas', pre: 'Crema', big: 'rusa',
    line: 'Crema de nuez con nueces partidas.',
    contains: ['Nueces partidas', 'Crema de nueces', 'Leche'], tags: ['crocante', 'nueces'],
    nutrition: [132, 12, 2.7, 8.1], bg: '#7b3f0e', ink: WHITE,
    look: { base: '#f0e5d4', deep: '#cfb695', gloss: 0.08 },
    chunks: [{ shape: 'rock', color: '#a06a35', light: '#dcb27c', count: 26, size: 0.15, rough: 0.55 }],
    props: ['walnut', 'walnut', 'cream', 'walnut', 'walnut', 'walnut'],
  },
  {
    id: 'super-gridito', name: 'Súper Gridito', family: 'cremas', big: 'Súper Gridito',
    line: 'Rosado, amarillo y celeste. El favorito de los más chicos.',
    contains: ['Crema chantilly', 'Leche fortificada con vitaminas y minerales'], tags: ['suave'],
    nutrition: [116, 13, 2.2, 5.7], bg: '#6a1fd0', ink: WHITE,
    look: { base: '#f9b8d6', deep: '#ee8dbb', swirl: { color: '#7fcdf2', amount: 1.25 }, swirl2: { color: '#ffe27a', amount: 1.15 }, gloss: 0.12 }, chunks: [],
    props: ['creamPink', 'creamBlue', 'creamYellow', 'creamBlue', 'creamPink', 'creamYellow'],
  },

  // Chocolates
  {
    id: 'chocolate', name: 'Chocolate', family: 'chocolates', big: 'Chocolate',
    line: 'Chocolate semiamargo, denso y parejo.',
    contains: ['Chocolate semiamargo', 'Leche', 'Crema de leche'], tags: ['chocolate', 'suave'],
    nutrition: [139, 14, 2.2, 7.6], bg: '#ff9d1c', ink: COCOA,
    look: { base: '#6b4230', deep: '#3a1f14', gloss: 0.18 }, chunks: [],
    props: ['chocolate', 'shard', 'chocolate', 'shard', 'chocolate', 'shard'],
  },
  {
    id: 'almendras', name: 'Chocolate con almendras', family: 'chocolates', big: 'Chocolate', rest: 'con almendras',
    line: 'Chocolate con almendras garrapiñadas que crujen.',
    contains: ['Chocolate', 'Almendras garrapiñadas', 'Leche'], tags: ['chocolate', 'crocante', 'nueces'],
    nutrition: [144, 15, 2.3, 7.8], bg: '#f7c65b', ink: COCOA,
    look: { base: '#7a4a34', deep: '#452417', gloss: 0.18 },
    chunks: [{ shape: 'rock', color: '#a65a1f', light: '#e3a457', count: 26, size: 0.16, rough: 0.3 }],
    props: ['almond', 'praline', 'chocolate', 'almond', 'praline', 'almond', 'praline'],
  },
  {
    id: 'chocolate-blanco', name: 'Chocolate blanco', family: 'chocolates', pre: 'Chocolate', big: 'blanco',
    line: 'Chocolate blanco con trocitos del mismo chocolate.',
    contains: ['Chocolate blanco', 'Trocitos de chocolate blanco', 'Leche'], tags: ['chocolate'],
    nutrition: [130, 15, 2.6, 6.5], bg: '#5c2a17', ink: WHITE,
    look: { base: '#fbf4d0', deep: '#e6d493', gloss: 0.14 },
    chunks: [{ shape: 'cube', color: '#f0dfa6', light: '#fffbe8', count: 24, size: 0.15, rough: 0.3 }],
    props: ['whiteChocolate', 'whiteChocolate', 'cream', 'whiteChocolate', 'whiteChocolate'],
  },
  {
    id: 'suizo', name: 'Chocolate suizo', family: 'chocolates', pre: 'Chocolate', big: 'suizo',
    line: 'Chocolate sabor toffee con vetas de dulce de leche.',
    contains: ['Chocolate', 'Sabor toffee', 'Dulce de leche repostero', 'Leche'], tags: ['chocolate', 'manjar'],
    nutrition: [146, 17, 2.5, 7], bg: '#c4102b', ink: WHITE,
    look: { base: '#b06a48', deep: '#7a3c22', swirl: { color: '#e0a04a', amount: 0.55 }, gloss: 0.18 }, chunks: [],
    props: ['toffee', 'chocolate', 'manjar', 'toffee', 'shard', 'toffee'],
  },
  {
    id: 'dubai', name: 'Chocolate Dubai', family: 'chocolates', pre: 'Chocolate', big: 'Dubai',
    line: 'Chocolate con relleno crocante y pasta de pistacho.',
    contains: ['Chocolate semiamargo', 'Pasta de pistacho', 'Relleno crocante', 'Leche'], tags: ['chocolate', 'crocante', 'nueces'],
    nutrition: null, bg: '#a6cc3a', ink: COCOA,
    look: { base: '#4b2b1e', deep: '#27120b', swirl: { color: '#8a9a3a', amount: 0.62 }, gloss: 0.2 },
    chunks: [
      { shape: 'rock', color: '#6f8f22', light: '#b8cf5a', count: 14, size: 0.13, rough: 0.5 },
      { shape: 'strip', color: '#c98a35', light: '#edc06c', count: 26, size: 0.12, rough: 0.5 },
    ],
    props: ['pistachio', 'kataifi', 'chocolate', 'pistachio', 'kataifi', 'pistachio', 'shard'],
  },
  {
    id: 'oreo', name: 'Choco blanco Oreo', family: 'chocolates', pre: 'Choco blanco', big: 'Oreo',
    line: 'Chocolate blanco, salsa de dulce de leche y galleta Oreo.',
    contains: ['Chocolate blanco', 'Galleta Oreo', 'Salsa de dulce de leche', 'Leche'], tags: ['chocolate', 'manjar', 'crocante', 'galleta'],
    nutrition: null, bg: '#0b2f8f', ink: WHITE,
    look: { base: '#fdf6dc', deep: '#e4d3a0', swirl: caramel(0.36), gloss: 0.14 },
    chunks: [{ shape: 'rock', color: '#120c0a', light: '#3a2b26', count: 34, size: 0.17, rough: 0.75 }],
    props: ['sandwichCookie', 'whiteChocolate', 'sandwichCookie', 'manjar', 'sandwichCookie', 'whiteChocolate'],
  },

  // Dulce de leche
  {
    id: 'dulce-de-leche', name: 'Dulce de leche', family: 'manjar', big: 'Dulce de leche',
    line: 'El clásico argentino. En Perú le decimos manjar blanco.',
    contains: ['Dulce de leche', 'Leche', 'Crema de leche'], tags: ['manjar', 'suave'],
    nutrition: [124, 15, 1.6, 6.6], bg: '#6cc7f2', ink: NAVY,
    look: { base: '#dfae69', deep: '#b87a34', gloss: 0.16 }, chunks: [],
    props: ['manjar', 'toffee', 'manjar', 'toffee', 'cream', 'toffee'],
  },
  {
    id: 'ddl-granizado', name: 'Dulce de leche granizado', family: 'manjar', pre: 'Dulce de leche', big: 'granizado',
    line: 'Dulce de leche con trozos de chocolate semiamargo.',
    contains: ['Dulce de leche', 'Chocolate semiamargo', 'Leche'], tags: ['manjar', 'chocolate', 'crocante'],
    nutrition: [150, 15, 1.6, 8.8], bg: '#ffd21f', ink: COCOA,
    look: { base: '#cf9552', deep: '#9b5f28', gloss: 0.16 }, chunks: [darkChips(56, 0.16)],
    props: ['manjar', 'shard', 'chocolate', 'toffee', 'shard', 'chocolate'],
  },
  {
    id: 'ddl-nuez', name: 'Dulce de leche con nuez', family: 'manjar', pre: 'Dulce de leche', big: 'con nuez',
    line: 'Dulce de leche con nueces en trozos.',
    contains: ['Dulce de leche', 'Nueces', 'Leche'], tags: ['manjar', 'crocante', 'nueces'],
    nutrition: [138, 15, 2.1, 7.7], bg: '#006d77', ink: WHITE,
    look: { base: '#d9a662', deep: '#a96d2f', gloss: 0.14 },
    chunks: [{ shape: 'rock', color: '#8a5525', light: '#d8ab72', count: 26, size: 0.16, rough: 0.55 }],
    props: ['walnut', 'manjar', 'walnut', 'toffee', 'walnut', 'walnut'],
  },
  {
    id: 'ddl-brownie', name: 'Dulce de leche con brownie', family: 'manjar', pre: 'Dulce de leche con', big: 'brownie',
    line: 'Cubos de brownie húmedo en dulce de leche.',
    contains: ['Dulce de leche', 'Brownie de chocolate', 'Leche'], tags: ['manjar', 'chocolate'],
    nutrition: [129, 12, 1.7, 6], bg: '#b3125e', ink: WHITE,
    look: { base: '#e0ab66', deep: '#b77932', swirl: caramel(0.3), gloss: 0.14 },
    chunks: [{ shape: 'cube', color: '#2f1409', light: '#6a3a20', count: 26, size: 0.19, rough: 0.7 }],
    props: ['brownie', 'manjar', 'brownie', 'toffee', 'brownie', 'brownie'],
  },
  {
    id: 'super-ddl', name: 'Súper dulce de leche', family: 'manjar', pre: 'Súper', big: 'dulce de leche',
    line: 'Dulce de leche con más dulce de leche encima.',
    contains: ['Dulce de leche', 'Extra dulce de leche repostero', 'Leche'], tags: ['manjar'],
    nutrition: [131, 17, 2, 6], bg: '#ffedd0', ink: '#6a2a04',
    look: { base: '#b9783a', deep: '#84481a', swirl: { color: '#6f3208', amount: 0.75 }, gloss: 0.24 }, chunks: [],
    props: ['manjar', 'toffee', 'manjar', 'toffee', 'toffee', 'manjar'],
  },

  // Especiales
  {
    id: 'pistacho', name: 'Pistacho', family: 'especiales', big: 'Pistacho',
    line: 'Pistachos trozados y caramelizados.',
    contains: ['Pistachos caramelizados', 'Leche', 'Crema de leche'], tags: ['crocante', 'nueces'],
    nutrition: [134, 15, 2.4, 7.2], bg: '#ff8ab0', ink: '#3c0b1c',
    look: { base: '#cfcb98', deep: '#a39b58', gloss: 0.1 },
    chunks: [{ shape: 'rock', color: '#7d8f2b', light: '#c3d267', count: 28, size: 0.14, rough: 0.5 }],
    props: ['pistachio', 'pistachio', 'praline', 'pistachio', 'pistachio', 'pistachio', 'pistachio'],
  },
  {
    id: 'cookie', name: 'Crema cookie', family: 'especiales', pre: 'Crema', big: 'cookie',
    line: 'Chantilly con galletas de chocolate trituradas.',
    contains: ['Crema chantilly', 'Galletas de chocolate', 'Leche'], tags: ['chocolate', 'crocante', 'galleta'],
    nutrition: [137, 16, 2.4, 7.3], bg: '#41aee3', ink: NAVY,
    look: { base: '#fbf8ea', deep: '#dcd3b8', fleck: { color: '#2a1d18', amount: 0.5 }, gloss: 0.08 },
    chunks: [{ shape: 'rock', color: '#140d0a', light: '#3d2d27', count: 38, size: 0.15, rough: 0.78 }],
    props: ['sandwichCookie', 'cream', 'sandwichCookie', 'sandwichCookie', 'cream', 'sandwichCookie'],
  },
  {
    id: 'tiramisu', name: 'Tiramisú', family: 'especiales', big: 'Tiramisú',
    line: 'Con bizcochuelo de vainilla, como el postre italiano.',
    contains: ['Bizcochuelo de vainilla', 'Leche', 'Crema de leche'], tags: ['suave'],
    nutrition: [146, 16, 2.8, 7], bg: '#4a2414', ink: WHITE,
    look: { base: '#f6dfa8', deep: '#dcb566', swirl: { color: '#6b3a1c', amount: 0.42 }, gloss: 0.1 },
    chunks: [{ shape: 'cube', color: '#c98f45', light: '#f0c986', count: 18, size: 0.18, rough: 0.85 }],
    props: ['sponge', 'cream', 'sponge', 'creamYellow', 'sponge', 'cream'],
  },
  {
    id: 'tramontana', name: 'Tramontana', family: 'especiales', big: 'Tramontana',
    line: 'Chantilly, dulce de leche y microgalletas bañadas en chocolate.',
    contains: ['Crema chantilly', 'Dulce de leche', 'Microgalletas con chocolate', 'Leche'], tags: ['manjar', 'chocolate', 'crocante', 'galleta'],
    nutrition: [148, 18, 2.6, 7.1], bg: '#cf3f04', ink: WHITE,
    look: { base: '#faf0d8', deep: '#e2cb9a', swirl: caramel(0.62), gloss: 0.14 },
    chunks: [{ shape: 'round', color: '#2c130a', light: '#5e3220', count: 24, size: 0.17, rough: 0.28 }],
    props: ['chocoBall', 'manjar', 'chocoBall', 'chocoBall', 'cream', 'chocoBall', 'toffee'],
  },
  {
    id: 'marroc', name: 'Grido Marroc', family: 'especiales', pre: 'Grido', big: 'Marroc',
    line: 'Pasta de maní, como el bombón argentino.',
    contains: ['Pasta de maní', 'Leche', 'Crema de leche'], tags: ['suave', 'nueces'],
    nutrition: [125, 15, 3.3, 5.7], bg: '#a80f1f', ink: WHITE,
    look: { base: '#e6b98f', deep: '#bf8453', swirl: { color: '#7a4526', amount: 0.24 }, gloss: 0.12 }, chunks: [],
    props: ['peanut', 'chocolate', 'peanut', 'peanut', 'shard', 'peanut'],
  },
  {
    id: 'mascarpone', name: 'Mascarpone con frutos del bosque', family: 'especiales', big: 'Mascarpone', rest: 'con frutos del bosque',
    line: 'Queso mascarpone con arándano, frambuesa y fresa.',
    contains: ['Queso mascarpone', 'Arándano', 'Frambuesa', 'Fresa', 'Leche'], tags: ['fruta'],
    nutrition: [118, 14, 2.2, 5.9], bg: '#2b2a8f', ink: WHITE,
    look: { base: '#f4e2e8', deep: '#d5a9be', swirl: { color: '#8a1f55', amount: 0.6 }, gloss: 0.16 },
    chunks: [{ shape: 'round', color: '#5a0f3a', light: '#a32a5c', count: 16, size: 0.12, rough: 0.2 }],
    props: ['blueberry', 'raspberry', 'cream', 'blackberry', 'blueberry', 'strawberryHalf', 'blueberry'],
  },
  {
    id: 'cappuccino', name: 'Cappuccino granizado', family: 'especiales', big: 'Cappuccino', rest: 'granizado',
    line: 'Café y chocolate, con trocitos de chocolate.',
    contains: ['Café', 'Chocolate', 'Trocitos de chocolate', 'Leche'], tags: ['chocolate', 'crocante'],
    nutrition: [128, 15, 2.1, 6.6], bg: '#0d5c56', ink: WHITE,
    look: { base: '#dcae80', deep: '#ad7747', gloss: 0.12 }, chunks: [darkChips(50, 0.14)],
    props: ['coffeeBean', 'coffeeBean', 'cream', 'shard', 'coffeeBean', 'coffeeBean', 'chocolate'],
  },
  {
    id: 'flan', name: 'Flan', family: 'especiales', big: 'Flan',
    line: 'El flan casero con su manjar, en versión helada.',
    contains: ['Huevos', 'Manjar', 'Leche'], tags: ['manjar', 'suave', 'huevo'],
    nutrition: [138, 17, 2.9, 6.9], bg: '#9c3f06', ink: WHITE,
    look: { base: '#f3cb6b', deep: '#d79a2e', swirl: { color: '#8f4410', amount: 0.45 }, gloss: 0.22 }, chunks: [],
    props: ['flan', 'manjar', 'eggYolk', 'flan', 'toffee', 'flan'],
  },
  {
    id: 'sambayon', name: 'Sambayón', family: 'especiales', big: 'Sambayón',
    line: 'Yema de huevo con vinos marsala y mistela.',
    contains: ['Yema de huevo', 'Vino marsala', 'Mistela', 'Leche'], tags: ['suave', 'huevo', 'alcohol'],
    nutrition: [128, 12, 3, 7.9], bg: '#741336', ink: WHITE,
    look: { base: '#efd16a', deep: '#cfa42e', gloss: 0.16 }, chunks: [],
    props: ['eggYolk', 'creamYellow', 'eggYolk', 'wafer', 'eggYolk', 'creamYellow'],
  },
]

export const flavorById = new Map(flavors.map((flavor) => [flavor.id, flavor]))
export const flavorsOf = (family) => flavors.filter((flavor) => flavor.family === family)
export const familyOf = (flavor) => families.find((family) => family.id === flavor.family)
