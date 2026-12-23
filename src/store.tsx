import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CAPSULES,
  SHOP_BY_CATEGORY,
  categories,
  categoryPath,
  money,
  productColor,
  productDesc,
  productDetail,
  productFitScale,
  productName,
  type Product,
} from './collection'
import { CatalogState, ShopifySetupNotice } from './components/ShopifySetup'
import { useStore } from './main'
import {
  availableSizes,
  availableSizesForColor,
  colorValues,
  findVariant,
  isSelectionAvailable,
  swatchHexFor,
} from './shopify/map'
import { useCatalog } from './shopify/catalog'
import { useI18n } from './utils/i18n'
import { Icon, ProductShot } from './ui'

export function Shop() {
  const { category = 'all' } = useParams()
  const { lang, t } = useI18n()
  const { status, categoryProducts } = useCatalog()
  const { openQuickView } = useStore()
  const [size, setSize] = useState('all')
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')

  const key = (category || 'all').toLowerCase()
  const active = categories.find((c) => c.key === key)
  const label = active ? (lang === 'ar' ? active.labelAr : active.label) : category

  const base = categoryProducts(category)
  const sizesAvailable = useMemo(() => {
    const set = new Set<string>()
    for (const p of base) for (const s of p.sizes) set.add(s)
    return Array.from(set)
  }, [base])

  const pieces = useMemo(() => {
    let list = base.filter((p) => size === 'all' || p.sizes.includes(size))
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [base, size, sort])

  useEffect(() => {
    if (size !== 'all' && !sizesAvailable.includes(size)) setSize('all')
  }, [sizesAvailable, size])

  return (
    <section className="shop-page">
      <div className="page-head">
        <p className="kicker">
          {key === 'all'
            ? t('ALL PIECES', 'كل القطع')
            : key === 'drop-01'
              ? 'DROP 01 · FW26/27'
              : t('SHOP BY CATEGORY', 'تسوّق حسب القسم')}
        </p>
        <h1>{label}</h1>
        <p className="lede">
          {t(
            'Live from the NERVE Shopify store. Prices in EGP, shipping calculated at checkout.',
            'مباشر من متجر نيرف على Shopify. الأسعار بالجنيه المصري والشحن بيتحسب عند الدفع.',
          )}
        </p>
      </div>

      <div className="shop-cats" aria-label={t('Categories', 'الأقسام')}>
        {categories.map((c) => (
          <Link key={c.key} to={c.path} className={c.key === key ? 'active' : undefined}>
            {lang === 'ar' ? c.labelAr : c.label}
          </Link>
        ))}
      </div>

      {status !== 'ready' ? (
        <CatalogState />
      ) : (
        <>
          {base.length > 0 && (
            <div className="shop-tools">
              {sizesAvailable.length > 1 && (
                <div className="size-filter" role="group" aria-label={t('Filter by size', 'فلترة بالمقاس')}>
                  <button
                    type="button"
                    className={size === 'all' ? 'active' : undefined}
                    aria-pressed={size === 'all'}
                    onClick={() => setSize('all')}
                  >
                    {t('All sizes', 'كل المقاسات')}
                  </button>
                  {sizesAvailable.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={size === s ? 'active' : undefined}
                      aria-pressed={size === s}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <label className="sort-select">
                <span className="sr-only">{t('Sort', 'ترتيب')}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
                  <option value="featured">{t('Featured', 'المميز')}</option>
                  <option value="low">{t('Price: low to high', 'السعر: من الأقل للأعلى')}</option>
                  <option value="high">{t('Price: high to low', 'السعر: من الأعلى للأقل')}</option>
                </select>
              </label>
            </div>
          )}

          {pieces.length === 0 ? (
            <div className="shop-empty">
              <p className="shop-empty-msg">
                {base.length === 0
                  ? t(
                      'No pieces in this category yet. Check back soon or browse all pieces.',
                      'مفيش قطع في القسم ده لسه. ارجع قريباً أو تصفح كل القطع.',
                    )
                  : t('No pieces match this size.', 'مفيش قطع بالمقاس ده.')}
              </p>
              {base.length === 0 && (
                <Link className="underline arrow" to="/shop">
                  {t('Browse all pieces', 'تصفح كل القطع')}
                  <Icon name="upRight" />
                </Link>
              )}
            </div>
          ) : (
            <motion.div className="card-grid" layout>
              {pieces.map((p) => (
                <ProductCard key={p.id} p={p} onQuickView={() => openQuickView(p)} />
              ))}
            </motion.div>
          )}
        </>
      )}
    </section>
  )
}

function ProductCard({ p, onQuickView }: { p: Product; onQuickView: () => void }) {
  const { lang, t } = useI18n()
  const compareAt = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : null
  const soldOut = !p.availableForSale || p.stock === 0
  const lowStock = p.stock > 0 && p.stock <= 5

  return (
    <motion.article
      className="card"
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <Link to={'/product/' + p.handle} className="card-media" aria-label={productName(p, lang)}>
        <ProductShot p={p} />
        <div className="card-tags">
          {p.drop01 && <span className="tag">DROP 01</span>}
          {lowStock && (
            <span className="tag low">
              {t('Only ' + p.stock + ' left', 'متبقي ' + p.stock + ' فقط')}
            </span>
          )}
          {compareAt && (
            <span className="tag sale">
              {t('SAVE ' + money(compareAt - p.price, lang), 'وفر ' + money(compareAt - p.price, lang))}
            </span>
          )}
        </div>
        {soldOut && <span className="sold-out-badge">{t('Sold out', 'نفدت الكمية')}</span>}
      </Link>
      <div className="card-info">
        <div>
          <h3>
            <Link to={'/product/' + p.handle}>{productName(p, lang)}</Link>
          </h3>
          <p>
            {productColor(p, lang)} · {p.category}
          </p>
        </div>
        <div className="card-price">
          <strong className="tabular">{money(p.price, lang)}</strong>
          {compareAt && <s className="card-compare tabular">{money(compareAt, lang)}</s>}
        </div>
      </div>
      <button
        type="button"
        className="card-quick"
        disabled={soldOut}
        onClick={onQuickView}
      >
        {soldOut ? t('Sold out', 'نفدت الكمية') : t('Quick view', 'نظرة سريعة')}
      </button>
    </motion.article>
  )
}

export function ProductPage() {
  const { handle } = useParams()
  const { status, productByHandle } = useCatalog()
  const { t } = useI18n()
  const product = handle ? productByHandle(handle) : undefined

  if (status !== 'ready') {
    return (
      <section className="product-page product-page-state">
        <CatalogState />
      </section>
    )
  }

  if (!product) {
    return (
      <section className="product-page product-page-state">
        <div className="page-head">
          <p className="kicker">{t('PRODUCT NOT FOUND', 'المنتج غير موجود')}</p>
          <h1>{t('This piece is not in the shop.', 'القطعة دي مش موجودة في المتجر.')}</h1>
          <p className="lede">
            {t(
              'It may have been removed or the link is out of date.',
              'من المحتمل إنها اتشالت أو اللينك قديم.',
            )}
          </p>
          <Link className="solid" to="/shop">
            {t('Back to shop', 'الرجوع للمتجر')}
          </Link>
        </div>
      </section>
    )
  }

  return <ProductView key={product.handle} p={product} />
}

function ProductView({ p }: { p: Product }) {
  const { lang, t } = useI18n()
  const { add, openQuickView, cartBusy } = useStore()
  const catalog = useCatalog()
  const [view, setView] = useState<'studio' | 'model'>('studio')
  const [activeImg, setActiveImg] = useState(0)
  const [fitOpen, setFitOpen] = useState(false)
  const descRef = useRef<HTMLDivElement>(null)

  const colors = colorValues(p)
  const [color, setColor] = useState(() => {
    const firstAvailable = colors.find((c) => availableSizesForColor(p, c).length > 0)
    return firstAvailable ?? colors[0] ?? ''
  })
  const validSizes = color ? availableSizesForColor(p, color) : availableSizes(p)
  const [size, setSize] = useState(() => {
    const firstAvailable = colors.find((c) => availableSizesForColor(p, c).length > 0)
    const list = firstAvailable ? availableSizesForColor(p, firstAvailable) : availableSizes(p)
    return list.length === 1 ? list[0] : ''
  })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (validSizes.length === 1 && !size) setSize(validSizes[0])
    if (size && !validSizes.includes(size)) {
      setSize(validSizes.length === 1 ? validSizes[0] : '')
    }
  }, [validSizes, size])

  const soldOut = p.stock === 0 || !p.availableForSale || validSizes.length === 0
  const lowStock = p.stock > 0 && p.stock <= 5
  const compareAt = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : null
  const detail = productDetail(p, lang)
  const hasDetail = detail && detail !== productDesc(p, lang)
  const selectedVariant = findVariant(p, { color: color || undefined, size: size || undefined })
  const chosenPrice = selectedVariant?.price ?? p.price
  const chosenCompare =
    selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > chosenPrice
      ? selectedVariant.compareAtPrice
      : null
  const fitScale = productFitScale(p)

  const related = useMemo(() => {
    const pool = catalog.products.filter(
      (item) => item.handle.toLowerCase() !== p.handle.toLowerCase(),
    )
    const sameCategory = pool.filter((item) => item.category === p.category)
    const sameLine = pool.filter((item) => item.line === p.line && item.category !== p.category)
    return [...sameCategory, ...sameLine, ...pool].filter(
      (item, index, all) => all.findIndex((x) => x.handle === item.handle) === index,
    ).slice(0, 4)
  }, [catalog.products, p.category, p.handle, p.line])

  function pickColor(next: string) {
    setColor(next)
    const sizes = availableSizesForColor(p, next)
    if (!sizes.includes(size)) setSize(sizes.length === 1 ? sizes[0] : '')
    setError(null)
  }

  function addToBag() {
    if (soldOut) return
    if (p.sizes.length > 1 && !size) {
      setError(t('Select a size first.', 'اختر المقاس الأول.'))
      return
    }
    if (!isSelectionAvailable(p, { color: color || undefined, size: size || undefined })) {
      setError(t('This option is sold out. Try another size or colour.', 'الاختيار ده نفد. جرّب مقاس أو لون تاني.'))
      return
    }
    add(p, size || p.sizes[0], color || undefined)
  }

  function openFit() {
    setFitOpen(true)
  }

  const images = p.images
  const current = images[activeImg]

  return (
    <section className="product-page">
      <div className="gallery">
        <div className="stage">
          {current ? (
            <motion.img
              key={current.url + activeImg}
              src={current.url}
              alt={current.altText || productName(p, lang)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            />
          ) : (
            <ProductShot p={p} eager />
          )}
          <div className="badges">
            {p.drop01 && <span className="tag">DROP 01</span>}
            {lowStock && (
              <span className="tag low">
                {t('Only ' + p.stock + ' left', 'متبقي ' + p.stock + ' فقط')}
              </span>
            )}
            {compareAt && (
              <span className="tag sale">
                {t('SAVE ' + money(compareAt - p.price, lang), 'وفر ' + money(compareAt - p.price, lang))}
              </span>
            )}
          </div>
          {images.length > 0 && (
            <div className="view-toggle" role="group" aria-label={t('Image view', 'طريقة العرض')}>
              <button
                type="button"
                aria-pressed={view === 'studio'}
                onClick={() => {
                  setView('studio')
                  setActiveImg(0)
                }}
              >
                {t('Studio', 'ستوديو')}
              </button>
              <button
                type="button"
                aria-pressed={view === 'model'}
                onClick={() => {
                  setView('model')
                  setActiveImg(images.length > 1 ? 1 : 0)
                }}
              >
                {t('On model', 'على الموديل')}
              </button>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="thumbs" role="group" aria-label={t('Product images', 'صور المنتج')}>
            {images.map((image, index) => (
              <button
                key={image.url + index}
                type="button"
                className={activeImg === index ? 'active' : undefined}
                aria-label={t('Show image ', 'اعرض صورة ') + (index + 1)}
                onClick={() => setActiveImg(index)}
              >
                <img src={image.url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="details">
        <div className="crumb">
          <Link to="/shop">{t('Shop', 'المتجر')}</Link>
          <span>/</span>
          <Link to={categoryPath(p.category)}>{p.category}</Link>
          <span>/</span>
          <span>{productName(p, lang)}</span>
        </div>

        <p className="kicker">
          {p.drop01 ? 'DROP 01 · FW26/27' : p.line === 'Women' ? t('WOMEN', 'حريمي') : t('MEN', 'رجالي')}
        </p>
        <h1>{productName(p, lang)}</h1>

        <div className="price-row">
          <strong className="price tabular">{money(chosenPrice, lang)}</strong>
          {chosenCompare && <s className="price-compare tabular">{money(chosenCompare, lang)}</s>}
          {p.productType && <span className="muted">{p.productType}</span>}
        </div>

        <p className="desc">{productDesc(p, lang)}</p>

        {colors.length > 0 && (
          <div className="option-block">
            <div className="row">
              <span className="option-label">{t('Colour', 'اللون')}</span>
              <span className="muted">{color || productColor(p, lang)}</span>
            </div>
            <div className="swatch-row">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={'swatch' + (color === c ? ' active' : undefined)}
                  style={{ background: swatchHexFor(c) }}
                  aria-label={c}
                  aria-pressed={color === c}
                  title={c}
                  onClick={() => pickColor(c)}
                />
              ))}
            </div>
          </div>
        )}

        {p.sizes.length > 1 && (
          <div className="option-block">
            <div className="row">
              <span className="option-label">{t('Size', 'المقاس')}</span>
              <button type="button" className="size-finder-link underline" onClick={openFit}>
                {t('Find my size', 'ساعدني أختار مقاسي')}
              </button>
            </div>
            <div className="sizes" role="group" aria-label={t('Size', 'المقاس')}>
              {p.sizes.map((s) => {
                const available = validSizes.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={soldOut || !available}
                    aria-pressed={size === s}
                    title={available ? undefined : t('Sold out', 'نفد الكمية')}
                    onClick={() => {
                      setSize(s)
                      setError(null)
                    }}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <div className="buy-row">
          <button type="button" className="solid" disabled={soldOut || cartBusy} onClick={addToBag}>
            {soldOut
              ? t('Sold out', 'نفدت الكمية')
              : cartBusy
                ? t('Adding…', 'جاري الإضافة…')
                : t('Add to bag', 'أضف للشنطة')}
          </button>
          <button
            type="button"
            className="outline-btn"
            disabled={soldOut}
            onClick={() => openQuickView(p)}
          >
            <Icon name="upRight" />
            {t('Quick view', 'نظرة سريعة')}
          </button>
        </div>

        <ul className="perks">
          <li>{t('Cash on delivery: open & inspect before paying', 'الدفع عند الاستلام: افتح وعاين قبل ما تدفع')}</li>
          <li>{t('Card / InstaPay / wallet options at Shopify checkout', 'كارت / إنستاباي / محافظ عند الدفع على Shopify')}</li>
          <li>{t('Ships to all 27 governorates with Bosta & Mylerz (1–4 days)', 'شحن لكل الـ 27 محافظة مع بوسطة ومايلرز (1–4 أيام)')}</li>
          <li>{t('14-day exchange and return on unworn pieces with tags', 'استبدال واسترجاع خلال 14 يوم للقطع غير المستخدمة بالتاج')}</li>
        </ul>

        <div className="accordion">
          <div className="acc-item">
            <button
              type="button"
              aria-expanded={fitOpen}
              onClick={() => setFitOpen((v) => !v)}
            >
              <span>{t('Fit & sizing', 'المقاس والقَصّة')}</span>
              <Icon name={fitOpen ? 'minus' : 'plus'} />
            </button>
            {fitOpen && (
              <div className="acc-body">
                {fitScale ? (
                  <>
                    <p className="muted">
                      {fitScale >= 4
                        ? t('Relaxed, boxy fit. Between sizes? Size down for a cleaner line.', 'قَصّة مريحة وواسعة. بين مقاسين؟ اختار الأصغر للبس مظبوط.')
                        : t('True to size with a comfortable drape. Take your usual size.', 'المقاس مظبوط وواسع شوية. خد مقاسك المعتاد.'))
                    </p>
                    <div className="fit-scale" aria-label={t('Fit scale', 'مقياس القَصّة')}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={n <= fitScale ? 'on' : undefined} />
                      ))}
                      <small>{t('Slim → Oversized', 'ضيق ← واسع')}</small>
                    </div>
                  </>
                ) : (
                  <p className="muted">{t('One size piece. Check the measurements table in the footer.', 'قطعة بمقاس واحد. راجع جدول المقاسات في الفوتر.')}</p>
                )}
              </div>
            )}
          </div>

          <div className="acc-item">
            <button
              type="button"
              aria-expanded={true}
              onClick={() => descRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            >
              <span>{t('Details & care', 'التفاصيل والعناية')}</span>
              <Icon name="plus" />
            </button>
            <div className="acc-body" ref={descRef}>
              <p className="muted">{hasDetail ? detail : productDesc(p, lang)}</p>
              <p className="muted">
                {t(
                  'Cold wash inside out. Do not tumble dry. Iron on low heat.',
                  'غسيل بمية باردة مقلوب. ممنوع المجفف. كوي على حرارة منخفضة.',
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <div className="row related-head">
            <h2>{t('Complete the look', 'كمّل اللوك')}</h2>
            <Link to="/shop" className="arrow">
              {t('All pieces', 'كل القطع')}
              <Icon name="upRight" />
            </Link>
          </div>
          <div className="card-grid">
            {related.map((item) => (
              <ProductCard key={item.id} p={item} onQuickView={() => openQuickView(item)} />
            ))}
          </div>
        </div>
      )}

      {fitOpen && (
        <FitModal
          product={p}
          onClose={() => setFitOpen(false)}
          onSelectSize={(nextSize, nextColor) => {
            if (nextColor && colors.includes(nextColor)) setColor(nextColor)
            setSize(nextSize)
            setError(null)
            setFitOpen(false)
          }}
        />
      )}
    </section>
  )
}

function FitModal({
  product,
  onClose,
  onSelectSize,
}: {
  product: Product
  onClose: () => void
  onSelectSize: (size: string, color?: string) => void
}) {
  const { lang, t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [height, setHeight] = useState(175)
  const [weight, setWeight] = useState(72)
  const [fit, setFit] = useState<'slim' | 'regular' | 'oversized'>('regular')

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const index = (weight - 50) * 0.1 + (height - 160) * 0.045 + (fit === 'slim' ? -0.7 : fit === 'oversized' ? 0.85 : 0)
  const standard: ('XS' | 'S' | 'M' | 'L' | 'XL')[] = ['XS', 'S', 'M', 'L', 'XL']
  const recommended = index < 0.7 ? 'XS' : index < 1.85 ? 'S' : index < 3.15 ? 'M' : index < 4.45 ? 'L' : 'XL'
  const size = standard.find((s) => s === recommended && availableSizes(product).includes(s)) ?? availableSizes(product)[0] ?? product.sizes[0]

  return (
    <dialog
      ref={ref}
      className="center-modal fit-modal"
      aria-labelledby="fit-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-shell">
        <div className="drawer-title row">
          <h2 id="fit-title">{t('Find your size', 'ساعدني أختار مقاسي')}</h2>
          <button type="button" aria-label={t('Close', 'إغلاق')} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {availableSizes(product).length === 0 ? (
          <p className="muted">{t('This piece is sold out in all sizes.', 'القطعة دي نفدت في كل المقاسات.')}</p>
        ) : (
          <>
            <label className="fit-field">
              <span>
                {t('Height', 'الطول')} <strong className="tabular">{height} cm</strong>
              </span>
              <input type="range" min={150} max={200} value={height} onChange={(e) => setHeight(Number(e.target.value))} />
            </label>
            <label className="fit-field">
              <span>
                {t('Weight', 'الوزن')} <strong className="tabular">{weight} kg</strong>
              </span>
              <input type="range" min={45} max={120} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
            </label>
            <div className="fit-field">
              <span>{t('Fit preference', 'القَصّة المفضلة')}</span>
              <div className="segmented" role="group" aria-label={t('Fit preference', 'القَصّة المفضلة')}>
                {(['slim', 'regular', 'oversized'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={fit === option}
                    onClick={() => setFit(option)}
                  >
                    {option === 'slim'
                      ? t('Slim', 'ضيق')
                      : option === 'regular'
                        ? t('Regular', 'عادي')
                        : t('Oversized', 'واسع')}
                  </button>
                ))}
              </div>
            </div>
            <p className="fit-result" role="status">
              {t('Recommended size', 'المقاس المقترح')}: <strong>{size}</strong>
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="solid"
                onClick={() => {
                  const firstColor = colorValues(product).find((c) => availableSizesForColor(product, c).includes(size))
                  onSelectSize(size, firstColor)
                }}
              >
                {t('Select size ' + size, 'اختر مقاس ' + size)}
              </button>
              <button type="button" className="outline-btn" onClick={onClose}>
                {t('Close', 'إغلاق')}
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}

export function Checkout() {
  const { lang, t } = useI18n()
  const { lines, subtotal, total, totalQuantity, discountCodes, checkoutUrl, cartStatus, cartError, refreshCart, cartBusy, changeLine } = useStore()

  const deliveryStates = useMemo(() => {
    const pool = [CAPSULES[0].featuredId, CAPSULES[1].featuredId, CAPSULES[2].featuredId, 'gust', 'drift', 'drop']
    return pool.slice(0, 4)
  }, [])

  if (cartStatus === 'unconfigured') {
    return (
      <section className="checkout-page shopify-checkout">
        <div className="page-head">
          <p className="kicker">CHECKOUT</p>
          <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        </div>
        <ShopifySetupNotice />
      </section>
    )
  }

  if (cartStatus === 'loading' && !lines.length) {
    return (
      <section className="checkout-page shopify-checkout">
        <div className="page-head">
          <p className="kicker">CHECKOUT</p>
          <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        </div>
        <div className="shop-loading" role="status">
          <span className="shop-spinner" aria-hidden="true" />
          <p>{t('Loading your bag…', 'جاري تحميل الشنطة…')}</p>
        </div>
      </section>
    )
  }

  if (cartStatus === 'error' && !lines.length) {
    return (
      <section className="checkout-page shopify-checkout">
        <div className="page-head">
          <p className="kicker">CHECKOUT</p>
          <h1>{t('Checkout', 'إتمام الطلب')}</h1>
        </div>
        <div className="shop-setup shop-error" role="alert">
          <p className="shop-setup-kicker">{t('Shopify request failed', 'تعذّر الاتصال بـ Shopify')}</p>
          <h2>{t('We could not load your bag right now.', 'مش قادرين نحمّل الشنطة حالياً.')}</h2>
          {cartError && <p className="shop-setup-lead">{cartError}</p>}
          <button type="button" className="solid" onClick={refreshCart}>
            {t('Try again', 'حاول تاني')}
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="checkout-page shopify-checkout">
      <div className="page-head">
        <p className="kicker">{t('CHECKOUT', 'إتمام الطلب')}</p>
        <h1>{t('Your bag', 'شنطتك')}</h1>
        <p className="lede">
          {t(
            'Review your pieces, then continue to the secure Shopify checkout.',
            'راجع قطعك، وبعدين كمّل على صفحة الدفع الآمنة بتاعة Shopify.',
          )}
        </p>
      </div>

      {!lines.length ? (
        <div className="checkout-redirect">
          <h2>{t('Your bag is empty.', 'شنطتك فاضية.')}</h2>
          <p className="muted">
            {t('Add a piece first, then come back here to check out.', 'ضيف قطعة الأول، وبعدين ارجع هنا لإتمام الطلب.')}
          </p>
          <Link to="/shop" className="solid checkout-shopify-btn">
            {t('Shop all pieces', 'تصفح كل القطع')}
          </Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div className="checkout-form">
            <div className="bag-lines">
              {lines.map((line) => (
                <div key={line.id} className="line">
                  {line.image ? (
                    <img className="flat" src={line.image} alt={line.product ? productName(line.product, lang) : line.title} loading="lazy" />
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
                    <button type="button" className="underline" disabled={cartBusy} onClick={() => changeLine(line.id, 0)}>
                      {t('Remove', 'حذف')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="summary checkout-summary">
            <h3>{t('Order summary', 'ملخص الطلب')}</h3>
            <div className="row">
              <span className="muted">{t('Items', 'القطع')}</span>
              <span className="tabular">{totalQuantity}</span>
            </div>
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
            <div className="row total">
              <strong>{t('Total', 'الإجمالي')}</strong>
              <strong className="tabular">{money(total, lang)}</strong>
            </div>
            {checkoutUrl ? (
              <a className="solid checkout-shopify-btn" href={checkoutUrl}>
                {cartBusy
                  ? t('Updating bag…', 'جاري تحديث الشنطة…')
                  : t('Continue to Shopify checkout', 'كمّل على صفحة الدفع في Shopify')}
              </a>
            ) : (
              <button type="button" className="solid checkout-shopify-btn" disabled>
                {t('Checkout unavailable', 'الدفع مش متاح')}
              </button>
            )}
            <p className="muted checkout-note">
              {t(
                'Secure payment, discount codes and shipping are handled by Shopify. Card, InstaPay and cash on delivery (open & inspect) options appear there.',
                'الدفع الآمن وأكواد الخصم والشحن بيتظبطوا على Shopify. فيزا وإنستاباي والدفع عند الاستلام (افتح وعاين) بيظهروا هناك.',
              )}
            </p>
            <Link className="underline checkout-continue" to="/shop">
              {t('Continue shopping', 'كمّل تسوّق')}
            </Link>
          </aside>
        </div>
      )}

      <div className="checkout-reassure">
        <div>
          <strong>{t('Open & inspect', 'افتح وعاين')}</strong>
          <span>{t('Cash on delivery available at Shopify checkout', 'الدفع عند الاستلام متاح عند الدفع على Shopify')}</span>
        </div>
        <div>
          <strong>{t('27 governorates', '27 محافظة')}</strong>
          <span>{t('Bosta & Mylerz delivery in 1–4 business days', 'توصيل بوسطة ومايلرز خلال 1–4 أيام عمل')}</span>
        </div>
        <div>
          <strong>{t('14-day exchange', 'استبدال 14 يوم')}</strong>
          <span>{t('Unworn pieces with tags', 'للقطع غير المستخدمة بالتاج')}</span>
        </div>
      </div>

      {deliveryStates.length === 0 && null}
    </section>
  )
}
