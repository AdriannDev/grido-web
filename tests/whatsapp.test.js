import assert from 'node:assert/strict'
import { test } from 'node:test'
import { store } from '../src/config/store.js'
import { flavorById } from '../src/data/flavors.js'
import { sizes } from '../src/data/products.js'
import { generalMessage, joinList, potMessage, prettyPhone, whatsappUrl } from '../src/lib/whatsapp.js'

const real = { ...store, simulated: false, whatsapp: '51 987 654 321' }

test('con datos simulados el enlace no lleva ningún número', () => {
  const url = new URL(whatsappUrl({ ...store, simulated: true }, 'Hola'))
  assert.equal(url.host, 'wa.me')
  assert.equal(url.pathname, '/')
  assert.equal(url.searchParams.get('text'), 'Hola')
})

test('con el número real el enlace abre ese chat', () => {
  assert.equal(new URL(whatsappUrl(real, 'Hola')).pathname, '/51987654321')
  assert.equal(prettyPhone(real.whatsapp), '+51 987 654 321')
})

test('el mensaje del pote nombra tamaño y sabores', () => {
  const text = potMessage(real, sizes[1], ['fresa', 'lucuma', 'chocolate'].map((id) => flavorById.get(id)))
  assert.match(text, /½ kg/)
  for (const name of ['Fresa', 'Lúcuma', 'Chocolate']) assert.match(text, new RegExp(`• ${name}`))
  assert.equal(new URL(whatsappUrl(real, text)).searchParams.get('text'), text)
})

test('el saludo cambia si el local ya abrió', () => {
  assert.match(generalMessage({ ...store, status: 'soon' }), /cuándo abren/)
  assert.match(generalMessage({ ...store, status: 'open' }), /pedido/)
})

test('las listas se leen en español', () => {
  assert.equal(joinList(['Fresa']), 'Fresa')
  assert.equal(joinList(['Fresa', 'Lúcuma', 'Limón']), 'Fresa, Lúcuma y Limón')
})

test('un pote sin sabores elegidos pregunta por los sabores del día', () => {
  const text = potMessage(store, { label: '½ kg' }, [])
  assert.match(text, /½ kg\. ¿Qué sabores tienen hoy\?/)
  assert.doesNotMatch(text, /con:/)
})
