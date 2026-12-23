import test from 'node:test'
import assert from 'node:assert/strict'
import { formatEGP, recommendSize } from './egypt.ts'

test('formatEGP supports English and Arabic currency formats', () => {
  assert.equal(formatEGP(4200, 'en'), 'EGP 4,200')
  assert.equal(formatEGP(4200, 'ar'), '4,200 ج.م')
})

test('formatEGP handles invalid values safely', () => {
  assert.equal(formatEGP(Number.NaN, 'en'), 'EGP 0')
})

test('recommendSize responds to height, weight, and fit preference', () => {
  const slim = recommendSize({ heightCm: 175, weightKg: 70, fit: 'slim' })
  const oversized = recommendSize({ heightCm: 175, weightKg: 70, fit: 'oversized' })
  const order = ['XS', 'S', 'M', 'L', 'XL']
  assert.ok(order.indexOf(oversized.size) >= order.indexOf(slim.size))

  const xl = recommendSize({ heightCm: 192, weightKg: 98, fit: 'oversized' })
  assert.equal(xl.size, 'XL')
})
