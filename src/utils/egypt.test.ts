import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyPromoCode,
  calculateOrderTotals,
  calculateShipping,
  EGYPT_GOVERNORATES,
  formatEGP,
  generateOrderRef,
  normalizeEgyptPhone,
  recommendSize,
  validateCheckoutForm,
  validateEgyptPhone,
} from './egypt'

test('includes all 27 official Egyptian governorates', () => {
  assert.equal(EGYPT_GOVERNORATES.length, 27)
  assert.ok(EGYPT_GOVERNORATES.some((g) => g.code === 'NNS'))
  assert.ok(EGYPT_GOVERNORATES.some((g) => g.code === 'NVL'))
})

test('formatEGP supports English and Arabic currency formats', () => {
  assert.equal(formatEGP(4200, 'en'), 'EGP 4,200')
  assert.equal(formatEGP(4200, 'ar'), '4,200 ج.م')
})

test('calculateShipping applies flat 75 EGP and free over 3,500 nationwide', () => {
  const alexUnder = calculateShipping('ALX', 2000)
  assert.equal(alexUnder.fee, 75)
  assert.equal(alexUnder.isFree, false)
  assert.equal(alexUnder.remainingForFree, 1500)

  const luxorFree = calculateShipping('LUX', 3500)
  assert.equal(luxorFree.fee, 0)
  assert.equal(luxorFree.isFree, true)

  const empty = calculateShipping('CAI', 0)
  assert.equal(empty.fee, 0)
})

test('applyPromoCode supports NERVE10 and DROP10 case-insensitively', () => {
  const n = applyPromoCode(' nerve10 ', 4000)
  assert.equal(n.valid, true)
  assert.equal(n.code, 'NERVE10')
  assert.equal(n.discount, 400)

  const d = applyPromoCode('drop10', 2500)
  assert.equal(d.valid, true)
  assert.equal(d.code, 'DROP10')
  assert.equal(d.discount, 250)

  const bad = applyPromoCode('FAKE50', 2500)
  assert.equal(bad.valid, false)
  assert.equal(bad.discount, 0)
})

test('calculateOrderTotals computes free-shipping threshold after discount', () => {
  // 3,800 - 10% (380) = 3,420 -> below 3,500 -> adds 75 EGP shipping
  const totals = calculateOrderTotals(3800, 'NERVE10', 'CAI')
  assert.equal(totals.discount, 380)
  assert.equal(totals.discountedSubtotal, 3420)
  assert.equal(totals.shippingFee, 75)
  assert.equal(totals.total, 3495)
})

test('validateEgyptPhone and validateCheckoutForm work for EN and AR', () => {
  assert.equal(validateEgyptPhone('+20 10-1234-5678'), true)
  assert.equal(normalizeEgyptPhone('00201555555555'), '01555555555')
  assert.equal(validateEgyptPhone('01912345678'), false)

  const arErr = validateCheckoutForm(
    {
      fullName: 'أ',
      phone: '123',
      governorate: 'CAI',
      area: '',
      address: '1',
      paymentMethod: 'cod',
    },
    'ar',
  )
  assert.ok(arErr.fullName?.includes('الاسم'))
  assert.ok(arErr.phone?.includes('مصري'))
})

test('recommendSize responds to height, weight, and fit preference', () => {
  const slim = recommendSize({ heightCm: 175, weightKg: 70, fit: 'slim' })
  const oversized = recommendSize({ heightCm: 175, weightKg: 70, fit: 'oversized' })
  const order = ['XS', 'S', 'M', 'L', 'XL']
  assert.ok(order.indexOf(oversized.size) >= order.indexOf(slim.size))

  const xl = recommendSize({ heightCm: 192, weightKg: 98, fit: 'oversized' })
  assert.equal(xl.size, 'XL')
})

test('validateCheckoutForm requires valid wallet phone for Vodafone Cash', () => {
  const err = validateCheckoutForm(
    {
      fullName: 'Karim Nabil',
      phone: '01012345678',
      governorate: 'GIZ',
      area: 'Dokki',
      address: 'Tahrir St, Bldg 8',
      paymentMethod: 'vodafone_cash',
      walletPhone: '12345',
    },
    'en',
  )
  assert.ok(err.walletPhone?.includes('wallet'))

  const emptyPromo = applyPromoCode('   ', 4000)
  assert.equal(emptyPromo.valid, false)
  assert.equal(emptyPromo.reason, 'empty')
})

test('generateOrderRef produces NRV reference', () => {
  assert.match(generateOrderRef(1700000123), /^NRV-\d{4}$/)
})
