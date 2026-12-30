import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  CAPSULES,
  SHOP_BY_CATEGORY,
  money,
  productColor,
  productName,
  type DropCategory,
  type Frame,
} from './collection'
import { EASE_EDITORIAL, HeroParallax, Reveal } from './components/MotionFX'
import { FitRoomPromoBand } from './components/FitBuilder'
import { CatalogState } from './components/ShopifySetup'
import { useStore } from './main'
import { useCatalog } from './shopify/catalog'
import { useI18n } from './utils/i18n'
import { Flat, Grid, Icon, Photo } from './ui'

const dropTabs: { id: 'all' | DropCategory; en: string; ar: string }[] = [
  { id: 'all', en: 'All', ar: 'الكل' },
  { id: 'hoodies', en: 'Hoodies & Zips', ar: 'هوديز وسوستة' },
  { id: 'tees', en: 'Heavyweight Tees', ar: 'تيشيرتات ثقيلة' },
  { id: 'knitwear', en: 'Knitwear', ar: 'تريكو' },
  { id: 'cargos', en: 'Wide Cargos', ar: 'كارجو واسع' },
]

export function Home() {
  const { lang, t } = useI18n()
  const { openQuickView, openCommunity, add } = useStore()
  const catalog = useCatalog()
  const [activeTab, setActiveTab] = useState<'all' | DropCategory>('all')
  const [capsuleIdx, setCapsuleIdx] = useState(0)

  const dropItems = useMemo(() => {
    const drops = catalog.products.filter((p) => p.drop01)
    const source = drops.length > 0 ? drops : catalog.products
    return source.slice(0, 6)
  }, [catalog.products])
  const visibleDrop =
    activeTab === 'all' ? dropItems : dropItems.filter((p) => p.category === activeTab)

  const capsule = CAPSULES[capsuleIdx]
  const featured =
    catalog.productByHandle(capsule.featuredId) ??
    catalog.products.find((p) => p.category === capsule.category) ??
    dropItems[0]

  const tickerText = [
    t('HOLIDAY EDITION · FW26/27', 'إصدار الكريسماس · شتاء 26/27'),
    t('FROM CAIRO STREETS', 'من شوارع القاهرة'),
    t('CHRISTMAS DROP · 10% OFF WITH NERVE10', 'خصم الكريسماس 10% بكود NERVE10'),
    t('GIFT-READY ORDERS · 27 GOVERNORATES', 'طلبات جاهزة للهدايا · 27 محافظة'),
    t('OPEN & INSPECT BEFORE PAYING', 'افتح وعاين قبل الاستلام'),
    t('CODE: NERVE10 · DROP10 AT CHECKOUT', 'كود: NERVE10 · DROP10 عند الدفع'),
  ]

  return (
    <div className="home">
      <HeroParallax
        className="hero wide"
        ariaLabel={t('DROP 01 FW26/27', 'دروب 01 شتاء 26/27')}
        dataHeaderTone="dark"
        background={
          <>
            <div className="hero-media hero-desktop">
              <Photo frame="duo" sizes="100vw" eager />
            </div>
            <div className="hero-media hero-mobile">
              <Photo frame="pause" sizes="100vw" eager />
            </div>
          </>
        }
      >
        <motion.img
          src="/mark-holiday.svg"
          alt="NERVE"
          width="160"
          height="182"
          className="hero-mark hero-mark-holiday"
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
        />
        <motion.p
          className="hero-kicker"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_EDITORIAL }}
        >
          {t('HOLIDAY EDITION · DROP 01 · FW26/27', 'إصدار الكريسماس · دروب 01 · FW26/27')}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: 0.14, ease: EASE_EDITORIAL }}
        >
          {t('From Cairo Streets', 'من شوارع القاهرة')}
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: EASE_EDITORIAL }}
          whileTap={{ scale: 0.96 }}
        >
          <Link to="/shop/drop-01" className="hero-cta">
            {t('SHOP NOW', 'تسوّق الآن')}
            <Icon name="upRight" />
          </Link>
        </motion.div>
      </HeroParallax>

      <div className="ticker wide" aria-hidden="true" data-header-tone="dark">
        <div className="ticker-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="ticker-group">
              {tickerText.map((item, i) => (
                <span key={dup + '-' + i}>
                  {item}
                  <svg className="ticker-flake" viewBox="0 0 11 11" fill="currentColor" shapeRendering="crispEdges">
                    <rect x="5" y="0" width="1" height="11" />
                    <rect x="0" y="5" width="11" height="1" />
                    <rect x="2" y="2" width="1" height="1" />
                    <rect x="8" y="2" width="1" height="1" />
                    <rect x="2" y="8" width="1" height="1" />
                    <rect x="8" y="8" width="1" height="1" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="holiday-trim wide" aria-hidden="true" data-header-tone="dark" />

      <div className="proof-strip wide" aria-label={t('Store highlights', 'مميزات المتجر')} data-header-tone="light">
        <div>
          <strong className="tabular">{t('27', '27')}</strong>
          <span>{t('Governorates · Bosta & Mylerz', 'محافظة · بوسطة ومايلرز')}</span>
        </div>
        <div>
          <strong className="tabular" dir="ltr">{t('280+ GSM', '280+ GSM')}</strong>
          <span>{t('Heavyweight Egyptian cotton', 'قطن مصري ثقيل')}</span>
        </div>
        <div>
          <strong className="tabular">{t('COD', 'معاينة')}</strong>
          <span>{t('Open & inspect before paying', 'افتح وعاين قبل الدفع')}</span>
        </div>
        <div>
          <strong className="tabular">{t('14 DAYS', '14 يوم')}</strong>
          <span>{t('Easy exchange & returns', 'استبدال واسترجاع سهل')}</span>
        </div>
      </div>

      <section className="drop-section" id="drop-01">
        <Reveal>
          <div className="section-heading row drop-head">
            <div>
              <p className="section-kicker">{t('Autumn / Winter 26·27', 'خريف / شتاء 26·27')}</p>
              <h2>{t('Shop Drop 01', 'تسوّق دروب 01')}</h2>
            </div>
            <Link className="arrow" to="/shop/drop-01">
              {t('View all pieces', 'عرض كل القطع')}
              <Icon name="upRight" />
            </Link>
          </div>
        </Reveal>

        {catalog.status === 'ready' ? (
          <>
            <div className="drop-tabs" role="tablist" aria-label={t('Filter Drop 01', 'تصفية دروب 01')}>
              {dropTabs.map((tab) => {
                const active = activeTab === tab.id
                const label =
                  tab.id === 'all'
                    ? t('All (' + dropItems.length + ')', 'الكل (' + dropItems.length + ')')
                    : t(tab.en, tab.ar)
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    className="drop-tab-btn"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {label}
                    {active && (
                      <motion.span
                        layoutId="drop-tab-indicator"
                        className="tab-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              >
                {visibleDrop.length > 0 ? (
                  <Grid
                    items={visibleDrop}
                    density="3"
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
                      'No pieces in this edit yet. New drops appear here as soon as they are live in Shopify.',
                      'لسه مفيش قطع في القسم ده. أي دروب جديد هيظهر هنا أول ما يكون متاح في Shopify.',
                    )}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          <CatalogState />
        )}
      </section>

      <section className="cat-section" id="categories">
        <Reveal>
          <div className="section-heading row">
            <div>
              <p className="section-kicker">{t('Curated edits', 'أقسام مختارة')}</p>
              <h2>{t('Shop by Category', 'تسوّق حسب القسم')}</h2>
            </div>
            <Link className="arrow" to="/shop">
              {t('Shop all', 'عرض الكل')}
              <Icon name="upRight" />
            </Link>
          </div>
        </Reveal>

        <div className="cat-grid">
          {SHOP_BY_CATEGORY.map((cat, idx) => {
            const count =
              catalog.status === 'ready' ? catalog.categoryProducts(cat.id).length : null
            return (
              <Reveal key={cat.id} delay={idx * 0.06}>
                <Link to={'/shop/' + cat.id} className="cat-card">
                  <div className="cat-media" data-header-tone="dark">
                    <Photo frame={cat.frame} sizes="(max-width:740px) 48vw, 25vw" />
                    <div className="cat-scrim" aria-hidden="true" />
                    <div className="cat-label">
                      <strong>{t(cat.label, cat.labelAr)}</strong>
                      {count !== null && (
                        <span className="tabular">
                          {count} {t('styles', 'قطع')}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      <Reveal>
        <FitRoomPromoBand />
      </Reveal>

      <section className="capsules wide has-holiday-trim" id="capsules" data-header-tone="dark">
        <div className="holiday-trim" aria-hidden="true" data-header-tone="dark" />
        <Reveal>
          <div className="capsules-head row">
            <div>
              <p className="section-kicker">{t('Interactive lookbook', 'كبسولات تفاعلية')}</p>
              <h2>{t('Cairo Capsules', 'كبسولات القاهرة')}</h2>
            </div>
            <div className="capsule-tabs" role="tablist" aria-label={t('Choose capsule', 'اختر الكبسولة')}>
              {CAPSULES.map((c, idx) => {
                const active = capsuleIdx === idx
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    className="capsule-tab-btn"
                    aria-selected={active}
                    onClick={() => setCapsuleIdx(idx)}
                  >
                    {active && (
                      <motion.span
                        layoutId="capsule-active-bg"
                        className="capsule-active-bg"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="capsule-tab-label">
                      <span className="tabular">{c.code}</span> {t(c.title, c.titleAr)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={capsule.id}
            className="capsule-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          >
            <div className="capsule-photo">
              <Photo frame={capsule.frame} sizes="(max-width:900px) 100vw, 62vw" />
            </div>
            <div className="capsule-side">
              <div className="capsule-copy">
                <span className="tabular capsule-num">{capsule.code} / 03</span>
                <h3>{t(capsule.title, capsule.titleAr)}</h3>
                <p>{t(capsule.subtitle, capsule.subtitleAr)}</p>
                <Link to="/lookbook" className="arrow capsule-look">
                  {t('Open full lookbook', 'افتح اللوك بوك الكامل')}
                  <Icon name="upRight" />
                </Link>
              </div>

              {featured ? (
                <article className="capsule-featured">
                  <div className="capsule-feat-img">
                    <Flat p={featured} lazy />
                  </div>
                  <div className="capsule-feat-body">
                    <span className="muted">{t('Featured piece', 'قطعة مميزة')}</span>
                    <strong>{productName(featured, lang)}</strong>
                    <div className="row">
                      <span className="tabular">{money(featured.price, lang)}</span>
                      <span className="muted">{productColor(featured, lang)}</span>
                    </div>
                    <div className="capsule-feat-actions">
                      <motion.button
                        type="button"
                        className="solid"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => openQuickView(featured)}
                      >
                        {t('Quick view', 'معاينة سريعة')}
                      </motion.button>
                      <Link to={'/product/' + featured.handle} className="underline">
                        {t('Details', 'التفاصيل')}
                      </Link>
                    </div>
                  </div>
                </article>
              ) : catalog.status !== 'ready' ? (
                <CatalogState compact />
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="community wide" id="community" data-header-tone="light">
        <div className="community-inner">
          <Reveal className="community-brand">
            <img src="/mark-holiday.svg" alt="NERVE" width="68" height="77" className="community-mark-holiday" />
            <p className="section-kicker">{t('Holiday Gift Pass · Egypt', 'بطاقة هدية الكريسماس · مصر')}</p>
            <h2>{t('Season gifting. Screenshot your code.', 'موسم الهدايا. صوّر كود الكريسماس.')}</h2>
            <p className="community-lead">
              {t(
                'Direct Cairo dispatch with Bosta & Mylerz, open-and-inspect COD across all 27 governorates, and 10% off your holiday order at checkout.',
                'شحن مباشر من القاهرة مع بوسطة ومايلرز، معاينة الشحنة قبل الدفع في الـ 27 محافظة، وخصم 10% على طلب الكريسماس عند الدفع.',
              )}
            </p>
            <motion.button
              type="button"
              className="community-cta"
              whileTap={{ scale: 0.97 }}
              onClick={openCommunity}
            >
              {t('CLAIM HOLIDAY 10% CODE', 'احصل على كود الكريسماس 10%')}
              <Icon name="upRight" />
            </motion.button>
          </Reveal>

          <div className="community-perks">
            {[
              ['01', t('10% Off Drop 01', 'خصم 10% على دروب 01'), t('Use NERVE10 or DROP10 at Shopify checkout.', 'استخدم NERVE10 أو DROP10 عند الدفع على Shopify.')],
              ['02', t('Open & Inspect COD', 'معاينة قبل الاستلام'), t('Check fabric and fit before paying the courier.', 'راجع الخامة والمقاس مع المندوب قبل الدفع.')],
              ['03', t('1–4 Business Days', '1–4 أيام عمل'), t('Shipping options are shown at Shopify checkout.', 'خيارات الشحن بتظهر في صفحة الدفع على Shopify.')],
            ].map(([num, title, desc], idx) => (
              <Reveal key={num} delay={idx * 0.08}>
                <div>
                  <strong className="tabular">{num}</strong>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

const F = ({ f, s, c }: { f: Frame; s: string; c?: string }) => (
  <span className={c}>
    <Photo frame={f} sizes={s} />
  </span>
)

export function Lookbook() {
  const { t } = useI18n()
  return (
    <div className="book">
      <div className="row">
        <h1>{t('Out of Town', 'خارج المدينة')}</h1>
        <p>
          {t('Autumn Winter 26·27', 'خريف شتاء 26·27')}
          <br />
          {t('Past the Ring Road', 'على طريق القاهرة')}
        </p>
      </div>
      <Photo frame="duo" sizes="100vw" eager />
      <div className="spreads">
        <div className="triptych">
          <F f="breeze" s="33vw" />
          <F f="arcade" s="33vw" />
          <F f="stride" s="33vw" />
        </div>
        <div className="noon" id="look-01">
          <div className="noon-copy">
            <p className="book-display">
              {t('Midday glare over nylon and leather.', 'شمس الظهر على النايلون والجلد.')}
            </p>
            <figure>
              <Photo frame="still" sizes="(max-width: 600px) 45vw, 28vw" />
              <figcaption>
                {t(
                  'Dark acetate catching bright Cairo sun across crinkled vermilion nylon.',
                  'نظارة أسيتات سوداء بتعكس شمس القاهرة فوق النايلون الأحمر.',
                )}
              </figcaption>
            </figure>
          </div>
          <Photo frame="pause" sizes="(max-width: 600px) 50vw, 50vw" />
        </div>
        <div className="road" id="look-02">
          <Photo frame="roadside" sizes="100vw" />
          <F f="mirror" s="(max-width: 600px) 48vw, 33vw" c="window" />
          <p className="book-note">
            {t(
              'Heavyweight moss canvas and rust corduroy layered easy for long highway afternoons.',
              'كانفاس زيتي وكوردوروي نحاسي بطبقات مريحة لطرق السفر.',
            )}
          </p>
          <F f="strap" s="(max-width: 600px) 42vw, 25vw" c="cord" />
        </div>
        <div className="grass" id="look-03">
          <Photo frame="meadow" sizes="(max-width: 600px) 100vw, 66vw" />
          <Photo frame="ribbing" sizes="(max-width: 600px) 42vw, 33vw" />
          <p className="book-note">
            {t(
              'Deep vertical wool ribbing catches the wind and anchors wide fluid silhouettes.',
              'ضفائر صوف سميكة بتحافظ على قوامها مع الحركة.',
            )}
          </p>
        </div>
        <div className="return" id="look-04">
          <p className="book-display">
            {t('Built to move before the lights come on.', 'مصممة للحركة قبل ما النور يولّع.')}
          </p>
          <Photo frame="gusts" sizes="(max-width: 600px) 48vw, 42vw" />
        </div>
        <Photo frame="ridgeline" sizes="100vw" />
      </div>
    </div>
  )
}
