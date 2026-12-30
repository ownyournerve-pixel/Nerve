import {
  StrictMode,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { About } from './about'
import { categories, money, productName, type Product } from './collection'
import { BlueSnow } from './components/BlueSnow'
import { CommunityModal } from './components/CommunityModal'
import { FitBuilder } from './components/FitBuilder'
import { PageTransition, ScrollProgressBar, ToastBanner, type ToastState } from './components/MotionFX'
import { QuickViewModal } from './components/QuickViewModal'
import { CatalogState, ShopifySetupNotice } from './components/ShopifySetup'
import { SmoothScroll } from './components/SmoothScroll'
import { Home, Lookbook } from './editorial'
import { useDrawerMotion, useStorefrontMotion } from './motion'
import {
  addCartLines,
  createCart,
  fetchCart,
  isMissingCartError,
  mapCart,
  removeCartLines,
  updateCartLines,
  type BagLine,
} from './shopify/cart'
import { ShopifyCatalogProvider, useCatalog } from './shopify/catalog'
import { errorMessage } from './shopify/client'
import { isShopifyConfigured } from './shopify/config'
import { availableSizes, findVariant, variantForSize } from './shopify/map'
import type { ShopifyCart } from './shopify/types'
import { Checkout, ProductPage, Shop } from './store'
import {
  computeHeaderGlass,
  pickHeaderToneFromSamples,
  toneFromBackground,
  type HeaderTone,
} from './utils/headerTone'
import { LanguageProvider, useI18n } from './utils/i18n'
import './styles.css'
import './editorial.css'
import './shopify.css'
import { Flat, Icon, Wordmark } from './ui'

type DrawerName = 'menu' | 'shop' | 'search' | 'bag' | 'shipping' | 'sizes' | null
type CartStatus = 'unconfigured' | 'loading' | 'ready' | 'error'

type StoreCtx = {
  open: (d: DrawerName) => void
  add: (p: Product, size: string, color?: string) => void
  addMany: (items: { product: Product; size: string }[], label?: string) => void
  changeLine: (lineId: string, qty: number) => void
  refreshCart: () => void
  lines: BagLine[]
  cartStatus: CartStatus
  cartBusy: boolean
  cartError: string | null
  subtotal: number
  total: number
  totalQuantity: number
  discountCodes: string[]
  checkoutUrl: string | null
  openQuickView: (p: Product) => void
  openCommunity: () => void
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void
}

const Store = createContext<StoreCtx>({
  open: () => {},
  add: () => {},
  addMany: () => {},
  changeLine: () => {},
  refreshCart: () => {},
  lines: [],
  cartStatus: 'loading',
  cartBusy: false,
  cartError: null,
  subtotal: 0,
  total: 0,
  totalQuantity: 0,
  discountCodes: [],
  checkoutUrl: null,
  openQuickView: () => {},
  openCommunity: () => {},
  showToast: () => {},
})
export const useStore = () => useContext(Store)

const CART_KEY = 'nerve.shopify.cart.v1'

function readCartId(): string | null {
  try {
    return localStorage.getItem(CART_KEY)
  } catch {
    return null
  }
}

function storeCartId(id: string | null) {
  try {
    if (id) localStorage.setItem(CART_KEY, id)
    else localStorage.removeItem(CART_KEY)
  } catch {}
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
  const catalog = useCatalog()
  const [query, setQuery] = useState('')

  if (catalog.status !== 'ready') return <CatalogState compact />

  const results = catalog.search(query)
  const shown = query ? results : results.slice(0, 6)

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
          : t('Popular pieces', 'قطع مختارة')}
      </p>
      {query && results.length === 0 && (
        <p className="muted">{t('No matching pieces yet.', 'مفيش قطع مطابقة لسه.')}</p>
      )}
      {shown.map((p) => (
        <Link key={p.id} to={'/product/' + p.handle} className="line result" onClick={close}>
          <Flat p={p} lazy />
          <div>
            <strong>{productName(p, lang)}</strong>
            <p>{p.color || p.category}</p>
          </div>
          <span className="tabular">{money(p.price, lang)}</span>
        </Link>
      ))}
    </>
  )
}

function Bag({ close }: { close: () => void }) {
  const { lang, t } = useI18n()
  const catalog = useCatalog()
  const {
    lines,
    changeLine,
    add,
    checkoutUrl,
    cartBusy,
    cartStatus,
    cartError,
    subtotal,
    total,
    discountCodes,
    refreshCart,
  } = useStore()

  if (cartStatus === 'unconfigured') {
    return (
      <div className="bag-state">
        <ShopifySetupNotice compact />
      </div>
    )
  }

  if (cartStatus === 'loading' && !lines.length) {
    return (
      <div className="shop-loading" role="status">
        <span className="shop-spinner" aria-hidden="true" />
        <p>{t('Loading your bag…', 'جاري تحميل الشنطة…')}</p>
      </div>
    )
  }

  if (cartStatus === 'error' && !lines.length) {
    return (
      <div className="bag-state" role="alert">
        <p className="bag-error">{cartError || t('We could not load your bag.', 'مش قادرين نحمّل الشنطة.')}</p>
        <button type="button" className="solid" onClick={refreshCart}>
          {t('Try again', 'حاول تاني')}
        </button>
      </div>
    )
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
            {t('Browse all pieces', 'تصفح كل القطع')}
          </Link>
        </div>
      </div>
    )
  }

  const inBag = new Set(lines.map((line) => line.handle.toLowerCase()))
  const pool = catalog.products.filter(
    (p) => p.availableForSale && !inBag.has(p.handle.toLowerCase()) && availableSizes(p).length > 0,
  )
  const upsells = [...pool.filter((p) => p.drop01), ...pool.filter((p) => !p.drop01)].slice(0, 2)

  return (
    <>
      <div className="bag-lines">
        {lines.map((line) => (
          <div key={line.id} className="line">
            {line.product ? (
              <Flat p={line.product} lazy />
            ) : line.image ? (
              <img className="flat" src={line.image} alt={line.title} loading="lazy" />
            ) : (
              <span className="product-no-image" role="img" aria-label={line.title}>
                <img src="/mark.svg" alt="" width="44" height="40" />
              </span>
            )}
            <div>
              <strong>{line.product ? productName(line.product, lang) : line.title}</strong>
              <p>{line.optionsText || line.variantTitle}</p>
              {!line.availableForSale && (
                <p className="line-warning">{t('No longer available', 'مش متاح حالياً')}</p>
              )}
              <div className="stepper">
                <button
                  type="button"
                  disabled={cartBusy}
                  aria-label={t('Decrease quantity', 'تقليل الكمية')}
                  onClick={() => changeLine(line.id, line.qty - 1)}
                >
                  <Icon name="minus" />
                </button>
                <span className="tabular">{line.qty}</span>
                <button
                  type="button"
                  disabled={cartBusy}
                  aria-label={t('Increase quantity', 'زيادة الكمية')}
                  onClick={() => changeLine(line.id, line.qty + 1)}
                >
                  <Icon name="plus" />
                </button>
              </div>
            </div>
            <div>
              <span className="tabular">{money(line.lineTotal, lang)}</span>
              <button
                type="button"
                className="underline"
                disabled={cartBusy}
                onClick={() => changeLine(line.id, 0)}
              >
                {t('Remove', 'حذف')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {cartError && (
        <p className="bag-error" role="alert">
          {cartError}
        </p>
      )}

      {upsells.length > 0 && (
        <div className="bag-upsells">
          <p className="muted upsell-label">{t('Add with your order', 'أضف لطلبك')}</p>
          {upsells.map((up) => {
            const size = availableSizes(up)[0] ?? up.sizes[0]
            return (
              <div key={up.id} className="upsell-row">
                <Flat p={up} lazy />
                <div>
                  <strong>{productName(up, lang)}</strong>
                  <span className="tabular muted">{money(up.price, lang)}</span>
                </div>
                <button
                  type="button"
                  className="upsell-add"
                  disabled={cartBusy || !size}
                  onClick={() => add(up, size)}
                >
                  {t('+ Add', '+ أضف')}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="subtotal">
        <div className="bag-breakdown">
          <div className="row">
            <span className="muted">{t('Subtotal', 'المجموع')}</span>
            <span className="tabular">{money(subtotal, lang)}</span>
          </div>
          {discountCodes.length > 0 && (
            <div className="row discount-row">
              <span>{t('Discount code', 'كود الخصم')}</span>
              <span className="tabular">{discountCodes.join(', ')}</span>
            </div>
          )}
          <div className="row">
            <span className="muted">{t('Shipping & taxes', 'الشحن والضرائب')}</span>
            <span>{t('Calculated at checkout', 'تتحسب عند الدفع')}</span>
          </div>
          <div className="row bag-grand">
            <strong>{t('Total', 'الإجمالي')}</strong>
            <strong className="tabular">{money(total, lang)}</strong>
          </div>
        </div>
        {checkoutUrl ? (
          <a className="solid row" href={checkoutUrl} onClick={close}>
            <span>
              {cartBusy
                ? t('Updating bag…', 'جاري تحديث الشنطة…')
                : t('Proceed to checkout', 'إتمام الطلب')}
            </span>
            <Icon name="right" />
          </a>
        ) : (
          <button type="button" className="solid row" disabled>
            <span>{t('Checkout unavailable', 'الدفع مش متاح')}</span>
            <Icon name="right" />
          </button>
        )}
        <p className="muted bag-checkout-note">
          {t(
            'Secure checkout opens on Shopify. Card, InstaPay and cash on delivery options appear there.',
            'الدفع الآمن بيفتح على Shopify. فيزا وإنستاباي والدفع عند الاستلام بيظهروا هناك.',
          )}
        </p>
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
            'Shipping fees, free-shipping offers and discount codes are set up in Shopify and shown at checkout.',
            'مصاريف الشحن وعروض الشحن المجاني وأكواد الخصم بتتظبط في Shopify وبتظهر عند الدفع.',
          )}
        </p>
        <p>
          {t(
            'Cash on delivery (open and inspect before paying) and online payment methods are shown at Shopify checkout.',
            'الدفع عند الاستلام (افتح وعاين قبل الدفع) وطرق الدفع الأونلاين بيظهروا في صفحة الدفع على Shopify.',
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
  const location = useLocation()
  const { pathname } = location
  const { lang, toggleLang, t } = useI18n()
  const catalog = useCatalog()

  const [rawCart, setRawCart] = useState<ShopifyCart | null>(null)
  const [cartStatus, setCartStatus] = useState<CartStatus>(
    isShopifyConfigured ? 'loading' : 'unconfigured',
  )
  const [cartBusy, setCartBusy] = useState(false)
  const [cartError, setCartError] = useState<string | null>(null)
  const cartIdRef = useRef<string | null>(readCartId())
  const cartQueue = useRef<Promise<unknown>>(Promise.resolve())

  const [drawer, setDrawer] = useState<DrawerName>(null)
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [communityOpen, setCommunityOpen] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)
  const [bagPulse, setBagPulse] = useState(0)
  const headerRef = useRef<HTMLElement>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    const applyTone = (header: HTMLElement, next: HeaderTone) => {
      const dark = next === 'dark'
      header.classList.toggle('is-on-dark', dark)
      header.classList.toggle('is-on-light', !dark)
    }

    const sampleAt = (x: number, y: number): HeaderTone | null => {
      const stack = document.elementsFromPoint(x, y)
      for (const node of stack) {
        if (!(node instanceof HTMLElement)) continue
        if (
          node === headerRef.current ||
          headerRef.current?.contains(node) ||
          node.classList.contains('blue-snow') ||
          node.classList.contains('toast-host') ||
          node.classList.contains('skip') ||
          node.classList.contains('holiday-trim') ||
          node.id === 'intro' ||
          node.closest('dialog')
        ) {
          continue
        }
        const tagged = node.closest('[data-header-tone]')
        if (tagged instanceof HTMLElement) {
          const val = tagged.dataset.headerTone
          if (val === 'dark' || val === 'light') return val
        }
        let cur: HTMLElement | null = node
        while (cur && cur !== document.documentElement) {
          const tone = toneFromBackground(window.getComputedStyle(cur).backgroundColor)
          if (tone) return tone
          cur = cur.parentElement
        }
      }
      return null
    }

    let rafId = 0
    let lastGlass = -1
    let lastTone: HeaderTone | null = null
    let pendingTone: HeaderTone | null = null
    let toneTimer: number | null = null

    const commitTone = (header: HTMLElement, next: HeaderTone) => {
      if (next === lastTone) return
      lastTone = next
      applyTone(header, next)
    }

    const measure = () => {
      rafId = 0
      const header = headerRef.current
      if (!header) return
      const glass = computeHeaderGlass(window.scrollY, 0, 96)
      if (glass !== lastGlass) {
        lastGlass = glass
        header.style.setProperty('--hdr-glass', String(glass))
        header.dataset.glass = glass > 0.01 ? '1' : '0'
      }

      const rect = header.getBoundingClientRect()
      const y = Math.max(0, Math.min(window.innerHeight - 1, Math.round(rect.top + rect.height / 2)))
      const xs = [
        Math.round(window.innerWidth * 0.16),
        Math.round(window.innerWidth * 0.5),
        Math.round(window.innerWidth * 0.84),
      ]
      const samples: HeaderTone[] = []
      for (const x of xs) {
        const s = sampleAt(x, y)
        if (s) samples.push(s)
      }
      const next: HeaderTone =
        samples.length > 0
          ? pickHeaderToneFromSamples(samples)
          : pathname === '/' && window.scrollY < 24
            ? 'dark'
            : 'light'

      if (lastTone === null) {
        commitTone(header, next)
      } else if (next !== lastTone) {
        // Brief dwell filter avoids flickering when skimming across thin borders or photo edges
        if (pendingTone !== next) {
          pendingTone = next
          if (toneTimer) window.clearTimeout(toneTimer)
          toneTimer = window.setTimeout(() => {
            toneTimer = null
            if (headerRef.current && pendingTone) {
              commitTone(headerRef.current, pendingTone)
            }
          }, 48)
        }
      } else if (toneTimer) {
        pendingTone = null
        window.clearTimeout(toneTimer)
        toneTimer = null
      }
    }

    const schedule = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(measure)
    }

    if (headerRef.current) {
      const initial: HeaderTone = pathname === '/' && window.scrollY < 24 ? 'dark' : 'light'
      lastTone = initial
      applyTone(headerRef.current, initial)
      const initialGlass = computeHeaderGlass(window.scrollY, 0, 96)
      lastGlass = initialGlass
      headerRef.current.style.setProperty('--hdr-glass', String(initialGlass))
      headerRef.current.dataset.glass = initialGlass > 0.01 ? '1' : '0'
    }
    schedule()
    const settle = window.setTimeout(measure, 120)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      if (toneTimer) window.clearTimeout(toneTimer)
      window.clearTimeout(settle)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  function showToast(message: string, actionLabel?: string, onAction?: () => void) {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, actionLabel, onAction })
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }

  useStorefrontMotion(pathname)

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  function applyCart(cart: ShopifyCart | null) {
    setRawCart(cart)
    if (cart) {
      cartIdRef.current = cart.id
      storeCartId(cart.id)
    }
  }

  function clearStoredCart() {
    cartIdRef.current = null
    storeCartId(null)
    setRawCart(null)
  }

  function loadCart() {
    if (!isShopifyConfigured) {
      setCartStatus('unconfigured')
      return
    }
    const id = cartIdRef.current
    if (!id) {
      setRawCart(null)
      setCartStatus('ready')
      return
    }
    setCartStatus('loading')
    setCartError(null)
    fetchCart(id)
      .then((cart) => {
        if (!cart) {
          clearStoredCart()
          setCartStatus('ready')
          return
        }
        applyCart(cart)
        setCartStatus('ready')
      })
      .catch((reason: unknown) => {
        if (isMissingCartError(reason)) {
          clearStoredCart()
          setCartStatus('ready')
          return
        }
        setCartError(errorMessage(reason))
        setCartStatus('error')
      })
  }

  useEffect(() => {
    loadCart()
  }, [])

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = cartQueue.current.then(task, task)
    cartQueue.current = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }

  async function pushLines(lines: { merchandiseId: string; quantity: number }[]): Promise<ShopifyCart> {
    try {
      return cartIdRef.current
        ? await addCartLines(cartIdRef.current, lines)
        : await createCart(lines)
    } catch (reason) {
      if (cartIdRef.current && isMissingCartError(reason)) {
        clearStoredCart()
        return createCart(lines)
      }
      throw reason
    }
  }

  function resolveLines(items: { product: Product; size: string; color?: string }[]) {
    const lines: { merchandiseId: string; quantity: number; label: string }[] = []
    for (const item of items) {
      const variant = item.color
        ? findVariant(item.product, { color: item.color, size: item.size })
        : variantForSize(item.product, item.size)
      if (!variant || !variant.availableForSale) continue
      lines.push({
        merchandiseId: variant.id,
        quantity: 1,
        label: productName(item.product, lang) + ' (' + item.size + ')',
      })
    }
    return lines
  }

  function add(p: Product, size: string, color?: string) {
    if (!isShopifyConfigured) {
      showToast(t('The shop is not connected to Shopify yet.', 'المتجر لسه مش متوصل بـ Shopify.'))
      return
    }
    const resolved = resolveLines([{ product: p, size, color }])
    if (!resolved.length) {
      showToast(t('This option is sold out.', 'الاختيار ده نفد.'))
      return
    }
    setCartBusy(true)
    setCartError(null)
    enqueue(async () => {
      try {
        const cart = await pushLines(
          resolved.map(({ merchandiseId, quantity }) => ({ merchandiseId, quantity })),
        )
        applyCart(cart)
        setCartStatus('ready')
        setBagPulse((n) => n + 1)
        showToast(
          t(
            'Added ' + productName(p, lang) + ' (' + size + ')',
            'تمت إضافة ' + productName(p, lang) + ' (' + size + ')',
          ),
          t('View bag', 'عرض الشنطة'),
          () => setDrawer('bag'),
        )
        setDrawer('bag')
      } catch (reason) {
        const message = errorMessage(reason)
        setCartError(message)
        showToast(message)
      } finally {
        setCartBusy(false)
      }
    })
  }

  function addMany(items: { product: Product; size: string }[], label?: string) {
    if (!isShopifyConfigured) {
      showToast(t('The shop is not connected to Shopify yet.', 'المتجر لسه مش متوصل بـ Shopify.'))
      return
    }
    const resolved = resolveLines(items)
    if (!resolved.length) {
      showToast(t('These pieces are sold out.', 'القطع دي نفدت.'))
      return
    }
    setCartBusy(true)
    setCartError(null)
    enqueue(async () => {
      try {
        const cart = await pushLines(
          resolved.map(({ merchandiseId, quantity }) => ({ merchandiseId, quantity })),
        )
        applyCart(cart)
        setCartStatus('ready')
        setBagPulse((n) => n + 1)
        showToast(
          label || t('Added pieces to bag', 'تمت إضافة القطع للشنطة'),
          t('View bag', 'عرض الشنطة'),
          () => setDrawer('bag'),
        )
        setDrawer('bag')
      } catch (reason) {
        const message = errorMessage(reason)
        setCartError(message)
        showToast(message)
      } finally {
        setCartBusy(false)
      }
    })
  }

  function changeLine(lineId: string, qty: number) {
    if (!isShopifyConfigured) return
    setCartBusy(true)
    setCartError(null)
    enqueue(async () => {
      try {
        const id = cartIdRef.current
        if (!id) return
        const cart =
          qty < 1
            ? await removeCartLines(id, [lineId])
            : await updateCartLines(id, [{ id: lineId, quantity: qty }])
        applyCart(cart)
        setCartStatus('ready')
      } catch (reason) {
        if (isMissingCartError(reason)) {
          clearStoredCart()
          setCartStatus('ready')
          return
        }
        const message = errorMessage(reason)
        setCartError(message)
        showToast(message)
      } finally {
        setCartBusy(false)
      }
    })
  }

  const mappedCart = useMemo(
    () => (rawCart ? mapCart(rawCart, catalog.products) : null),
    [rawCart, catalog.products],
  )
  const lines = mappedCart?.lines ?? []
  const totalQuantity = mappedCart?.totalQuantity ?? 0

  const close = () => setDrawer(null)

  const announcements = [
    t('HOLIDAY EDITION · 10% OFF WITH NERVE10', 'إصدار الكريسماس · خصم 10% بكود NERVE10'),
    t('PAY BY CARD OR INSTAPAY AT SHOPIFY CHECKOUT', 'ادفع كارت أو إنستاباي عند الدفع على Shopify'),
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
        changeLine,
        refreshCart: loadCart,
        lines,
        cartStatus,
        cartBusy,
        cartError,
        subtotal: mappedCart?.subtotal ?? 0,
        total: mappedCart?.total ?? 0,
        totalQuantity,
        discountCodes: mappedCart?.discountCodes ?? [],
        checkoutUrl: mappedCart?.checkoutUrl ?? null,
        openQuickView: (p) => setQuickViewProduct(p),
        openCommunity: () => setCommunityOpen(true),
        showToast,
      }}
    >
      <SmoothScroll pathname={pathname} />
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
          {t('Holiday 10% Code', 'كود الكريسماس 10%')}
        </button>
      </div>

      <header
        ref={headerRef}
        className={'site-header' + (isHome ? ' over-hero is-on-dark' : ' is-on-light')}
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
          <img className="mark mark-dark" src="/mark.svg" alt="NERVE" width="44" height="40" />
          <img className="mark mark-cream" src="/mark-cream.svg" alt="" aria-hidden="true" width="44" height="40" />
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
            {t('Bag', 'الشنطة')} ({totalQuantity})
          </motion.button>
        </div>
        <ScrollProgressBar />
      </header>

      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={pathname}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/shop/:category" element={<Shop />} />
              <Route path="/product/:handle" element={<ProductPage />} />
              <Route path="/wardrobe" element={<FitBuilder />} />
              <Route path="/lookbook" element={<Lookbook />} />
              <Route path="/about" element={<About />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </PageTransition>
        </AnimatePresence>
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
            onClick={() =>
              window.__nerveLenis
                ? window.__nerveLenis.scrollTo(0)
                : window.scrollTo({ top: 0, behavior: 'smooth' })
            }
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
        <Drawer title={t('Bag', 'الشنطة') + ' (' + totalQuantity + ')'} close={close}>
          <Bag close={close} />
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
        onAdd={add}
      />

      <CommunityModal open={communityOpen} onClose={() => setCommunityOpen(false)} />

      <BlueSnow />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </Store.Provider>
  )
}

const container = document.getElementById('root')!
const rootKey = '__nerveRoot'
const rootContainer = container as HTMLElement & { [rootKey]?: ReturnType<typeof createRoot> }
const root = rootContainer[rootKey] ?? (rootContainer[rootKey] = createRoot(container))

root.render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <ShopifyCatalogProvider>
          <BrowserRouter>
            <Layout />
          </BrowserRouter>
        </ShopifyCatalogProvider>
      </LanguageProvider>
    </MotionConfig>
  </StrictMode>,
)
