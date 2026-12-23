import {
  StrictMode,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion } from 'framer-motion'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { About } from './about'
import {
  categories,
  money,
  pieces,
  productColor,
  productName,
  searchPieces,
  type Product,
} from './collection'
import { CommunityModal } from './components/CommunityModal'
import { FitBuilder } from './components/FitBuilder'
import { ScrollProgressBar, ToastBanner, type ToastState } from './components/MotionFX'
import { QuickViewModal } from './components/QuickViewModal'
import { Home, Lookbook } from './editorial'
import { useDrawerMotion, useStorefrontMotion } from './motion'
import { Checkout, ProductPage, Shop } from './store'
import {
  EGYPT_GOVERNORATES,
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  applyPromoCode,
  calculateOrderTotals,
} from './utils/egypt'
import { LanguageProvider, useI18n } from './utils/i18n'
import './styles.css'
import './editorial.css'
import { Flat, Icon, Wordmark } from './ui'

type Line = { product: Product; size: string; qty: number }
type DrawerName = 'menu' | 'shop' | 'search' | 'bag' | 'shipping' | 'sizes' | null

type StoreCtx = {
  open: (d: DrawerName) => void
  add: (p: Product, size: string) => void
  addMany: (items: { product: Product; size: string }[], label?: string) => void
  clear: () => void
  lines: Line[]
  total: number
  promoCode: string
  setPromoCode: (code: string) => void
  governorate: string
  setGovernorate: (code: string) => void
  area: string
  setArea: (area: string) => void
  openQuickView: (p: Product) => void
  openCommunity: () => void
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void
}

const Store = createContext<StoreCtx>({
  open: () => {},
  add: () => {},
  addMany: () => {},
  clear: () => {},
  lines: [],
  total: 0,
  promoCode: '',
  setPromoCode: () => {},
  governorate: 'CAI',
  setGovernorate: () => {},
  area: '',
  setArea: () => {},
  openQuickView: () => {},
  openCommunity: () => {},
  showToast: () => {},
})
export const useStore = () => useContext(Store)

const BAG_KEY = 'nerve.bag.v1'
const PROMO_KEY = 'nerve.promo.v1'
const GOV_KEY = 'nerve.gov.v1'
const AREA_KEY = 'nerve.area.v1'

function loadBag(): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BAG_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.flatMap((entry) => {
      const p = pieces.find((item) => item.id === entry?.id)
      const qty = Number(entry?.qty)
      if (!p || !p.sizes.includes(entry?.size) || !Number.isInteger(qty) || qty < 1) return []
      return [{ product: p, size: entry.size, qty }]
    })
  } catch {
    return []
  }
}

function loadStr(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function Drawer({
  title,
  close,
  placement = 'right',
  children,
}: {
  title: string
  close: () => void
  placement?: 'right' | 'top'
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useI18n()
  useDrawerMotion(ref, placement)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className={placement === 'top' ? 'drawer-top' : undefined}
      aria-labelledby="drawer-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="drawer">
        <div className="drawer-title row">
          <h2 id="drawer-title">{title}</h2>
          <button type="button" aria-label={t('Close', 'إغلاق')} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

const searchSuggestions = [
  { en: 'Hoodie', ar: 'هودي', q: 'hoodie' },
  { en: 'Cargo', ar: 'كارجو', q: 'cargo' },
  { en: 'Black', ar: 'أسود', q: 'black' },
  { en: 'Knitwear', ar: 'تريكو', q: 'knitwear' },
  { en: 'Tee', ar: 'تيشيرت', q: 'tee' },
  { en: 'Bag', ar: 'شنطة', q: 'bag' },
]

function Search({ close }: { close: () => void }) {
  const { lang, t } = useI18n()
  const [query, setQuery] = useState('')
  const results = searchPieces(query)
  return (
    <>
      <input
        type="search"
        autoFocus
        aria-label={t('Search styles, colors, or categories', 'ابحث عن قطعة أو لون أو قسم')}
        placeholder={t('Search hoodie, cargo, black…', 'ابحث عن هودي، كارجو، أسود…')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="search-chips" aria-label={t('Quick searches', 'بحث سريع')}>
        {searchSuggestions.map((s) => (
          <button
            key={s.q}
            type="button"
            onClick={() => setQuery(lang === 'ar' ? s.ar : s.en)}
          >
            {lang === 'ar' ? s.ar : s.en}
          </button>
        ))}
      </div>
      <p className="muted" role="status">
        {query
          ? t(results.length + ' results', results.length + ' نتيجة')
          : t('Popular Drop 01 pieces', 'أشهر قطع دروب 01')}
      </p>
      {(query ? results : results.slice(0, 6)).map((p) => (
        <Link key={p.id} to={'/product/' + p.id} className="line result" onClick={close}>
          <Flat p={p} />
          <div>
            <strong>{productName(p, lang)}</strong>
            <p>{productColor(p, lang)}</p>
          </div>
          <span className="tabular">{money(p.price, lang)}</span>
        </Link>
      ))}
    </>
  )
}

function Bag({
  lines,
  change,
  add,
  close,
  promoCode,
  setPromoCode,
  governorate,
  setGovernorate,
  area,
  setArea,
}: {
  lines: Line[]
  change: (i: number, n: number) => void
  add: (p: Product, size: string) => void
  close: () => void
  promoCode: string
  setPromoCode: (code: string) => void
  governorate: string
  setGovernorate: (code: string) => void
  area: string
  setArea: (area: string) => void
}) {
  const { lang, t } = useI18n()
  const [promoInput, setPromoInput] = useState(promoCode)
  const [promoMsg, setPromoMsg] = useState('')

  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const totals = calculateOrderTotals(subtotal, promoCode, governorate)
  const freeProgress = Math.min(100, Math.round((totals.discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100))

  const inBag = new Set(lines.map((l) => l.product.id))
  const upsells = pieces.filter((p) => p.stock > 0 && !inBag.has(p.id) && p.drop01).slice(0, 2)
  const fallbackUpsells =
    upsells.length < 2
      ? [...upsells, ...pieces.filter((p) => p.stock > 0 && !inBag.has(p.id) && !p.drop01)].slice(0, 2)
      : upsells

  function applyPromo(codeOverride?: string) {
    const res = applyPromoCode(codeOverride ?? promoInput, subtotal)
    if (res.valid) {
      setPromoCode(res.code)
      setPromoInput(res.code)
      setPromoMsg(t('Applied ' + res.code + ' (−10%)', 'تم تطبيق ' + res.code + ' (خصم 10%)'))
    } else if (res.reason === 'empty') {
      setPromoCode('')
      setPromoMsg('')
    } else {
      setPromoMsg(t('Try NERVE10 or DROP10.', 'جرّب NERVE10 أو DROP10.'))
    }
  }

  if (!lines.length) {
    return (
      <div className="bag-empty">
        <p>{t('Your bag is empty.', 'شنطتك فاضية حالياً.')}</p>
        <div className="bag-empty-links">
          <Link className="underline" to="/shop/drop-01" onClick={close}>
            {t('Shop Drop 01', 'تسوّق دروب 01')}
          </Link>
          <Link className="underline" to="/wardrobe" onClick={close}>
            {t('Build an outfit in Fit Room', 'نسّق طقمك في غرفة التنسيق')}
          </Link>
          <Link className="underline" to="/shop" onClick={close}>
            {t('Browse all 24 pieces', 'تصفح كل القطع (24)')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="shipping-note" aria-live="polite">
        {totals.isFreeShipping
          ? t(
              'Free Bosta / Mylerz shipping unlocked nationwide.',
              'مبروك! حصلت على شحن مجاني لكل محافظات مصر.',
            )
          : t(
              'Add ' + money(totals.remainingForFree, lang) + ' more for free nationwide shipping.',
              'أضف ' + money(totals.remainingForFree, lang) + ' للحصول على شحن مجاني.',
            )}
        <div className="shipping-bar" aria-hidden="true">
          <div style={{ width: freeProgress + '%' }} />
        </div>
      </div>

      <div className="bag-lines">
        {lines.map((line, i) => (
          <div key={line.product.id + line.size} className="line">
            <Flat p={line.product} />
            <div>
              <strong>{productName(line.product, lang)}</strong>
              <p>
                {productColor(line.product, lang)} · {line.size}
              </p>
              <div className="stepper">
                <button
                  type="button"
                  aria-label={t('Decrease quantity', 'تقليل الكمية')}
                  onClick={() => change(i, line.qty - 1)}
                >
                  <Icon name="minus" />
                </button>
                <span className="tabular">{line.qty}</span>
                <button
                  type="button"
                  aria-label={t('Increase quantity', 'زيادة الكمية')}
                  onClick={() => change(i, line.qty + 1)}
                >
                  <Icon name="plus" />
                </button>
              </div>
            </div>
            <div>
              <span className="tabular">{money(line.product.price * line.qty, lang)}</span>
              <button type="button" className="underline" onClick={() => change(i, 0)}>
                {t('Remove', 'حذف')}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bag-extras">
        <div className="bag-gov-grid">
          <select
            aria-label={t('Governorate', 'المحافظة')}
            value={governorate}
            onChange={(e) => setGovernorate(e.target.value)}
          >
            {EGYPT_GOVERNORATES.map((g) => (
              <option key={g.code} value={g.code}>
                {lang === 'ar' ? g.nameAr : g.name}
              </option>
            ))}
          </select>
          <input
            aria-label={t('Area or district', 'المنطقة أو الحي')}
            placeholder={t('Area (e.g. Maadi)', 'المنطقة (مثال: المعادي)')}
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </div>

        <form
          className="promo-inline"
          onSubmit={(e) => {
            e.preventDefault()
            applyPromo()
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
        {!totals.promoCode && !promoMsg && (
          <div className="promo-hint">
            <span className="muted">{t('First Drop 01 order:', 'أول طلب من دروب 01:')}</span>
            <button type="button" className="underline" onClick={() => applyPromo('DROP10')}>
              {t('Apply DROP10 (−10%)', 'فعّل DROP10 (−10%)')}
            </button>
          </div>
        )}
        {(promoMsg || totals.promoCode) && (
          <div className="row promo-status">
            <span className="promo-msg">
              {promoMsg || t(totals.promoCode + ' applied (−10%)', 'كود ' + totals.promoCode + ' مفعّل (−10%)')}
            </span>
            {totals.promoCode && (
              <button
                type="button"
                className="underline"
                onClick={() => {
                  setPromoCode('')
                  setPromoInput('')
                  setPromoMsg('')
                }}
              >
                {t('Remove', 'إزالة')}
              </button>
            )}
          </div>
        )}
      </div>

      {fallbackUpsells.length > 0 && (
        <div className="bag-upsells">
          <p className="muted upsell-label">{t('Add with your order', 'أضف لطلبك')}</p>
          {fallbackUpsells.map((up) => (
            <div key={up.id} className="upsell-row">
              <Flat p={up} lazy />
              <div>
                <strong>{productName(up, lang)}</strong>
                <span className="tabular muted">{money(up.price, lang)}</span>
              </div>
              <button
                type="button"
                className="upsell-add"
                onClick={() => add(up, up.sizes.includes('M') ? 'M' : up.sizes[0])}
              >
                {t('+ Add', '+ أضف')}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="subtotal">
        <div className="bag-breakdown">
          <div className="row">
            <span className="muted">{t('Subtotal', 'المجموع')}</span>
            <span className="tabular">{money(totals.subtotal, lang)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="row discount-row">
              <span>{t('Discount', 'الخصم')} ({totals.promoCode})</span>
              <span className="tabular">−{money(totals.discount, lang)}</span>
            </div>
          )}
          <div className="row">
            <span className="muted">
              {t('Shipping · ', 'الشحن · ')}
              {lang === 'ar' ? totals.etaAr : totals.eta}
            </span>
            <span className="tabular">
              {totals.isFreeShipping ? t('Free', 'مجاني') : money(totals.shippingFee, lang)}
            </span>
          </div>
          <div className="row bag-grand">
            <strong>{t('Total', 'الإجمالي')}</strong>
            <strong className="tabular">{money(totals.total, lang)}</strong>
          </div>
        </div>
        <Link className="solid row" to="/checkout" onClick={close}>
          <span>{t('Proceed to checkout', 'إتمام الطلب')}</span>
          <Icon name="right" />
        </Link>
      </div>
    </>
  )
}

function Information({ kind }: { kind: 'shipping' | 'sizes' }) {
  const { t } = useI18n()
  if (kind === 'shipping') {
    return (
      <div className="information">
        <p>
          {t(
            'NERVE ships across all 27 Egyptian governorates with Bosta and Mylerz in 1–4 business days.',
            'نيرف بتوصل لجميع محافظات مصر الـ 27 عن طريق بوسطة ومايلرز خلال 1–4 أيام عمل.',
          )}
        </p>
        <p>
          {t(
            'Shipping is a flat EGP ' + FLAT_SHIPPING_FEE + ' nationwide, and free on orders over EGP ' + FREE_SHIPPING_THRESHOLD.toLocaleString('en-US') + ' after discount.',
            'مصاريف الشحن موحّدة ' + FLAT_SHIPPING_FEE + ' ج.م لكل المحافظات، ومجانية للطلبات فوق ' + FREE_SHIPPING_THRESHOLD.toLocaleString('en-US') + ' ج.م بعد الخصم.',
          )}
        </p>
        <p>
          {t(
            'Cash on Delivery includes open-and-inspect before paying the courier. Visa / Mastercard / Meeza, InstaPay, and Vodafone Cash are supported.',
            'الدفع عند الاستلام يشمل فتح الشحنة ومعاينتها قبل الدفع. متاح أيضاً فيزا / ماستركارد / ميزة، إنستاباي، وفودافون كاش.',
          )}
        </p>
        <p>
          {t(
            'Unworn pieces with tags can be exchanged or returned within 14 days of delivery anywhere in Egypt.',
            'الاستبدال والاسترجاع متاح خلال 14 يوماً من الاستلام للقطع غير المستخدمة بالتاج في جميع المحافظات.',
          )}
        </p>
      </div>
    )
  }

  return (
    <div className="information">
      <table>
        <thead>
          <tr>
            <th>{t('Size', 'المقاس')}</th>
            <th>{t('Chest (cm)', 'الصدر (سم)')}</th>
            <th>{t('Waist (cm)', 'الخصر (سم)')}</th>
            <th>{t('Length (cm)', 'الطول (سم)')}</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['XS', '104', '74', '65'],
            ['S', '110', '78', '67'],
            ['M', '116', '84', '70'],
            ['L', '122', '90', '72'],
            ['XL', '128', '96', '75'],
          ].map(([sz, ch, wa, len]) => (
            <tr key={sz}>
              <td>{sz}</td>
              <td>{ch}</td>
              <td>{wa}</td>
              <td>{len}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        {t(
          'Relaxed Cairo streetwear cut. If you are between sizes, size down for a cleaner line or use the Size Finder on any product page.',
          'قَصّة ستريت وير مريحة. لو مقاسك بين مقاسين، اختار الأصغر للبس مظبوط أو استخدم مساعد المقاس في صفحة كل منتج.',
        )}
      </p>
    </div>
  )
}

function Layout() {
  const { pathname } = useLocation()
  const { lang, toggleLang, t } = useI18n()

  const [lines, setLines] = useState<Line[]>(loadBag)
  const [promoCode, setPromoCode] = useState(() => loadStr(PROMO_KEY, ''))
  const [governorate, setGovernorate] = useState(() => loadStr(GOV_KEY, 'CAI'))
  const [area, setArea] = useState(() => loadStr(AREA_KEY, ''))
  const [drawer, setDrawer] = useState<DrawerName>(null)
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [communityOpen, setCommunityOpen] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)
  const [bagPulse, setBagPulse] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function showToast(message: string, actionLabel?: string, onAction?: () => void) {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, actionLabel, onAction })
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }

  useStorefrontMotion(pathname)

  useEffect(() => {
    try {
      localStorage.setItem(
        BAG_KEY,
        JSON.stringify(lines.map((l) => ({ id: l.product.id, size: l.size, qty: l.qty }))),
      )
    } catch {}
  }, [lines])

  useEffect(() => {
    try {
      localStorage.setItem(PROMO_KEY, promoCode)
    } catch {}
  }, [promoCode])

  useEffect(() => {
    try {
      localStorage.setItem(GOV_KEY, governorate)
    } catch {}
  }, [governorate])

  useEffect(() => {
    try {
      localStorage.setItem(AREA_KEY, area)
    } catch {}
  }, [area])

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  function add(p: Product, size: string) {
    setLines((curr) => {
      const i = curr.findIndex((l) => l.product.id === p.id && l.size === size)
      if (i > -1) {
        return curr.map((l, idx) => (idx === i ? { ...l, qty: l.qty + 1 } : l))
      }
      return [...curr, { product: p, size, qty: 1 }]
    })
    setBagPulse((n) => n + 1)
    showToast(
      t('Added ' + productName(p, lang) + ' (' + size + ')', 'تمت إضافة ' + productName(p, lang) + ' (' + size + ')'),
      t('View bag', 'عرض الشنطة'),
      () => setDrawer('bag'),
    )
    setDrawer('bag')
  }

  function addMany(items: { product: Product; size: string }[], label?: string) {
    if (!items.length) return
    setLines((curr) => {
      const next = [...curr]
      for (const { product: p, size } of items) {
        const i = next.findIndex((l) => l.product.id === p.id && l.size === size)
        if (i > -1) next[i] = { ...next[i], qty: next[i].qty + 1 }
        else next.push({ product: p, size, qty: 1 })
      }
      return next
    })
    setBagPulse((n) => n + 1)
    showToast(
      label || t('Added ' + items.length + ' pieces to bag', 'تم إضافة ' + items.length + ' قطع للشنطة'),
      t('View bag', 'عرض الشنطة'),
      () => setDrawer('bag'),
    )
    setDrawer('bag')
  }

  function change(i: number, n: number) {
    setLines((curr) =>
      n < 1 ? curr.filter((_, idx) => idx !== i) : curr.map((l, idx) => (idx === i ? { ...l, qty: n } : l)),
    )
  }

  const count = lines.reduce((sum, l) => sum + l.qty, 0)
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const close = () => setDrawer(null)

  const announcements = [
    t('PAY BY CARD OR INSTAPAY — FREE SHIPPING', 'ادفع كارت أو إنستاباي — شحن مجاني'),
    t('FREE SHIPPING OVER EGP 3,500', 'شحن مجاني فوق 3,500 ج.م'),
    t('OPEN & INSPECT BEFORE PAYING (COD)', 'افتح وعاين الشحنة قبل الدفع'),
    t('27 GOVERNORATES · BOSTA / MYLERZ (1–4 DAYS)', '27 محافظة · بوسطة / مايلرز (1–4 أيام)'),
  ]
  const isHome = pathname === '/'

  return (
    <Store.Provider
      value={{
        open: setDrawer,
        add,
        addMany,
        clear: () => setLines([]),
        lines,
        total,
        promoCode,
        setPromoCode,
        governorate,
        setGovernorate,
        area,
        setArea,
        openQuickView: (p) => setQuickViewProduct(p),
        openCommunity: () => setCommunityOpen(true),
        showToast,
      }}
    >
      <a className="skip" href="#main">
        {t('Skip to content', 'انتقل للمحتوى')}
      </a>

      <div className="announcement wide" role="region" aria-label={t('Store announcements', 'إعلانات المتجر')}>
        <div className="announcement-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="announcement-group" aria-hidden={dup === 1}>
              {announcements.map((msg, i) => (
                <span key={dup + '-' + i}>{msg}</span>
              ))}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="announcement-cta"
          onClick={() => setCommunityOpen(true)}
        >
          {t('Get 10% Code', 'كود خصم 10%')}
        </button>
      </div>

      <header
        className={
          'site-header' +
          (isHome ? ' over-hero' : '') +
          (scrolled ? ' is-scrolled' : '')
        }
      >
        <div className="header-left">
          <button
            type="button"
            className="mobile"
            aria-label={t('Open menu', 'فتح القائمة')}
            onClick={() => setDrawer('menu')}
          >
            <Icon name="menu" />
          </button>
          <nav aria-label={t('Primary', 'القائمة الرئيسية')}>
            <button type="button" onClick={() => setDrawer('shop')}>
              {t('Shop', 'تسوّق')}
              <Icon name="down" />
            </button>
            <Link to="/wardrobe">{t('Fit Room', 'الدولاب')}</Link>
            <Link to="/lookbook">{t('Lookbook', 'اللوك بوك')}</Link>
            <Link to="/about">{t('About', 'عن نيرف')}</Link>
          </nav>
        </div>

        <Link to="/" className="header-center" aria-label={t('NERVE home', 'الرئيسية — نيرف')}>
          <img className="mark" src="/mark.svg" alt="NERVE" width="44" height="40" />
        </Link>

        <div className="header-right">
          <button
            type="button"
            className="lang-toggle"
            aria-label={t('Switch to Arabic', 'التبديل للإنجليزية')}
            onClick={toggleLang}
          >
            {lang === 'en' ? 'AR' : 'EN'}
          </button>
          <button
            type="button"
            className="search"
            aria-label={t('Search', 'بحث')}
            onClick={() => setDrawer('search')}
          >
            <Icon name="search" />
            <span>{t('Search', 'بحث')}</span>
          </button>
          <motion.button
            key={bagPulse}
            type="button"
            className="bag"
            initial={bagPulse > 0 ? { scale: 1.18 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            onClick={() => setDrawer('bag')}
          >
            {t('Bag', 'الشنطة')} ({count})
          </motion.button>
        </div>
        <ScrollProgressBar />
      </header>

      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/wardrobe" element={<FitBuilder />} />
          <Route path="/lookbook" element={<Lookbook />} />
          <Route path="/about" element={<About />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer>
        <div className="foot-top">
          <Link to="/" aria-label="NERVE">
            <img src="/mark.svg" width="60" height="54" alt="NERVE" />
          </Link>
          <div>
            <Link to="/shop/drop-01">{t('Drop 01', 'دروب 01')}</Link>
            <Link to="/shop/hoodies">{t('Hoodies & Zips', 'هوديز وسوستة')}</Link>
            <Link to="/shop/tees">{t('Heavyweight Tees', 'تيشيرتات ثقيلة')}</Link>
            <Link to="/shop/knitwear">{t('Knitwear', 'تريكو')}</Link>
            <Link to="/shop/cargos">{t('Wide Cargos', 'كارجو واسع')}</Link>
          </div>
          <div>
            <Link to="/wardrobe">{t('Fit Room', 'غرفة التنسيق')}</Link>
            <Link to="/lookbook">{t('Lookbook', 'اللوك بوك')}</Link>
            <Link to="/about">{t('About', 'عن نيرف')}</Link>
            <button type="button" onClick={() => setDrawer('shipping')}>
              {t('Shipping & COD', 'الشحن والمعاينة')}
            </button>
            <button type="button" onClick={() => setDrawer('sizes')}>
              {t('Size guide', 'جدول المقاسات')}
            </button>
            <button type="button" onClick={() => setCommunityOpen(true)}>
              {t('Promo code (10%)', 'كود خصم 10%')}
            </button>
          </div>
          <div>
            <span className="muted">{t('Community & care', 'التواصل والخدمة')}</span>
            <span>@nerve.eg · Instagram &amp; TikTok</span>
            <button type="button" onClick={() => setDrawer('shipping')}>
              {t('Open & inspect COD info', 'سياسة المعاينة والشحن')}
            </button>
            <button type="button" onClick={() => setDrawer('sizes')}>
              {t('Garment specs (XS–XL)', 'جدول المقاسات (XS–XL)')}
            </button>
          </div>
          <button
            type="button"
            className="arrow"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            {t('Top', 'أعلى')}
            <Icon name="up" />
          </button>
        </div>

        <Wordmark />

        <div className="row foot-bottom">
          <span>NERVE · DROP 01 · {t('Cairo, Egypt', 'القاهرة، مصر')}</span>
          <span>{t('Egypt (EGP) · Bosta & Mylerz', 'مصر (ج.م) · بوسطة ومايلرز')}</span>
        </div>
      </footer>

      {drawer === 'shop' && (
        <Drawer title={t('Shop', 'تسوّق')} placement="top" close={close}>
          <nav className="menu">
            {categories.map((c) => (
              <Link key={c.key} to={c.path} onClick={close}>
                {lang === 'ar' ? c.labelAr : c.label}
              </Link>
            ))}
          </nav>
        </Drawer>
      )}

      {drawer === 'menu' && (
        <Drawer title={t('Menu', 'القائمة')} close={close}>
          <nav className="menu">
            <Link to="/shop/drop-01" onClick={close}>
              {t('Drop 01', 'دروب 01')}
              <Icon name="upRight" />
            </Link>
            <Link to="/shop" onClick={close}>
              {t('Shop all', 'كل المنتجات')}
              <Icon name="upRight" />
            </Link>
            <Link to="/wardrobe" onClick={close}>
              {t('Fit Room', 'غرفة التنسيق')}
              <Icon name="upRight" />
            </Link>
            <Link to="/lookbook" onClick={close}>
              {t('Lookbook', 'اللوك بوك')}
              <Icon name="upRight" />
            </Link>
            <Link to="/about" onClick={close}>
              {t('About', 'عن نيرف')}
              <Icon name="upRight" />
            </Link>
            <Link to="/shop/hoodies" onClick={close}>
              {t('Hoodies & Zips', 'هوديز وسوستة')}
            </Link>
            <Link to="/shop/tees" onClick={close}>
              {t('Heavyweight Tees', 'تيشيرتات ثقيلة')}
            </Link>
            <Link to="/shop/knitwear" onClick={close}>
              {t('Knitwear', 'تريكو')}
            </Link>
            <Link to="/shop/cargos" onClick={close}>
              {t('Wide Cargos', 'كارجو واسع')}
            </Link>
            <button
              type="button"
              className="menu-action"
              onClick={() => {
                close()
                setCommunityOpen(true)
              }}
            >
              {t('Get 10% Drop Code', 'احصل على كود خصم 10%')}
            </button>
          </nav>
        </Drawer>
      )}

      {drawer === 'search' && (
        <Drawer title={t('Search', 'بحث')} close={close}>
          <Search close={close} />
        </Drawer>
      )}

      {drawer === 'bag' && (
        <Drawer title={t('Bag', 'الشنطة') + ' (' + count + ')'} close={close}>
          <Bag
            lines={lines}
            change={change}
            add={add}
            close={close}
            promoCode={promoCode}
            setPromoCode={setPromoCode}
            governorate={governorate}
            setGovernorate={setGovernorate}
            area={area}
            setArea={setArea}
          />
        </Drawer>
      )}

      {(drawer === 'shipping' || drawer === 'sizes') && (
        <Drawer
          title={drawer === 'shipping' ? t('Shipping & COD', 'الشحن والمعاينة') : t('Size guide', 'جدول المقاسات')}
          close={close}
        >
          <Information kind={drawer} />
        </Drawer>
      )}

      <QuickViewModal
        item={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        onAdd={add}
      />

      <CommunityModal
        open={communityOpen}
        activeCode={promoCode}
        onClose={() => setCommunityOpen(false)}
        onApplyCode={(code) => {
          setPromoCode(code)
          showToast(
            t('Promo ' + code + ' applied (−10%)', 'تم تطبيق كود ' + code + ' (خصم 10%)'),
          )
        }}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </Store.Provider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </LanguageProvider>
    </MotionConfig>
  </StrictMode>,
)
