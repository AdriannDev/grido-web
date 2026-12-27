import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cravings, families, flavors, flavorsOf } from '../src/data/flavors.js'
import { productFamilies, products, sizes } from '../src/data/products.js'

const channel = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test('hay 38 sabores, sin repetir, repartidos como en la carta oficial', () => {
  assert.equal(flavors.length, 38)
  assert.equal(new Set(flavors.map((f) => f.id)).size, 38)
  assert.equal(new Set(flavors.map((f) => f.name)).size, 38)
  const count = Object.fromEntries(families.map((f) => [f.id, flavorsOf(f.id).length]))
  assert.deepEqual(count, { frutas: 7, agua: 5, cremas: 6, chocolates: 6, manjar: 5, especiales: 9 })
})

test('cada sabor dice qué lleva y a qué familia pertenece', () => {
  for (const f of flavors) {
    assert.ok(f.line.length > 20 && f.line.length < 90, `${f.id}: descripción`)
    assert.ok(f.contains.length >= 2, `${f.id}: ingredientes`)
    assert.ok(families.some((x) => x.id === f.family), `${f.id}: familia`)
    assert.ok(f.nutrition === null || (f.nutrition.length === 4 && f.nutrition[0] >= 60 && f.nutrition[0] <= 170), `${f.id}: calorías`)
  }
})

test('el nombre gigante, con lo que va antes y después, forma el nombre completo', () => {
  for (const f of flavors) assert.equal([f.pre, f.big, f.rest].filter(Boolean).join(' '), f.name)
})

test('los helados al agua no llevan leche y los demás sí', () => {
  for (const f of flavors) assert.equal(f.contains.some((c) => /leche|crema/i.test(c)), f.family !== 'agua', f.id)
})

test('cada antojo de la carta encuentra sabores', () => {
  for (const c of cravings.slice(1)) assert.ok(flavors.some((f) => f.tags.includes(c.id)), c.id)
})

test('el texto se lee sobre el color de cada sabor (4.5:1)', () => {
  const low = flavors.map((f) => [f.id, contrast(f.bg, f.ink).toFixed(2)]).filter(([, c]) => c < 4.5)
  assert.deepEqual(low, [])
})

test('el texto se lee sobre el color de cada familia de productos (4.5:1)', () => {
  assert.deepEqual(productFamilies.map((f) => [f.id, contrast(f.bg, f.ink)]).filter(([, c]) => c < 4.5), [])
})

test('cada ingrediente 3D que usa un sabor está modelado', () => {
  const source = ['fruits', 'treats'].map((n) => readFileSync(new URL(`../src/three/props/${n}.js`, import.meta.url), 'utf8')).join('\n')
  for (const name of new Set(flavors.flatMap((f) => f.props))) assert.match(source, new RegExp(`export (function|const) ${name}\\b`), name)
})

test('cada producto tiene precio y foto', () => {
  assert.ok(products.length >= 12)
  for (const p of products) {
    assert.ok(p.price > 0, p.name)
    assert.ok(p.images.length > 0, p.name)
    for (const { src } of p.images) assert.ok(existsSync(new URL(`../public/img/products/${src}.webp`, import.meta.url)), src)
  }
  assert.deepEqual(sizes.map((s) => s.max), [2, 3, 4])
})
