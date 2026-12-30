import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeHeaderGlass,
  isDarkColor,
  parseRgb,
  pickHeaderToneFromSamples,
  toneFromBackground,
} from './headerTone'

test('parseRgb handles rgb, rgba, transparent, and invalid inputs', () => {
  assert.deepEqual(parseRgb('rgb(3, 9, 31)'), { r: 3, g: 9, b: 31, a: 1 })
  assert.deepEqual(parseRgb('rgba(250, 246, 238, 0.9)'), { r: 250, g: 246, b: 238, a: 0.9 })
  assert.equal(parseRgb('rgba(0, 0, 0, 0)'), null)
  assert.equal(parseRgb('transparent'), null)
  assert.equal(parseRgb('not-a-color'), null)
})

test('toneFromBackground returns dark for midnight navy and light for cream paper', () => {
  assert.equal(toneFromBackground('rgb(3, 9, 31)'), 'dark')
  assert.equal(toneFromBackground('rgb(9, 20, 56)'), 'dark')
  assert.equal(toneFromBackground('rgb(177, 15, 30)'), 'dark')
  assert.equal(toneFromBackground('rgb(250, 246, 238)'), 'light')
  assert.equal(toneFromBackground('rgb(239, 233, 218)'), 'light')
  assert.equal(toneFromBackground('rgba(0, 0, 0, 0)'), null)
})

test('isDarkColor and pickHeaderToneFromSamples pick majority contrast', () => {
  assert.equal(isDarkColor({ r: 3, g: 9, b: 31 }), true)
  assert.equal(isDarkColor({ r: 250, g: 246, b: 238 }), false)
  assert.equal(pickHeaderToneFromSamples(['dark', 'dark', 'light']), 'dark')
  assert.equal(pickHeaderToneFromSamples(['light', 'dark', 'light']), 'light')
  assert.equal(pickHeaderToneFromSamples([]), 'light')
})

test('computeHeaderGlass smoothly interpolates scroll opacity between 0 and 1', () => {
  assert.equal(computeHeaderGlass(0, 0, 96), 0)
  assert.equal(computeHeaderGlass(-10, 0, 96), 0)
  assert.equal(computeHeaderGlass(48, 0, 96), 0.5)
  assert.equal(computeHeaderGlass(96, 0, 96), 1)
  assert.equal(computeHeaderGlass(400, 0, 96), 1)
  assert.equal(computeHeaderGlass(Number.NaN, 0, 96), 0)
  assert.ok(computeHeaderGlass(24, 0, 96) < 0.25)
  assert.ok(computeHeaderGlass(72, 0, 96) > 0.75)
})
