export type Lang = 'en' | 'ar'

export type Governorate = {
  code: string
  name: string
  nameAr: string
  eta: string
  etaAr: string
}

export const FREE_SHIPPING_THRESHOLD = 3500
export const FLAT_SHIPPING_FEE = 75
export const PROMO_CODES = {
  NERVE10: 0.1,
  DROP10: 0.1,
} as const

export type ValidPromoCode = keyof typeof PROMO_CODES

export const EGYPT_GOVERNORATES: Governorate[] = [
  { code: 'CAI', name: 'Cairo', nameAr: 'القاهرة', eta: '1–2 business days', etaAr: '1–2 يوم عمل' },
  { code: 'GIZ', name: 'Giza', nameAr: 'الجيزة', eta: '1–2 business days', etaAr: '1–2 يوم عمل' },
  { code: 'ALX', name: 'Alexandria', nameAr: 'الإسكندرية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'QAL', name: 'Qalyubia', nameAr: 'القليوبية', eta: '1–2 business days', etaAr: '1–2 يوم عمل' },
  { code: 'DAK', name: 'Dakahlia', nameAr: 'الدقهلية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'SHA', name: 'Sharqia', nameAr: 'الشرقية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'GHA', name: 'Gharbia', nameAr: 'الغربية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'MON', name: 'Monufia', nameAr: 'المنوفية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'BEH', name: 'Beheira', nameAr: 'البحيرة', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'KFS', name: 'Kafr El Sheikh', nameAr: 'كفر الشيخ', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'DAM', name: 'Damietta', nameAr: 'دمياط', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'PTS', name: 'Port Said', nameAr: 'بورسعيد', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'ISM', name: 'Ismailia', nameAr: 'الإسماعيلية', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'SUZ', name: 'Suez', nameAr: 'السويس', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'NNS', name: 'North Sinai', nameAr: 'شمال سيناء', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'SNS', name: 'South Sinai', nameAr: 'جنوب سيناء', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'RDS', name: 'Red Sea', nameAr: 'البحر الأحمر', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'MAT', name: 'Matrouh', nameAr: 'مطروح', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'FAY', name: 'Fayoum', nameAr: 'الفيوم', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'BNS', name: 'Beni Suef', nameAr: 'بني سويف', eta: '2–3 business days', etaAr: '2–3 أيام عمل' },
  { code: 'MNY', name: 'Minya', nameAr: 'المنيا', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'ASY', name: 'Assiut', nameAr: 'أسيوط', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'SOH', name: 'Sohag', nameAr: 'سوهاج', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'QEN', name: 'Qena', nameAr: 'قنا', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'LUX', name: 'Luxor', nameAr: 'الأقصر', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'ASN', name: 'Aswan', nameAr: 'أسوان', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
  { code: 'NVL', name: 'New Valley', nameAr: 'الوادي الجديد', eta: '3–4 business days', etaAr: '3–4 أيام عمل' },
]

export type PaymentMethodId = 'cod' | 'card' | 'instapay' | 'vodafone_cash'

export const PAYMENT_METHODS: {
  id: PaymentMethodId
  label: string
  labelAr: string
  note: string
  noteAr: string
}[] = [
  {
    id: 'cod',
    label: 'Cash on delivery (inspect before paying)',
    labelAr: 'الدفع عند الاستلام (افتح وعاين قبل ما تدفع)',
    note: 'Open and inspect your order with the Bosta / Mylerz courier before paying in EGP.',
    noteAr: 'يمكنك فتح الشحنة ومعاينتها مع مندوب بوسطة أو مايلرز قبل الدفع بالجنيه المصري.',
  },
  {
    id: 'instapay',
    label: 'InstaPay',
    labelAr: 'إنستاباي (InstaPay)',
    note: 'Instant transfer using your IPA handle.',
    noteAr: 'تحويل فوري عن طريق عنوان InstaPay الخاص بك.',
  },
  {
    id: 'vodafone_cash',
    label: 'Vodafone Cash',
    labelAr: 'فودافون كاش',
    note: 'Pay easily from your mobile wallet.',
    noteAr: 'ادفع بسهولة من محفظتك الإلكترونية.',
  },
  {
    id: 'card',
    label: 'Card (Visa / Mastercard / Meeza)',
    labelAr: 'بطاقة بنكية (فيزا / ماستركارد / ميزة)',
    note: 'Preview checkout — no card details required here.',
    noteAr: 'معاينة للطلب فقط — مش محتاج تدخل بيانات كارت هنا.',
  },
]

export function formatEGP(amount: number, lang: Lang = 'en'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  const formatted = safe.toLocaleString('en-US')
  return lang === 'ar' ? formatted + ' ج.م' : 'EGP ' + formatted
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '')
}

export function applyPromoCode(rawCode: string, subtotal: number) {
  const code = normalizePromoCode(rawCode)
  if (!code) {
    return { valid: false, code: '', rate: 0, discount: 0, reason: 'empty' as const }
  }
  const rate = PROMO_CODES[code as ValidPromoCode]
  if (!rate) {
    return { valid: false, code, rate: 0, discount: 0, reason: 'invalid' as const }
  }
  const safeSubtotal = Math.max(0, subtotal)
  const discount = Math.round(safeSubtotal * rate)
  return { valid: true, code: code as ValidPromoCode, rate, discount, reason: 'applied' as const }
}

export function calculateShipping(governorateCode: string, subtotalAfterDiscount: number) {
  const gov =
    EGYPT_GOVERNORATES.find((g) => g.code === governorateCode) ?? EGYPT_GOVERNORATES[0]
  const safeSubtotal = Math.max(0, subtotalAfterDiscount)
  const qualifiesFree = safeSubtotal >= FREE_SHIPPING_THRESHOLD
  const fee = safeSubtotal === 0 ? 0 : qualifiesFree ? 0 : FLAT_SHIPPING_FEE
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - safeSubtotal)
  return {
    governorate: gov,
    fee,
    isFree: qualifiesFree && safeSubtotal > 0,
    eta: gov.eta,
    etaAr: gov.etaAr,
    remainingForFree,
    total: safeSubtotal + fee,
  }
}

export function calculateOrderTotals(
  subtotal: number,
  promoCode: string,
  governorateCode: string,
) {
  const safeSubtotal = Math.max(0, subtotal)
  const promo = applyPromoCode(promoCode, safeSubtotal)
  const discountedSubtotal = Math.max(0, safeSubtotal - promo.discount)
  const shipping = calculateShipping(governorateCode, discountedSubtotal)
  return {
    subtotal: safeSubtotal,
    promoCode: promo.valid ? promo.code : '',
    discount: promo.discount,
    discountedSubtotal,
    shippingFee: shipping.fee,
    isFreeShipping: shipping.isFree,
    remainingForFree: shipping.remainingForFree,
    eta: shipping.eta,
    etaAr: shipping.etaAr,
    governorate: shipping.governorate,
    total: discountedSubtotal + shipping.fee,
  }
}

export function normalizeEgyptPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '')
  if (digits.startsWith('+20')) return '0' + digits.slice(3).replace(/^\+?/, '')
  if (digits.startsWith('0020')) return '0' + digits.slice(4)
  if (digits.startsWith('20') && digits.length === 12) return '0' + digits.slice(2)
  return digits
}

export function validateEgyptPhone(raw: string): boolean {
  const normalized = normalizeEgyptPhone(raw.trim())
  return /^01[0125]\d{8}$/.test(normalized)
}

export type CheckoutFormInput = {
  fullName: string
  phone: string
  governorate: string
  area: string
  address: string
  paymentMethod: PaymentMethodId
  walletPhone?: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutFormInput, string>>

export function validateCheckoutForm(input: CheckoutFormInput, lang: Lang = 'en'): CheckoutErrors {
  const errors: CheckoutErrors = {}
  const ar = lang === 'ar'
  if (input.fullName.trim().length < 3) {
    errors.fullName = ar ? 'اكتب الاسم بالكامل.' : 'Enter your full name.'
  }
  if (!validateEgyptPhone(input.phone)) {
    errors.phone = ar
      ? 'اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015).'
      : 'Enter a valid 11-digit Egyptian mobile number (010, 011, 012, or 015).'
  }
  if (!EGYPT_GOVERNORATES.some((g) => g.code === input.governorate)) {
    errors.governorate = ar ? 'اختار المحافظة.' : 'Choose a governorate.'
  }
  if (input.area.trim().length < 2) {
    errors.area = ar
      ? 'اكتب المنطقة أو الحي (مثال: الزمالك، المعادي، سموحة).'
      : 'Enter your district or neighborhood (e.g. Zamalek, Maadi, Smouha).'
  }
  if (input.address.trim().length < 6) {
    errors.address = ar
      ? 'اكتب اسم الشارع ورقم العمارة والشقة.'
      : 'Enter your street name, building, and apartment number.'
  }
  if (
    input.paymentMethod === 'vodafone_cash' &&
    !validateEgyptPhone(input.walletPhone || input.phone)
  ) {
    errors.walletPhone = ar
      ? 'اكتب رقم محفظة مصري صحيح.'
      : 'Enter a valid Egyptian wallet number.'
  }
  return errors
}

export type FitPreference = 'slim' | 'regular' | 'oversized'

export function recommendSize({
  heightCm,
  weightKg,
  fit,
}: {
  heightCm: number
  weightKg: number
  fit: FitPreference
}): { size: 'XS' | 'S' | 'M' | 'L' | 'XL'; score: number } {
  const h = Math.max(145, Math.min(210, heightCm))
  const w = Math.max(40, Math.min(140, weightKg))
  // Balanced streetwear sizing index combining body weight and height
  let score = (w - 50) * 0.1 + (h - 160) * 0.045
  if (fit === 'slim') score -= 0.7
  if (fit === 'oversized') score += 0.85

  let size: 'XS' | 'S' | 'M' | 'L' | 'XL' = 'M'
  if (score < 0.7) size = 'XS'
  else if (score < 1.85) size = 'S'
  else if (score < 3.15) size = 'M'
  else if (score < 4.45) size = 'L'
  else size = 'XL'

  return { size, score: Number(score.toFixed(2)) }
}

export function generateOrderRef(timestamp = Date.now()): string {
  const code = String((Math.abs(Math.floor(timestamp)) % 9000) + 1000)
  return 'NRV-' + code
}
