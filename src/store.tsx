import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  categories,
  money,
  productColor,
  productDesc,
  productDetail,
  productFitScale,
  productName,
  type Product,
} from './collection'
import { SizeFinder } from './components/SizeFinder'
import { CatalogState, ShopifySetupNotice } from './components/ShopifySetup'
import { useStore } from './main'
import type { BagLine } from './shopify/cart'
import { useCatalog } from './shopify/catalog'
import {
  availableSizes,
  availableSizesForColor,
  colorValues,
  findVariant,
  isSelectionAvailable,
  swatchHexFor,
} from './shopify/map'
import { useI18n } from './utils/i18n'
import { Flat, Gallery, Grid, Heading, Icon, ProductShot } from './ui'

function LineThumb({ line }: { line: BagLine }) {
  if (line.product) return <Flat p={line.product} lazy />
  if (line.image) {
    return <img className="flat" src={line.image} alt={line.title} loading="lazy" />
  }
  return (
    <span className="product-no-image" role="img" aria-label={line.title}>
      <img src="/mark.svg" alt="" width="44" height="40" />
    </span>
  )
}

export function Shop() {
  const { category } = useParams()
  const { t, lang } = useI18n()
  const { openQuickView, add } = useStore()
  const catalog = useCatalog()
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [viewMode, setViewMode] = useState<'studio' | 'model'>('studio')
  const [density, setDensity] = useState<'4' | 'large'>('4')

  const slug = (category ?? 'all').toLowerCase()
  const activeCat = categories.find((c) => c.key === slug)
  const collection = catalog.collections.find((c) => c.handle.toLowerCase() === slug)
  let title = slug
  if (activeCat) {
    title =
      activeCat.key === 'all'
        ? t('Shop all', 'كل المنتجات')
        : lang === 'ar'
          ? activeCat.labelAr
          : activeCat.label
  } else if (collection) {
    title = collection.title
  }

  const filtered = catalog.status === 'ready' ? catalog.categoryProducts(slug) : []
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
              aria-current={activeCat?.key === c.key ? 'page' : undefined}
            >
              {lang === 'ar' ? c.labelAr : c.label}
            </Link>
          ))}
        </nav>
      </div>

      {catalog.status !== 'ready' ? (
        <CatalogState />
      ) : (
        <>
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

          {sorted.length > 0 ? (
            <Grid
              items={sorted}
              viewMode={viewMode}
              density={density}
              onQuickView={openQuickView}
              onQuickAdd={add}
            />
          ) : catalog.products.length === 0 ? (
            <p className="shop-empty-msg">
              {t(
                'No products are published to the Shopify Headless channel yet. Publish your products to the Headless channel to show them in the shop.',
                'مفيش منتجات منشورة على قناة Headless في Shopify لسه. انشر المنتجات على قناة Headless عشان تظهر في المتجر.',
              )}
            </p>
          ) : (
            <p className="shop-empty-msg">
              {t(
                'No pieces in this category yet. New products appear here as soon as they are live in Shopify.',
                'لسه مفيش قطع في القسم ده. أي منتجات جديدة هتظهر هنا أول ما تكون متاحة في Shopify.',
              )}{' '}
              <Link className="underline" to="/shop">
                {t('Shop all', 'عرض الكل')}
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  )
}

export function ProductPage() {
  const { handle } = useParams()
  const { t } = useI18n()
  const catalog = useCatalog()

  if (catalog.status !== 'ready') {
    return (
      <div className="product-page-state">
        <CatalogState />
      </div>
    )
  }

  const item = catalog.productByHandle(handle ?? '')
  if (!item) {
    if (catalog.products.length === 0) {
      return (
        <div className="empty">
          <h1>{t('No products published yet', 'لسه مفيش منتجات منشورة')}</h1>
          <p>
            {t(
              'No products are published to the Shopify Headless channel yet. Publish your products to the Headless channel to show them in the shop.',
              'مفيش منتجات منشورة على قناة Headless في Shopify لسه. انشر المنتجات على قناة Headless عشان تظهر في المتجر.',
            )}
          </p>
          <Link className="underline" to="/shop">
            {t('Back to shop', 'العودة للمتجر')}
          </Link>
        </div>
      )
    }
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
  const { add, open, openQuickView } = useStore()
  const catalog = useCatalog()
  const colors = colorValues(item)
  const initialColor =
    colors.find((candidate) => availableSizesForColor(item, candidate).length > 0) ??
    colors[0] ??
    ''
  const initialSizes = initialColor ? availableSizesForColor(item, initialColor) : availableSizes(item)
  const [color, setColor] = useState(initialColor)
  const [size, setSize] = useState(initialSizes.length === 1 ? initialSizes[0] : '')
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

  const validSizes = color ? availableSizesForColor(item, color) : availableSizes(item)
  const soldOut = item.stock === 0 || !item.availableForSale || validSizes.length === 0
  const lowStock = item.stock > 0 && item.stock <= 5
  const fitScore = productFitScale(item)
  const compareAt =
    item.compareAtPrice && item.compareAtPrice > item.price ? item.compareAtPrice : null
  const related = catalog.products.filter((product) => product.id !== item.id).slice(0, 4)

  const slides =
    item.images.length > 0
      ? item.images.map((image, index) => (
          <img
            key={image.url + index}
            className="flat"
            src={image.url}
            alt={image.altText || productName(item, lang)}
            width={image.width ?? 900}
            height={image.height ?? 1100}
            draggable="false"
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        ))
      : [<ProductShot key="placeholder" p={item} eager />]

  function pickColor(next: string) {
    setColor(next)
    const nextSizes = availableSizesForColor(item, next)
    if (size && !nextSizes.includes(size)) {
      setSize(nextSizes.length === 1 ? nextSizes[0] : '')
      setError(false)
    }
  }

  function submit() {
    if (soldOut) return
    if (item.sizes.length > 1 && !size) {
      setError(true)
      return
    }
    const chosenSize = size || item.sizes[0]
    if (!isSelectionAvailable(item, { color: color || undefined, size: chosenSize })) {
      setError(true)
      return
    }
    add(item, chosenSize, color || undefined)
  }

  return (
    <>
      <div className="product">
        <Gallery label={productName(item, lang)} slides={slides} />
        <section>
          <p className="breadcrumb">
            <Link to={item.drop01 ? '/shop/drop-01' : '/shop/' + item.category}>
              {item.drop01 ? 'DROP 01' : item.line === 'Women' ? t('Women', 'حريمي') : t('Men', 'رجالي')}
            </Link>
            {' / '}
            <span>{color || productColor(item, lang)}</span>
          </p>

          <h1>{productName(item, lang)}</h1>

          <div className="row product-price-row">
            <span className="tabular product-price">{money(item.price, lang)}</span>
            {compareAt && <s className="price-compare tabular">{money(compareAt, lang)}</s>}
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
            {t(
              'Shipping, discounts and taxes are calculated at Shopify checkout.',
              'الشحن والخصومات والضرائب بتتحسب في صفحة الدفع على Shopify.',
            )}
          </p>

          <p>{productDesc(item, lang)}</p>

          {colors.length > 0 && (
            <div className="swatches" aria-label={t('Other colors', 'ألوان أخرى')}>
              <span className="muted">
                {t('Color:', 'اللون:')} {color || productColor(item, lang)}
              </span>
              {colors.length > 1 && (
                <div className="swatch-row">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={'swatch' + (color === c ? ' active' : '')}
                      style={{ background: swatchHexFor(c) }}
                      aria-pressed={color === c}
                      aria-label={c}
                      title={c}
                      onClick={() => pickColor(c)}
                    />
                  ))}
                </div>
              )}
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
                  availableSizes={validSizes.length ? validSizes : item.sizes}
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
                    disabled={soldOut || !validSizes.includes(s)}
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
              {t('Please select an available size.', 'من فضلك اختر مقاس متاح.')}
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

      {related.length > 0 && (
        <>
          <Heading title={t('Complete the look', 'أكمل اللوك')} to="/shop">
            {t('Shop all', 'عرض الكل')}
          </Heading>
          <Grid items={related} onQuickView={openQuickView} onQuickAdd={add} />
        </>
      )}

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
    subtotal,
    total,
    checkoutUrl,
    cartStatus,
    cartError,
    refreshCart,
  } = useStore()
  const { lang, t } = useI18n()

  if (cartStatus === 'unconfigured') {
    return (
      <div className="checkout">
        <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        <ShopifySetupNotice />
      </div>
    )
  }

  if (cartStatus === 'loading' && !lines.length) {
    return (
      <div className="checkout">
        <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        <div className="shop-loading" role="status">
          <span className="shop-spinner" aria-hidden="true" />
          <p>{t('Loading your bag…', 'جاري تحميل الشنطة…')}</p>
        </div>
      </div>
    )
  }

  if (cartStatus === 'error' && !lines.length) {
    return (
      <div className="checkout">
        <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        <div className="shop-setup shop-error" role="alert">
          <h2>{t('We could not load your bag.', 'مش قادرين نحمّل الشنطة.')}</h2>
          {cartError && <p className="shop-setup-lead">{cartError}</p>}
          <button type="button" className="solid" onClick={refreshCart}>
            {t('Try again', 'حاول تاني')}
          </button>
        </div>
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
    <div className="checkout shopify-checkout">
      <h1>{t('Checkout', 'إتمام الطلب')}</h1>
      <div>
        <section className="checkout-redirect">
          <p className="section-kicker">{t('Secure checkout on Shopify', 'الدفع الآمن على Shopify')}</p>
          <h2>{t('Your bag is ready.', 'شنطتك جاهزة.')}</h2>
          <p>
            {t(
              'Continue to Shopify checkout to enter your delivery address and choose payment. Card, InstaPay and cash on delivery options appear there. Shipping and discount codes are calculated by Shopify.',
              'كمّل على صفحة الدفع بتاعة Shopify عشان تدخل عنوان التوصيل وتختار طريقة الدفع. فيزا وإنستاباي والدفع عند الاستلام بيظهروا هناك. الشحن وأكواد الخصم بتتحسب في Shopify.',
            )}
          </p>
          {checkoutUrl ? (
            <a className="solid row checkout-shopify-btn" href={checkoutUrl}>
              <span>{t('Continue to Shopify checkout', 'كمّل للدفع على Shopify')}</span>
              <Icon name="right" />
            </a>
          ) : (
            <p className="muted">{t('Checkout is not ready yet.', 'الدفع لسه مش جاهز.')}</p>
          )}
          <Link className="underline checkout-continue" to="/shop">
            {t('Continue shopping', 'كمّل تسوّق')}
          </Link>
        </section>

        <aside className="order-summary">
          <h2>{t('Order summary', 'ملخص الطلب')}</h2>
          <div className="bag-lines">
            {lines.map((line) => (
              <div key={line.id} className="line">
                <LineThumb line={line} />
                <div>
                  <strong>{line.product ? productName(line.product, lang) : line.title}</strong>
                  <p>
                    {line.optionsText || line.variantTitle} × {line.qty}
                  </p>
                </div>
                <span className="tabular">{money(line.lineTotal, lang)}</span>
              </div>
            ))}
          </div>

          <dl className="summary-totals">
            <div>
              <dt>{t('Subtotal', 'المجموع الفرعي')}</dt>
              <dd className="tabular">{money(subtotal, lang)}</dd>
            </div>
            <div>
              <dt>{t('Shipping & discounts', 'الشحن والخصومات')}</dt>
              <dd>{t('Calculated at checkout', 'تتحسب عند الدفع')}</dd>
            </div>
            <div className="summary-grand">
              <dt>{t('Total', 'الإجمالي')}</dt>
              <dd className="tabular">{money(total, lang)}</dd>
            </div>
          </dl>
          {cartError && (
            <p className="bag-error" role="alert">
              {cartError}
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
