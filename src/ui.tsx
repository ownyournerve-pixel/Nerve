import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  money,
  photos,
  productColor,
  productName,
  type Frame,
  type Product,
} from './collection'
import { availableSizes } from './shopify/map'
import { useI18n } from './utils/i18n'

export const ASSET_BASE =
  'https://www.gstatic.com/aistudio/starter-apps/assets/editorial-fashion-store/'

const paths = {
  upRight: 'M3 21 21 3M4 3h17v17',
  right: 'M1 12h21m-9-9 9 9-9 9',
  left: 'M23 12H2m9 9-9-9 9-9',
  up: 'M12 23V2m-9 9 9-9 9 9',
  plus: 'M2 12h20M12 2v20',
  minus: 'M2 12h20',
  close: 'M3 3l18 18M21 3 3 21',
  search: 'M17 17l6 6M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
  menu: 'M1 8h22M1 16h22',
  down: 'm4 8 8 8 8-8',
}
export function Icon({ name, stroke = 1.8 }: { name: keyof typeof paths; stroke?: number }) {
  return (
    <svg
      className={'icon icon-' + name}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      viewBox="0 0 24 24"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Photo({
  frame,
  sizes,
  eager = false,
}: {
  frame: Frame
  sizes: string
  eager?: boolean
}) {
  const [width, height, alt] = photos[frame]
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  if (failed)
    return (
      <span className="photo-error" role="img" aria-label={alt}>
        Photograph unavailable
      </span>
    )
  const base = ASSET_BASE + frame
  return (
    <img
      aria-busy={loading}
      onLoad={() => setLoading(false)}
      onError={() => setFailed(true)}
      src={base + '.webp'}
      srcSet={base + '-sm.webp 640w, ' + base + '.webp ' + width + 'w'}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      crossOrigin="anonymous"
      draggable="false"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  )
}

export function Wordmark() {
  return <img className="wordmark" src="/nerve.svg" alt="NERVE" width="1120" height="200" />
}

export function ProductShot({
  p,
  index = 0,
  lazy = false,
  eager = false,
  className,
}: {
  p: Product
  index?: number
  lazy?: boolean
  eager?: boolean
  className?: string
}) {
  const { lang } = useI18n()
  const [failed, setFailed] = useState(false)
  const image = p.images[index] ?? p.images[0]
  const [fallbackWidth, fallbackHeight] = photos.sol
  if (!image || failed) {
    return (
      <span
        className={'product-no-image' + (className ? ' ' + className : '')}
        role="img"
        aria-label={productColor(p, lang) + ' ' + productName(p, lang)}
      >
        <img src="/mark.svg" alt="" width="44" height="40" />
      </span>
    )
  }
  return (
    <img
      className={className ?? 'flat'}
      loading={eager ? 'eager' : lazy ? 'lazy' : 'eager'}
      onError={() => setFailed(true)}
      src={image.url}
      width={image.width ?? fallbackWidth}
      height={image.height ?? fallbackHeight}
      alt={image.altText || productColor(p, lang) + ' ' + productName(p, lang)}
      draggable="false"
    />
  )
}

export function Flat({ p, lazy = false }: { p: Product; lazy?: boolean }) {
  return <ProductShot p={p} lazy={lazy} />
}

export function Card({
  p,
  viewMode = 'studio',
  onQuickView,
  onQuickAdd,
}: {
  p: Product
  viewMode?: 'studio' | 'model'
  onQuickView?: (p: Product) => void
  onQuickAdd?: (p: Product, size: string) => void
}) {
  const { lang, t } = useI18n()
  const [slide, setSlide] = useState<'studio' | 'model' | null>(null)
  const hasSecondImage = p.images.length > 1
  const showingModel = hasSecondImage && (slide ? slide === 'model' : viewMode === 'model')
  const sizes = availableSizes(p)
  const soldOut = p.stock === 0 || !p.availableForSale || sizes.length === 0
  const lowStock = p.stock > 0 && p.stock <= 5
  const compareAt = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : null

  function toggleSlide(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setSlide(showingModel ? 'studio' : 'model')
  }

  return (
    <article
      className={
        'card' +
        (showingModel ? ' model-first' : '') +
        (slide ? ' slide-locked' : '')
      }
    >
      <div className="card-media">
        <Link to={'/product/' + p.handle} className="swapper" aria-label={productName(p, lang)}>
          {showingModel ? (
            <>
              <ProductShot p={p} index={1} lazy />
              <ProductShot p={p} index={0} lazy />
            </>
          ) : (
            <>
              <ProductShot p={p} index={0} lazy />
              {hasSecondImage && <ProductShot p={p} index={1} lazy />}
            </>
          )}
        </Link>

        {(soldOut || lowStock) && (
          <span className={'card-badge ' + (soldOut ? 'is-sold' : 'is-low')}>
            {lowStock && <img src="/mark.svg" alt="" width="12" height="11" className="card-badge-mark" />}
            {soldOut ? t('Sold out', 'نفدت') : t(p.stock + ' left', 'متبقي ' + p.stock)}
          </span>
        )}

        {hasSecondImage && (
          <>
            <div className="card-arrows" aria-label={t('Switch photo view', 'تبديل زاوية الصورة')}>
              <button
                type="button"
                className="card-arrow"
                aria-label={t('Previous view', 'الصورة السابقة')}
                onClick={toggleSlide}
              >
                <Icon name="left" stroke={2} />
              </button>
              <button
                type="button"
                className="card-arrow"
                aria-label={t('Next view', 'الصورة التالية')}
                onClick={toggleSlide}
              >
                <Icon name="right" stroke={2} />
              </button>
            </div>

            <div className="card-dots" aria-hidden="true">
              <i className={!showingModel ? 'active' : undefined} />
              <i className={showingModel ? 'active' : undefined} />
            </div>
          </>
        )}

        <div className="card-actions">
          {!soldOut && onQuickAdd && sizes.length > 1 && (
            <div className="quick-sizes" role="group" aria-label={t('Quick add size', 'إضافة سريعة للمقاس')}>
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    onQuickAdd(p, s)
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {!soldOut && onQuickAdd && p.sizes.length === 1 && (
            <button
              type="button"
              className="quick-view-btn quick-add-one"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onQuickAdd(p, p.sizes[0])
              }}
            >
              {t('+ Add to bag', '+ أضف للشنطة')}
            </button>
          )}
          {onQuickView && (
            <button
              type="button"
              className={'quick-view-btn' + (onQuickAdd && !soldOut ? ' is-secondary' : '')}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onQuickView(p)
              }}
            >
              {t('Quick view', 'معاينة سريعة')}
            </button>
          )}
        </div>
      </div>

      <Link to={'/product/' + p.handle} className="card-caption">
        <span className="card-title">{productName(p, lang)}</span>
        <span className="card-price tabular">
          {money(p.price, lang)}
          {compareAt && <s className="card-compare">{money(compareAt, lang)}</s>}
        </span>
        <span className="muted card-color">{productColor(p, lang)}</span>
      </Link>
    </article>
  )
}

export function Grid({
  items,
  viewMode = 'studio',
  density,
  onQuickView,
  onQuickAdd,
}: {
  items: Product[]
  viewMode?: 'studio' | 'model'
  density?: '4' | '3' | 'large'
  onQuickView?: (p: Product) => void
  onQuickAdd?: (p: Product, size: string) => void
}) {
  const cls =
    density === 'large'
      ? 'grid large-view'
      : density === '3' || (!density && items.length === 3)
        ? 'grid trio'
        : 'grid'

  return (
    <div className={cls}>
      {items.map((p) => (
        <Card
          key={p.id}
          p={p}
          viewMode={viewMode}
          onQuickView={onQuickView}
          onQuickAdd={onQuickAdd}
        />
      ))}
    </div>
  )
}

export function Heading({
  title,
  to,
  children,
}: {
  title: string
  to: string
  children: ReactNode
}) {
  return (
    <div className="section-heading row">
      <h2>{title}</h2>
      <Link className="arrow" to={to}>
        {children}
        <Icon name="upRight" />
      </Link>
    </div>
  )
}

export function Gallery({
  slides,
  label,
  thumbs,
}: {
  slides: ReactNode[]
  label: string
  thumbs?: { label: string; node: ReactNode }[]
}) {
  const { t } = useI18n()
  const [index, set] = useState(0)
  const origin = useRef(0)
  const move = (n: number) => set((i) => (i + n + slides.length) % slides.length)
  return (
    <section
      className="gallery"
      aria-label={label}
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
      onTouchStart={(e) => (origin.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - origin.current
        if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1)
      }}
    >
      <div className="gallery-stage-wrap">
        <div className="stage" aria-live="polite">
          <div className="slide" key={index}>
            {slides[index]}
          </div>
        </div>
        <div className="gallery-nav">
          <button type="button" aria-label={t('Previous image', 'الصورة السابقة')} onClick={() => move(-1)}>
            <Icon name="left" />
          </button>
          <span>
            0{index + 1} / 0{slides.length}
          </span>
          <button type="button" aria-label={t('Next image', 'الصورة التالية')} onClick={() => move(1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>

      {thumbs && thumbs.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label={t('Gallery views', 'زوايا العرض')}>
          {thumbs.map((thumb, i) => (
            <button
              key={thumb.label}
              type="button"
              className="gallery-thumb"
              aria-pressed={index === i}
              aria-label={thumb.label}
              onClick={() => set(i)}
            >
              <span className="gallery-thumb-media">{thumb.node}</span>
              <span className="gallery-thumb-label">{thumb.label}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
