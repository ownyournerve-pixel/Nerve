import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  categories,
  money,
  pieces,
  product,
  productColor,
  productDesc,
  productDetail,
  productFitScale,
  productName,
  selectPieces,
  type Product,
} from './collection'
import { SizeFinder } from './components/SizeFinder'
import { useStore } from './main'
import {
  EGYPT_GOVERNORATES,
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS,
  applyPromoCode,
  calculateOrderTotals,
  generateOrderRef,
  validateCheckoutForm,
  type CheckoutErrors,
  type PaymentMethodId,
} from './utils/egypt'
import { useI18n } from './utils/i18n'
import { Flat, Gallery, Grid, Heading, Icon, Photo } from './ui'

export function Shop() {
  const { category } = useParams()
  const { t, lang } = useI18n()
  const { openQuickView, add } = useStore()
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [viewMode, setViewMode] = useState<'studio' | 'model'>('studio')
  const [density, setDensity] = useState<'4' | 'large'>('4')

  const slug = category?.toLowerCase() ?? 'all'
  const activeCat = categories.find((c) => c.key === slug) ?? categories[0]
  const title = activeCat.key === 'all' ? t('Shop all', 'كل المنتجات') : lang === 'ar' ? activeCat.labelAr : activeCat.label

  const filtered = pieces.filter((p) => {
    if (slug === 'all') return true
    if (slug === 'drop-01') return Boolean(p.drop01)
    if (slug === 'women') return p.line === 'Women'
    if (slug === 'men') return p.line === 'Men'
    return p.category === slug
  })

  const sorted =
    sort === 'low'
      ? [...filtered].sort((a, b) => a.price - b.price)
      : sort === 'high'
        ? [...filtered].sort((a, b) => b.price - a.price)
        : filtered

  const sortLabels = {
    featured: t('Featured', 'المميز'),
    low: t('Price: low to high', 'السعر: من الأقل للأعلى'),
    high: t('Price: high to low', 'السعر: من الأعلى للأقل'),
  }

  return (
    <div className="shop">
      <h1>{title}</h1>

      <div className="filters row">
        <nav aria-label={t('Categories', 'الأقسام')}>
          {categories.map((c) => (
            <Link
              key={c.key}
              to={c.path}
              aria-current={activeCat.key === c.key ? 'page' : undefined}
            >
              {lang === 'ar' ? c.labelAr : c.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="shop-toolbar row">
        <div className="shop-controls">
          <div className="view-toggle" role="group" aria-label={t('Image style', 'طريقة العرض')}>
            <button
              type="button"
              aria-pressed={viewMode === 'studio'}
              onClick={() => setViewMode('studio')}
            >
              {t('Studio', 'ستوديو')}
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'model'}
              onClick={() => setViewMode('model')}
            >
              {t('On model', 'على الموديل')}
            </button>
          </div>

          <div className="view-toggle" role="group" aria-label={t('Grid size', 'حجم الشبكة')}>
            <button
              type="button"
              aria-pressed={density === '4'}
              onClick={() => setDensity('4')}
            >
              {t('4-Column', '4 أعمدة')}
            </button>
            <button
              type="button"
              aria-pressed={density === 'large'}
              onClick={() => setDensity('large')}
            >
              {t('Large view', 'عرض كبير')}
            </button>
          </div>
        </div>

        <label className="sort-label">
          <span className="muted">
            {sorted.length} {t('styles', 'قطع')} ·
          </span>
          <span>{sortLabels[sort]}</span>
          <Icon name="down" />
          <select
            aria-label={t('Sort products', 'ترتيب المنتجات')}
            value={sort}
            onChange={(e) => setSort(e.target.value as 'featured' | 'low' | 'high')}
          >
            <option value="featured">{t('Featured', 'المميز')}</option>
            <option value="low">{t('Price: low to high', 'السعر: من الأقل للأعلى')}</option>
            <option value="high">{t('Price: high to low', 'السعر: من الأعلى للأقل')}</option>
          </select>
        </label>
      </div>

      <Grid
        items={sorted}
        viewMode={viewMode}
        density={density}
        onQuickView={openQuickView}
        onQuickAdd={add}
      />
    </div>
  )
}

export function ProductPage() {
  const { id } = useParams()
  const item = product(id)
  const { t } = useI18n()
  if (!item) {
    return (
      <div className="empty">
        <h1>{t('Piece not found', 'القطعة غير موجودة')}</h1>
        <Link className="underline" to="/shop">
          {t('Back to shop', 'العودة للمتجر')}
        </Link>
      </div>
    )
  }
  return <ProductView key={item.id} item={item} />
}

function ProductView({ item }: { item: Product }) {
  const { lang, t } = useI18n()
  const { add, open, openQuickView, total } = useStore()
  const [size, setSize] = useState(item.sizes.length === 1 ? item.sizes[0] : '')
  const [error, setError] = useState(false)
  const [finderOpen, setFinderOpen] = useState(false)
  const [showStickyAtc, setShowStickyAtc] = useState(false)
  const atcRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = atcRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      ([entry]) => setShowStickyAtc(!entry.isIntersecting),
      { threshold: 0.1 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [item.id])

  const soldOut = item.stock === 0
  const lowStock = item.stock > 0 && item.stock <= 5
  const fitScore = productFitScale(item)
  const qualifiesDirectFree = item.price >= FREE_SHIPPING_THRESHOLD
  const remainingWithItem = Math.max(0, FREE_SHIPPING_THRESHOLD - (total + item.price))

  const altColors = (item.altColorIds ?? [])
    .map((id) => product(id))
    .filter((p): p is Product => Boolean(p))

  const completeIds = [
    ...pieces.filter((p) => p.id !== item.id && p.category !== item.category && p.drop01).map((p) => p.id),
    ...pieces.filter((p) => p.id !== item.id && p.category !== item.category).map((p) => p.id),
  ]
  const uniqueLook = Array.from(new Set(completeIds)).slice(0, 4)

  function submit() {
    if (soldOut) return
    if (!size) {
      setError(true)
      return
    }
    add(item, size)
  }

  return (
    <>
      <div className="product">
        <Gallery
          label={productName(item, lang)}
          slides={[
            <Flat key="flat" p={item} />,
            <Photo key="model" frame={item.frame} sizes="(max-width: 740px) 100vw, 53vw" eager />,
          ]}
          thumbs={[
            { label: t('Studio', 'ستوديو'), node: <Flat p={item} /> },
            { label: t('On model', 'على الموديل'), node: <Photo frame={item.frame} sizes="120px" /> },
          ]}
        />
        <section>
          <p className="breadcrumb">
            <Link to={item.drop01 ? '/shop/drop-01' : '/shop/' + item.category}>
              {item.drop01 ? 'DROP 01' : item.line === 'Women' ? t('Women', 'حريمي') : t('Men', 'رجالي')}
            </Link>
            {' / '}
            <span>{productColor(item, lang)}</span>
          </p>

          <h1>{productName(item, lang)}</h1>

          <div className="row product-price-row">
            <span className="tabular product-price">{money(item.price, lang)}</span>
            {soldOut ? (
              <span className="stock-note sold-out">{t('Sold out', 'نفدت الكمية')}</span>
            ) : lowStock ? (
              <span className="pdp-selling-fast">
                <img src="/mark.svg" alt="" width="14" height="13" className="pdp-fast-mark" />
                <strong>{t('SELLING FAST', 'بيخلص بسرعة')}</strong>
                <span>
                  {size
                    ? t('Only ' + item.stock + ' left in ' + size, 'متبقي ' + item.stock + ' فقط في ' + size)
                    : t('Only ' + item.stock + ' left', 'متبقي ' + item.stock + ' فقط')}
                </span>
              </span>
            ) : (
              <span className="muted">{t('In stock · Ready to ship', 'متوفر · جاهز للشحن')}</span>
            )}
          </div>

          <p className="pdp-free-ship">
            {qualifiesDirectFree || remainingWithItem === 0
              ? t(
                  'Qualifies for free nationwide Bosta / Mylerz shipping.',
                  'هذا الطلب مؤهل للشحن المجاني لكل محافظات مصر.',
                )
              : t(
                  'Add ' + money(remainingWithItem, lang) + ' more after this piece for free nationwide shipping.',
                  'أضف ' + money(remainingWithItem, lang) + ' إضافية بعد هذه القطعة للشحن المجاني.',
                )}
          </p>

          <p>{productDesc(item, lang)}</p>

          {altColors.length > 0 && (
            <div className="swatches" aria-label={t('Other colors', 'ألوان أخرى')}>
              <span className="muted">
                {t('Color:', 'اللون:')} {productColor(item, lang)}
              </span>
              <div className="swatch-row">
                <Link
                  to={'/product/' + item.id}
                  className="swatch active"
                  style={{ background: item.swatchHex }}
                  aria-current="page"
                  aria-label={productName(item, lang) + ' — ' + productColor(item, lang)}
                  title={productColor(item, lang)}
                />
                {altColors.map((alt) => (
                  <Link
                    key={alt.id}
                    to={'/product/' + alt.id}
                    className="swatch"
                    style={{ background: alt.swatchHex }}
                    aria-label={productName(alt, lang) + ' — ' + productColor(alt, lang)}
                    title={productName(alt, lang) + ' · ' + productColor(alt, lang)}
                  />
                ))}
              </div>
            </div>
          )}

          {item.sizes.length > 1 && (
            <>
              <div className="row size-header">
                <span>{t('Select size', 'اختر المقاس')}</span>
                <div className="size-actions">
                  <button
                    type="button"
                    className="underline"
                    onClick={() => setFinderOpen((v) => !v)}
                  >
                    {t('Size finder', 'مساعد المقاس')}
                  </button>
                  <button type="button" className="underline" onClick={() => open('sizes')}>
                    {t('Size guide (cm)', 'جدول المقاسات')}
                  </button>
                </div>
              </div>

              {finderOpen && (
                <SizeFinder
                  availableSizes={item.sizes}
                  onSelectSize={(s) => {
                    setSize(s)
                    setError(false)
                  }}
                />
              )}

              <div className="sizes" role="group" aria-label={t('Size', 'المقاس')}>
                {item.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={soldOut}
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s)
                      setError(false)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          {error && (
            <p className="error" role="alert">
              {t('Please select a size.', 'من فضلك اختر المقاس الأول.')}
            </p>
          )}

          <button ref={atcRef} type="button" className="solid" disabled={soldOut} onClick={submit}>
            {soldOut ? t('Sold out', 'نفدت الكمية') : t('Add to bag', 'أضف للشنطة')}
          </button>

          <div className="pdp-trust-grid" aria-label={t('Delivery & guarantees', 'التوصيل والضمان')}>
            <div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 10h14l-1.5 9h-11L5 10Z" />
                <path d="M9 10V7a3 3 0 0 1 6 0v3" />
              </svg>
              <span>{t('Cash on Delivery · Inspect', 'معاينة قبل الدفع')}</span>
            </div>
            <div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
                <circle cx="7.5" cy="17.5" r="1.5" />
                <circle cx="17.5" cy="17.5" r="1.5" />
              </svg>
              <span>{t('1–4 Days · Bosta / Mylerz', '1–4 أيام · بوسطة ومايلرز')}</span>
            </div>
            <div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M4 12a8 8 0 0 1 13.7-5.6L20 9" />
                <path d="M20 4v5h-5" />
                <path d="M20 12a8 8 0 0 1-13.7 5.6L4 15" />
                <path d="M4 20v-5h5" />
              </svg>
              <span>{t('14-Day Easy Exchange', 'استبدال خلال 14 يوم')}</span>
            </div>
          </div>

          <div className="pdp-payments" aria-label={t('Accepted payments', 'طرق الدفع المتاحة')}>
            <span>Visa</span>
            <span>Mastercard</span>
            <span>Meeza</span>
            <span>InstaPay</span>
            <span>Vodafone Cash</span>
          </div>

          {fitScore && (
            <div className="fit-scale" aria-label={t('Fit scale', 'مقياس المقاس والقَصّة')}>
              <span className="fit-scale-title">{t('Fit', 'القَصّة')}</span>
              <div className="fit-scale-bar" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n === fitScore ? 'active' : undefined} />
                ))}
              </div>
              <div className="fit-scale-labels">
                <span>{t('Small', 'ضيّق')}</span>
                <span>{t('True to size', 'مظبوط')}</span>
                <span>{t('Boxy / Large', 'واسع')}</span>
              </div>
            </div>
          )}

          <details open>
            <summary>
              {t('Materials & fit', 'الخامة والقَصّة')}
              <Icon name="plus" />
            </summary>
            <p>{productDetail(item, lang)}</p>
          </details>

          <button type="button" className="service" onClick={() => open('shipping')}>
            {t('Shipping, COD & returns', 'الشحن، المعاينة والاستبدال')}
            <Icon name="plus" />
          </button>
        </section>
      </div>

      <Heading title={t('Complete the look', 'أكمل اللوك')} to="/shop/drop-01">
        {t('Shop Drop 01', 'تسوّق دروب 01')}
      </Heading>
      <Grid items={selectPieces(uniqueLook)} onQuickView={openQuickView} onQuickAdd={add} />

      {showStickyAtc && (
        <div className="sticky-atc" role="region" aria-label={t('Quick add', 'إضافة سريعة')}>
          <div className="sticky-atc-meta">
            <strong>{productName(item, lang)}</strong>
            <span className="tabular">{money(item.price, lang)}</span>
          </div>
          <button
            type="button"
            className="solid"
            disabled={soldOut}
            onClick={() => {
              if (!size && item.sizes.length > 1) {
                atcRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                setError(true)
                return
              }
              submit()
            }}
          >
            {soldOut
              ? t('Sold out', 'نفدت')
              : size
                ? t('Add · ' + size, 'أضف · ' + size)
                : t('Select size', 'اختر المقاس')}
          </button>
        </div>
      )}
    </>
  )
}

export function Checkout() {
  const {
    lines,
    total,
    clear,
    promoCode,
    setPromoCode,
    governorate,
    setGovernorate,
    area,
    setArea,
  } = useStore()
  const { lang, t } = useI18n()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod')
  const [walletPhone, setWalletPhone] = useState('')
  const [promoInput, setPromoInput] = useState(promoCode)
  const [promoFeedback, setPromoFeedback] = useState('')
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [receipt, setReceipt] = useState<{
    ref: string
    name: string
    phone: string
    govLabel: string
    area: string
    address: string
    eta: string
    paymentLabel: string
    totals: ReturnType<typeof calculateOrderTotals>
  } | null>(null)

  const totals = calculateOrderTotals(total, promoCode, governorate)

  function handleApplyPromo() {
    const res = applyPromoCode(promoInput, total)
    if (res.valid) {
      setPromoCode(res.code)
      setPromoInput(res.code)
      setPromoFeedback(
        t('Applied ' + res.code + ' (−10%)', 'تم تطبيق كود ' + res.code + ' (خصم 10%)'),
      )
    } else if (res.reason === 'empty') {
      setPromoCode('')
      setPromoFeedback('')
    } else {
      setPromoFeedback(
        t('Invalid code. Try NERVE10 or DROP10.', 'الكود غير صحيح. جرّب NERVE10 أو DROP10.'),
      )
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const nextErrors = validateCheckoutForm(
      {
        fullName,
        phone,
        governorate,
        area,
        address,
        paymentMethod,
        walletPhone,
      },
      lang,
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const methodObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod) ?? PAYMENT_METHODS[0]
    setReceipt({
      ref: generateOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      govLabel: lang === 'ar' ? totals.governorate.nameAr : totals.governorate.name,
      area: area.trim(),
      address: address.trim(),
      eta: lang === 'ar' ? totals.etaAr : totals.eta,
      paymentLabel: lang === 'ar' ? methodObj.labelAr : methodObj.label,
      totals,
    })
    clear()
  }

  if (receipt) {
    return (
      <div className="checkout order-receipt">
        <article>
          <p className="receipt-kicker">
            {t('Order preview · ', 'معاينة طلب · ')}#{receipt.ref}
          </p>
          <h1>{t('Order saved', 'تم حفظ الطلب')}</h1>
          <p>
            {t(
              'Thank you, ' + receipt.name + '. This is a local storefront preview before Shopify & Paymob are connected—no live charge or courier dispatch occurred.',
              'شكراً يا ' + receipt.name + '. دي معاينة محلية قبل ربط Shopify وبوابة الدفع — مفيش خصم أو شحن فعلي تم.',
            )}
          </p>
          <dl className="receipt-list">
            <div>
              <dt>{t('Deliver to', 'التوصيل إلى')}</dt>
              <dd>
                {receipt.govLabel} — {receipt.area}, {receipt.address}
              </dd>
            </div>
            <div>
              <dt>{t('Mobile', 'الموبايل')}</dt>
              <dd className="tabular">{receipt.phone}</dd>
            </div>
            <div>
              <dt>{t('Courier & ETA', 'شركة الشحن والمدة')}</dt>
              <dd>
                {t('Bosta / Mylerz · ', 'بوسطة / مايلرز · ')}
                {receipt.eta}
              </dd>
            </div>
            <div>
              <dt>{t('Payment', 'طريقة الدفع')}</dt>
              <dd>{receipt.paymentLabel}</dd>
            </div>
            {receipt.totals.discount > 0 && (
              <div>
                <dt>
                  {t('Discount', 'الخصم')} ({receipt.totals.promoCode})
                </dt>
                <dd className="tabular">−{money(receipt.totals.discount, lang)}</dd>
              </div>
            )}
            <div>
              <dt>{t('Shipping', 'الشحن')}</dt>
              <dd className="tabular">
                {receipt.totals.isFreeShipping
                  ? t('Free', 'مجاني')
                  : money(receipt.totals.shippingFee, lang)}
              </dd>
            </div>
            <div className="receipt-total">
              <dt>{t('Total', 'الإجمالي')}</dt>
              <dd className="tabular">{money(receipt.totals.total, lang)}</dd>
            </div>
          </dl>
          <Link className="underline" to="/shop">
            {t('Continue shopping', 'كمّل تسوّق')}
          </Link>
        </article>
      </div>
    )
  }

  if (!lines.length) {
    return (
      <div className="empty">
        <h1>{t('Your bag is empty', 'شنطتك فاضية')}</h1>
        <div className="bag-empty-links">
          <Link className="underline" to="/shop/drop-01">
            {t('Shop Drop 01', 'تسوّق دروب 01')}
          </Link>
          <Link className="underline" to="/wardrobe">
            {t('Open Fit Room', 'افتح غرفة التنسيق')}
          </Link>
          <Link className="underline" to="/shop">
            {t('Shop all pieces', 'كل المنتجات')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout">
      <h1>{t('Checkout', 'إتمام الطلب')}</h1>
      <div>
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h2>{t('Delivery details (Egypt)', 'بيانات التوصيل (مصر فقط)')}</h2>

          <div className="field-row">
            <div className="field">
              <label htmlFor="co-name">{t('Full name', 'الاسم بالكامل')}</label>
              <input
                id="co-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                placeholder={t('e.g. Omar Hassan', 'مثال: عمر حسن')}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>
            <div className="field">
              <label htmlFor="co-phone">{t('Egyptian mobile', 'رقم الموبايل المصري')}</label>
              <input
                id="co-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                placeholder="010 1234 5678"
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="co-gov">{t('Governorate (27)', 'المحافظة (27)')}</label>
              <select
                id="co-gov"
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
              >
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g.code} value={g.code}>
                    {lang === 'ar' ? g.nameAr : g.name}
                  </option>
                ))}
              </select>
              {errors.governorate && <span className="field-error">{errors.governorate}</span>}
            </div>
            <div className="field">
              <label htmlFor="co-area">{t('District / area', 'المنطقة / الحي')}</label>
              <input
                id="co-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                aria-invalid={Boolean(errors.area)}
                placeholder={t('e.g. Zamalek, Maadi, Smouha', 'مثال: الزمالك، المعادي، سموحة')}
              />
              {errors.area && <span className="field-error">{errors.area}</span>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="co-address">{t('Street, building & apartment', 'الشارع ورقم العمارة والشقة')}</label>
            <input
              id="co-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-invalid={Boolean(errors.address)}
              placeholder={t('26 July St, Bldg 14, Apt 6', 'شارع 26 يوليو، عمارة 14، شقة 6')}
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          <fieldset className="payment-list">
            <legend>{t('Payment method', 'طريقة الدفع')}</legend>
            {PAYMENT_METHODS.map((m) => (
              <label key={m.id} className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === m.id}
                  onChange={() => setPaymentMethod(m.id)}
                />
                <div>
                  <strong>{lang === 'ar' ? m.labelAr : m.label}</strong>
                  <span>{lang === 'ar' ? m.noteAr : m.note}</span>
                </div>
              </label>
            ))}
          </fieldset>

          {paymentMethod === 'vodafone_cash' && (
            <div className="field">
              <label htmlFor="co-wallet">{t('Vodafone Cash wallet number', 'رقم محفظة فودافون كاش')}</label>
              <input
                id="co-wallet"
                type="tel"
                value={walletPhone}
                onChange={(e) => setWalletPhone(e.target.value)}
                aria-invalid={Boolean(errors.walletPhone)}
                placeholder="010 1234 5678"
              />
              {errors.walletPhone && <span className="field-error">{errors.walletPhone}</span>}
            </div>
          )}

          <p className="checkout-disclaimer muted">
            {t(
              'Flat EGP ' + FLAT_SHIPPING_FEE + ' nationwide via Bosta / Mylerz (free above EGP ' + FREE_SHIPPING_THRESHOLD.toLocaleString('en-US') + '). Preview only — no real payment is processed yet.',
              'شحن موحّد ' + FLAT_SHIPPING_FEE + ' ج.م لكل مصر عبر بوسطة / مايلرز (مجاني فوق ' + FREE_SHIPPING_THRESHOLD.toLocaleString('en-US') + ' ج.م). معاينة فقط لحين ربط بوابة الدفع.',
            )}
          </p>

          <button type="submit" className="solid">
            {t('Place order preview · ', 'تأكيد معاينة الطلب · ')}
            {money(totals.total, lang)}
          </button>
        </form>

        <aside className="order-summary">
          <h2>{t('Order summary', 'ملخص الطلب')}</h2>
          <div className="bag-lines">
            {lines.map((line) => (
              <div key={line.product.id + line.size} className="line">
                <Flat p={line.product} />
                <div>
                  <strong>{productName(line.product, lang)}</strong>
                  <p>
                    {productColor(line.product, lang)} · {line.size} × {line.qty}
                  </p>
                </div>
                <span className="tabular">{money(line.product.price * line.qty, lang)}</span>
              </div>
            ))}
          </div>

          <form
            className="promo-inline"
            onSubmit={(e) => {
              e.preventDefault()
              handleApplyPromo()
            }}
          >
            <input
              aria-label={t('Promo code', 'كود الخصم')}
              placeholder={t('Promo code (NERVE10 / DROP10)', 'كود الخصم (NERVE10 / DROP10)')}
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
            />
            <button type="submit">{t('Apply', 'تطبيق')}</button>
          </form>
          {promoFeedback && <p className="promo-msg">{promoFeedback}</p>}

          <dl className="summary-totals">
            <div>
              <dt>{t('Subtotal', 'المجموع الفرعي')}</dt>
              <dd className="tabular">{money(totals.subtotal, lang)}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="discount-row">
                <dt>
                  {t('Promo', 'خصم')} ({totals.promoCode})
                </dt>
                <dd className="tabular">−{money(totals.discount, lang)}</dd>
              </div>
            )}
            <div>
              <dt>
                {t('Shipping', 'الشحن')} ({lang === 'ar' ? totals.governorate.nameAr : totals.governorate.name})
              </dt>
              <dd className="tabular">
                {totals.isFreeShipping ? t('Free', 'مجاني') : money(totals.shippingFee, lang)}
              </dd>
            </div>
            <div>
              <dt>{t('Estimated delivery', 'مدة التوصيل المتوقعة')}</dt>
              <dd>{lang === 'ar' ? totals.etaAr : totals.eta}</dd>
            </div>
            <div className="summary-grand">
              <dt>{t('Total', 'الإجمالي')}</dt>
              <dd className="tabular">{money(totals.total, lang)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
