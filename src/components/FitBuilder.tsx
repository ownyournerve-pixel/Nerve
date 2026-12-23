import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { money, productColor, productName } from '../collection'
import { useCatalog } from '../shopify/catalog'
import { availableSizes, isSizeAvailable } from '../shopify/map'
import { useStore } from '../main'
import { useI18n } from '../utils/i18n'
import { Flat, Icon, Photo } from '../ui'
import { EASE_EDITORIAL } from './MotionFX'
import { CatalogState } from './ShopifySetup'

const SAVED_KEY = 'nerve.saved_fits.v1'

type SavedFit = {
  id: string
  topId: string
  bottomId: string
  accId: string
  label: string
}

const FIT_PRESETS = [
  {
    id: 'night-transit',
    en: 'Night Transit',
    ar: 'ترانزيت الليل',
    topId: 'gust',
    bottomId: 'line',
    accId: 'shade-glasses',
  },
  {
    id: 'ring-road',
    en: 'Ring Road Utility',
    ar: 'أدوات الطريق',
    topId: 'bank',
    bottomId: 'drift',
    accId: 'pilot',
  },
  {
    id: 'downtown-core',
    en: 'Downtown Core',
    ar: 'وسط البلد الأساسي',
    topId: 'drop',
    bottomId: 'pleat',
    accId: 'fold',
  },
  {
    id: 'studio-contrast',
    en: 'Cairo Leather',
    ar: 'جلد القاهرة',
    topId: 'dusk',
    bottomId: 'cut',
    accId: 'tide',
  },
] as const

function loadSavedFits(): SavedFit[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]')
    return Array.isArray(raw) ? raw.slice(0, 8) : []
  } catch {
    return []
  }
}

export function FitBuilder() {
  const { lang, t } = useI18n()
  const { addMany, showToast } = useStore()
  const catalog = useCatalog()
  const products = catalog.products

  const tops = useMemo(() => {
    const match = products.filter(
      (p) =>
        (p.category === 'hoodies' || p.category === 'knitwear' || p.category === 'tees') &&
        p.availableForSale,
    )
    return match.length ? match : products
  }, [products])
  const bottoms = useMemo(() => {
    const match = products.filter((p) => p.category === 'cargos' && p.availableForSale)
    return match.length ? match : products
  }, [products])
  const accs = useMemo(() => {
    const match = products.filter((p) => p.category === 'accessories' && p.availableForSale)
    return match.length ? match : products
  }, [products])

  const [topIdx, setTopIdx] = useState(0)
  const [bottomIdx, setBottomIdx] = useState(0)
  const [accIdx, setAccIdx] = useState(0)
  const [topDir, setTopDir] = useState(1)
  const [bottomDir, setBottomDir] = useState(1)
  const [accDir, setAccDir] = useState(1)

  const [topSize, setTopSize] = useState('M')
  const [bottomSize, setBottomSize] = useState('M')
  const [savedFits, setSavedFits] = useState<SavedFit[]>(loadSavedFits)

  if (catalog.status !== 'ready') {
    return (
      <div className="fit-room">
        <div className="fit-room-head row">
          <div>
            <p className="section-kicker">{t('Interactive Cairo Closet', 'الدولاب الرقمي التفاعلي · نيرف')}</p>
            <h1>{t('NERVE Fit Room', 'غرفة تنسيق الأطقم')}</h1>
          </div>
        </div>
        <CatalogState />
      </div>
    )
  }

  if (!products.length || !tops.length || !bottoms.length || !accs.length) {
    return (
      <div className="fit-room">
        <div className="fit-room-head row">
          <div>
            <p className="section-kicker">{t('Interactive Cairo Closet', 'الدولاب الرقمي التفاعلي · نيرف')}</p>
            <h1>{t('NERVE Fit Room', 'غرفة تنسيق الأطقم')}</h1>
          </div>
        </div>
        <div className="empty">
          <p>
            {products.length === 0
              ? t(
                  'No products are published to the Shopify Headless channel yet. Publish your products to the Headless channel to show them in the Fit Room.',
                  'مفيش منتجات منشورة على قناة Headless في Shopify لسه. انشر المنتجات على قناة Headless عشان تظهر في غرفة التنسيق.',
                )
              : t(
                  'The Fit Room opens as soon as products are live in Shopify.',
                  'غرفة التنسيق تفتح أول ما المنتجات تكون متاحة في Shopify.',
                )}
          </p>
          <Link className="underline" to="/shop">
            {t('Browse the shop', 'تصفح المتجر')}
          </Link>
        </div>
      </div>
    )
  }

  const top = tops[topIdx % tops.length]
  const bottom = bottoms[bottomIdx % bottoms.length]
  const acc = accs[accIdx % accs.length]

  const outfitSubtotal = top.price + bottom.price + acc.price
  const availablePresets = FIT_PRESETS.filter(
    (preset) =>
      tops.some((p) => p.id === preset.topId) &&
      bottoms.some((p) => p.id === preset.bottomId) &&
      accs.some((p) => p.id === preset.accId),
  )
  const activePreset = availablePresets.find(
    (p) => p.topId === top.id && p.bottomId === bottom.id && p.accId === acc.id,
  )

  function stepTop(delta: number) {
    setTopDir(delta)
    setTopIdx((i) => (i + delta + tops.length) % tops.length)
  }
  function stepBottom(delta: number) {
    setBottomDir(delta)
    setBottomIdx((i) => (i + delta + bottoms.length) % bottoms.length)
  }
  function stepAcc(delta: number) {
    setAccDir(delta)
    setAccIdx((i) => (i + delta + accs.length) % accs.length)
  }

  function applyLookIds(topId: string, bottomId: string, accId: string, toastLabel?: string) {
    const ti = tops.findIndex((p) => p.id === topId)
    const bi = bottoms.findIndex((p) => p.id === bottomId)
    const ai = accs.findIndex((p) => p.id === accId)
    setTopDir(1)
    setBottomDir(1)
    setAccDir(1)
    if (ti > -1) setTopIdx(ti)
    if (bi > -1) setBottomIdx(bi)
    if (ai > -1) setAccIdx(ai)
    if (toastLabel) showToast(toastLabel)
  }

  function shuffle() {
    const nextTop = Math.floor(Math.random() * tops.length)
    const nextBottom = Math.floor(Math.random() * bottoms.length)
    const nextAcc = Math.floor(Math.random() * accs.length)
    setTopDir(1)
    setBottomDir(-1)
    setAccDir(1)
    setTopIdx(nextTop)
    setBottomIdx(nextBottom)
    setAccIdx(nextAcc)
    showToast(t('New Cairo fit generated', 'تم تجهيز طقم جديد من الدولاب'))
  }

  function saveCurrentFit() {
    const key = [top.id, bottom.id, acc.id].join('-')
    if (savedFits.some((f) => f.id === key)) {
      showToast(t('Already saved in your closet', 'الطقم محفوظ بالفعل في دولابك'))
      return
    }
    const next: SavedFit[] = [
      {
        id: key,
        topId: top.id,
        bottomId: bottom.id,
        accId: acc.id,
        label: productName(top, lang) + ' + ' + productName(bottom, lang),
      },
      ...savedFits,
    ].slice(0, 6)
    setSavedFits(next)
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {}
    showToast(t('Saved fit to your closet', 'تم حفظ الطقم في دولابك'))
  }

  function loadFit(f: SavedFit) {
    applyLookIds(f.topId, f.bottomId, f.accId)
  }

  function removeSavedFit(id: string) {
    const next = savedFits.filter((f) => f.id !== id)
    setSavedFits(next)
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {}
  }

  function addFullFit() {
    const chosenTopSize = isSizeAvailable(top, topSize)
      ? topSize
      : (availableSizes(top)[0] ?? top.sizes[0])
    const chosenBottomSize = isSizeAvailable(bottom, bottomSize)
      ? bottomSize
      : (availableSizes(bottom)[0] ?? bottom.sizes[0])
    const accSize = availableSizes(acc)[0] ?? acc.sizes[0]
    if (!chosenTopSize || !chosenBottomSize || !accSize) {
      showToast(t('This fit has a sold-out piece.', 'في قطعة في الطقم ده نفدت.'))
      return
    }
    addMany(
      [
        { product: top, size: chosenTopSize },
        { product: bottom, size: chosenBottomSize },
        { product: acc, size: accSize },
      ],
      t('Complete 3-piece fit added to bag', 'تمت إضافة الطقم كامل (3 قطع) للشنطة'),
    )
  }

  const slotLabel = (en: string, ar: string, idx: number, len: number, stock: number) => (
    <span className="closet-slot-kicker">
      <span>{t(en, ar)}</span>
      <span className="closet-slot-right">
        {stock <= 5 && (
          <strong className="stock-note low">
            {t(stock + ' left', 'متبقي ' + stock)}
          </strong>
        )}
        <span className="tabular">
          {String(idx + 1).padStart(2, '0')} / {String(len).padStart(2, '0')}
        </span>
      </span>
    </span>
  )

  return (
    <div className="fit-room">
      <div className="fit-room-head row">
        <div>
          <p className="section-kicker">{t('Interactive Cairo Closet', 'الدولاب الرقمي التفاعلي · نيرف')}</p>
          <h1>{t('NERVE Fit Room', 'غرفة تنسيق الأطقم')}</h1>
        </div>
        <div className="fit-head-actions">
          <motion.button
            type="button"
            className="outline-btn fit-shuffle-btn"
            whileTap={{ scale: 0.96 }}
            onClick={shuffle}
          >
            {t('Shuffle fit', 'طقم عشوائي')}
          </motion.button>
          <motion.button
            type="button"
            className="outline-btn fit-shuffle-btn"
            whileTap={{ scale: 0.96 }}
            onClick={saveCurrentFit}
          >
            {t('Save look', 'حفظ الطقم')}
          </motion.button>
        </div>
      </div>

      {availablePresets.length > 0 && (
        <div className="fit-presets" role="group" aria-label={t('Styled Cairo presets', 'أطقم جاهزة من تنسيق الاستوديو')}>
          <span className="muted">{t('Studio looks:', 'أطقم جاهزة:')}</span>
          {availablePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={activePreset?.id === preset.id}
              onClick={() =>
                applyLookIds(
                  preset.topId,
                  preset.bottomId,
                  preset.accId,
                  t('Loaded ' + preset.en, 'تم تحميل طقم ' + preset.ar),
                )
              }
            >
              {t(preset.en, preset.ar)}
            </button>
          ))}
        </div>
      )}

      <div className="fit-room-grid">
        {/* Left: Layered Closet Rack */}
        <section className="closet-rack" aria-label={t('Outfit layers', 'قطع الطقم')}>
          <div className="closet-slot">
            {slotLabel('01 · Top / Outer', '01 · توب / جاكيت', topIdx, tops.length, top.stock)}
            <div className="closet-carousel">
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Previous top', 'التوب السابق')}
                onClick={() => stepTop(-1)}
              >
                <Icon name="left" />
              </button>
              <div className="closet-frame">
                <AnimatePresence mode="wait" custom={topDir}>
                  <motion.div
                    key={top.id}
                    className="closet-item"
                    initial={{ opacity: 0, x: topDir > 0 ? 48 : -48 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: topDir > 0 ? -48 : 48 }}
                    transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                  >
                    <Flat p={top} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Next top', 'التوب التالي')}
                onClick={() => stepTop(1)}
              >
                <Icon name="right" />
              </button>
            </div>
            <div className="closet-meta row">
              <Link to={'/product/' + top.handle} className="underline">
                {productName(top, lang)}
              </Link>
              <span className="tabular">{money(top.price, lang)}</span>
            </div>
          </div>

          <div className="closet-slot">
            {slotLabel('02 · Bottoms', '02 · بنطلون / كارجو', bottomIdx, bottoms.length, bottom.stock)}
            <div className="closet-carousel">
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Previous bottoms', 'البنطلون السابق')}
                onClick={() => stepBottom(-1)}
              >
                <Icon name="left" />
              </button>
              <div className="closet-frame">
                <AnimatePresence mode="wait" custom={bottomDir}>
                  <motion.div
                    key={bottom.id}
                    className="closet-item"
                    initial={{ opacity: 0, x: bottomDir > 0 ? 48 : -48 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: bottomDir > 0 ? -48 : 48 }}
                    transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                  >
                    <Flat p={bottom} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Next bottoms', 'البنطلون التالي')}
                onClick={() => stepBottom(1)}
              >
                <Icon name="right" />
              </button>
            </div>
            <div className="closet-meta row">
              <Link to={'/product/' + bottom.handle} className="underline">
                {productName(bottom, lang)}
              </Link>
              <span className="tabular">{money(bottom.price, lang)}</span>
            </div>
          </div>

          <div className="closet-slot closet-slot-acc">
            {slotLabel('03 · Accessory', '03 · إكسسوار', accIdx, accs.length, acc.stock)}
            <div className="closet-carousel">
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Previous accessory', 'الإكسسوار السابق')}
                onClick={() => stepAcc(-1)}
              >
                <Icon name="left" />
              </button>
              <div className="closet-frame closet-frame-sm">
                <AnimatePresence mode="wait" custom={accDir}>
                  <motion.div
                    key={acc.id}
                    className="closet-item"
                    initial={{ opacity: 0, x: accDir > 0 ? 36 : -36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: accDir > 0 ? -36 : 36 }}
                    transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                  >
                    <Flat p={acc} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <button
                type="button"
                className="closet-arrow"
                aria-label={t('Next accessory', 'الإكسسوار التالي')}
                onClick={() => stepAcc(1)}
              >
                <Icon name="right" />
              </button>
            </div>
            <div className="closet-meta row">
              <Link to={'/product/' + acc.handle} className="underline">
                {productName(acc, lang)}
              </Link>
              <span className="tabular">{money(acc.price, lang)}</span>
            </div>
          </div>
        </section>

        {/* Right: Unified Silhouette Stack, Palette & 1-Click Add */}
        <aside className="fit-summary">
          <div className="fit-stack-preview" aria-label={t('Complete outfit preview', 'معاينة الطقم كامل')}>
            <div className="fit-stack-main">
              <Flat p={top} />
              <Flat p={bottom} />
            </div>
            <div className="fit-stack-acc">
              <Flat p={acc} />
            </div>
          </div>

          <div className="fit-palette">
            <span className="muted">{t('Color harmony', 'تناسق الألوان')}</span>
            <div className="fit-palette-bars" aria-hidden="true">
              <span style={{ background: top.swatchHex }} title={productColor(top, lang)} />
              <span style={{ background: bottom.swatchHex }} title={productColor(bottom, lang)} />
              <span style={{ background: acc.swatchHex }} title={productColor(acc, lang)} />
            </div>
            <p className="fit-palette-names">
              {productColor(top, lang)} · {productColor(bottom, lang)} · {productColor(acc, lang)}
            </p>
          </div>

          <div className="fit-pieces-list">
            {[
              { label: t('Top', 'التوب'), p: top },
              { label: t('Bottoms', 'البنطلون'), p: bottom },
              { label: t('Accessory', 'الإكسسوار'), p: acc },
            ].map(({ label, p }) => (
              <div key={p.id} className="fit-piece-row row">
                <div>
                  <span className="muted">{label}</span>
                  <Link to={'/product/' + p.handle} className="fit-piece-link">
                    <strong>{productName(p, lang)}</strong>
                  </Link>
                </div>
                <span className="tabular">{money(p.price, lang)}</span>
              </div>
            ))}
          </div>

          <div className="fit-sizes">
            <div className="fit-size-pick">
              <span className="muted">{t('Top size', 'مقاس التوب')}</span>
              <div className="sizes">
                {top.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={!isSizeAvailable(top, s)}
                    aria-pressed={topSize === s}
                    onClick={() => setTopSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="fit-size-pick">
              <span className="muted">{t('Bottoms size', 'مقاس البنطلون')}</span>
              <div className="sizes">
                {bottom.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={!isSizeAvailable(bottom, s)}
                    aria-pressed={bottomSize === s}
                    onClick={() => setBottomSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <dl className="summary-totals fit-totals">
            <div>
              <dt>{t('3-piece total', 'إجمالي الـ 3 قطع')}</dt>
              <dd className="tabular">{money(outfitSubtotal, lang)}</dd>
            </div>
            <div>
              <dt>{t('Discounts & shipping', 'الخصومات والشحن')}</dt>
              <dd>{t('Calculated at checkout', 'تتحسب عند الدفع')}</dd>
            </div>
          </dl>

          <motion.button
            type="button"
            className="solid fit-add-all"
            whileTap={{ scale: 0.97 }}
            onClick={addFullFit}
          >
            {t('Add complete fit to bag', 'أضف الطقم كامل للشنطة')}
          </motion.button>

          <p className="muted fit-note">
            {t(
              'All 3 pieces ship together in 1–4 days via Bosta / Mylerz with open-and-inspect COD & 14-day size exchange.',
              'الـ 3 قطع بتتشحن سوا خلال 1–4 أيام مع بوسطة ومايلرز بخدمة المعاينة قبل الدفع واستبدال المقاس خلال 14 يوم.',
            )}
          </p>
        </aside>
      </div>

      {savedFits.length > 0 && (
        <section className="saved-fits">
          <h2>{t('Saved in your closet', 'أطقمك المحفوظة')}</h2>
          <div className="saved-fits-grid">
            {savedFits.map((f) => {
              const tItem = catalog.productByHandle(f.topId)
              const bItem = catalog.productByHandle(f.bottomId)
              const aItem = catalog.productByHandle(f.accId)
              if (!tItem || !bItem || !aItem) return null
              return (
                <article key={f.id} className="saved-fit-card">
                  <button
                    type="button"
                    className="saved-fit-preview"
                    onClick={() => loadFit(f)}
                    aria-label={t('Load saved look', 'عرض الطقم المحفوظ')}
                  >
                    <Flat p={tItem} lazy />
                    <Flat p={bItem} lazy />
                    <Flat p={aItem} lazy />
                  </button>
                  <p className="saved-fit-title">
                    {productName(tItem, lang)} + {productName(bItem, lang)}
                  </p>
                  <div className="row saved-fit-meta">
                    <span className="tabular">{money(tItem.price + bItem.price + aItem.price, lang)}</span>
                    <button
                      type="button"
                      className="underline"
                      onClick={() => removeSavedFit(f.id)}
                    >
                      {t('Remove', 'حذف')}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

export function FitRoomPromoBand() {
  const { t } = useI18n()
  const catalog = useCatalog()
  const preview = catalog.status === 'ready' ? catalog.products.slice(0, 3) : []

  return (
    <section className="fit-teaser wide" id="fit-room">
      <div className="fit-teaser-inner">
        <div className="fit-teaser-copy">
          <p className="section-kicker">{t('Interactive Cairo Closet', 'تجربة الدولاب الرقمي التفاعلي')}</p>
          <h2>{t('Build your Cairo fit.', 'نسّق طقمك قبل ما تشتري.')}</h2>
          <p>
            {t(
              'Mix tops, wide cargos, and accessories on one live rack. Save combinations to your closet and add the complete 3-piece fit in one tap.',
              'بدّل بين التوبات والكارجو والإكسسوارات كأنك فاتح دولابك، احفظ الأطقم اللي عجبتك، وضيف الطقم كامل للشنطة بضغطة واحدة.',
            )}
          </p>
          <Link to="/wardrobe" className="community-cta">
            {t('OPEN FIT ROOM', 'افتح غرفة التنسيق')}
            <Icon name="upRight" />
          </Link>
        </div>

        <Link to="/wardrobe" className="fit-teaser-stack" aria-label={t('Open NERVE Fit Room', 'افتح غرفة تنسيق الأطقم')}>
          {preview.length > 0
            ? preview.map((p) => (
                <div key={p.id} className="fit-teaser-tile">
                  <Flat p={p} lazy />
                </div>
              ))
            : (['sol', 'cobalt', 'pine'] as const).map((frame) => (
                <div key={frame} className="fit-teaser-tile">
                  <Photo frame={frame} sizes="20vw" />
                </div>
              ))}
        </Link>
      </div>
    </section>
  )
}
