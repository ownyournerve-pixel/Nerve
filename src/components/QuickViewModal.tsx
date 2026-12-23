import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { money, productColor, productDesc, productName, type Product } from '../collection'
import {
  availableSizes,
  availableSizesForColor,
  colorValues,
  isSelectionAvailable,
  swatchHexFor,
} from '../shopify/map'
import { useDrawerMotion } from '../motion'
import { useI18n } from '../utils/i18n'
import { Icon, ProductShot } from '../ui'

export function QuickViewModal({
  item,
  onClose,
  onAdd,
}: {
  item: Product | null
  onClose: () => void
  onAdd: (p: Product, size: string, color?: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { lang, t } = useI18n()
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [error, setError] = useState(false)
  const [view, setView] = useState<'studio' | 'model'>('studio')

  useDrawerMotion(ref, 'center')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (item) {
      const colors = colorValues(item)
      const firstColor =
        colors.find((candidate) => availableSizesForColor(item, candidate).length > 0) ??
        colors[0] ??
        ''
      const sizes = firstColor ? availableSizesForColor(item, firstColor) : availableSizes(item)
      setColor(firstColor)
      setSize(sizes.length === 1 ? sizes[0] : '')
      setError(false)
      setView('studio')
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [item])

  if (!item) return null
  const product = item

  const colors = colorValues(product)
  const validSizes = color ? availableSizesForColor(product, color) : availableSizes(product)
  const soldOut = product.stock === 0 || !product.availableForSale || validSizes.length === 0
  const lowStock = product.stock > 0 && product.stock <= 5
  const compareAt =
    product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null
  const hasSecondImage = product.images.length > 1

  function pickColor(next: string) {
    setColor(next)
    const nextSizes = availableSizesForColor(product, next)
    if (size && !nextSizes.includes(size)) {
      setSize(nextSizes.length === 1 ? nextSizes[0] : '')
      setError(false)
    }
  }

  function submit() {
    if (soldOut) return
    if (product.sizes.length > 1 && !size) {
      setError(true)
      return
    }
    if (!isSelectionAvailable(product, { color: color || undefined, size: size || undefined })) {
      setError(true)
      return
    }
    onAdd(product, size || product.sizes[0], color || undefined)
    onClose()
  }

  return (
    <dialog
      ref={ref}
      className="center-modal quick-view-modal"
      aria-labelledby="quick-view-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-shell qv-layout">
        <div className="qv-media">
          <div className="qv-stage">
            <ProductShot
              p={product}
              index={view === 'model' && hasSecondImage ? 1 : 0}
              eager
            />
          </div>
          {hasSecondImage && (
            <div className="view-toggle qv-toggle" role="group" aria-label={t('Image view', 'طريقة العرض')}>
              <button
                type="button"
                aria-pressed={view === 'studio'}
                onClick={() => setView('studio')}
              >
                {t('Studio', 'ستوديو')}
              </button>
              <button
                type="button"
                aria-pressed={view === 'model'}
                onClick={() => setView('model')}
              >
                {t('On model', 'على الموديل')}
              </button>
            </div>
          )}
        </div>

        <div className="qv-body">
          <div className="drawer-title row">
            <span className="muted qv-kicker">
              {product.drop01 ? 'DROP 01 · FW26/27' : product.line === 'Women' ? t('Women', 'حريمي') : t('Men', 'رجالي')}
            </span>
            <button type="button" aria-label={t('Close', 'إغلاق')} onClick={onClose}>
              <Icon name="close" />
            </button>
          </div>

          <h2 id="quick-view-title" className="qv-title">
            {productName(product, lang)}
          </h2>
          <div className="row qv-price-row">
            <strong className="tabular">{money(product.price, lang)}</strong>
            {compareAt && <s className="price-compare tabular">{money(compareAt, lang)}</s>}
            <span className={soldOut ? 'stock-note sold-out' : lowStock ? 'stock-note low' : 'muted'}>
              {soldOut
                ? t('Sold out', 'نفدت الكمية')
                : lowStock
                  ? t('Only ' + product.stock + ' left', 'متبقي ' + product.stock + ' فقط')
                  : productColor(product, lang)}
            </span>
          </div>

          <p className="qv-desc">{productDesc(product, lang)}</p>

          {colors.length > 0 && (
            <div className="swatches" aria-label={t('Other colors', 'ألوان أخرى')}>
              <span className="muted">{color || productColor(product, lang)}</span>
              {colors.length > 1 && (
                <div className="swatch-row">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={'swatch' + (color === c ? ' active' : '')}
                      style={{ background: swatchHexFor(c) }}
                      aria-label={c}
                      aria-pressed={color === c}
                      title={c}
                      onClick={() => pickColor(c)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {product.sizes.length > 1 && (
            <div className="sizes" role="group" aria-label={t('Size', 'المقاس')}>
              {product.sizes.map((s) => (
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
          )}

          {error && (
            <p className="error" role="alert">
              {t('Select an available size first.', 'اختر مقاس متاح الأول.')}
            </p>
          )}

          <button type="button" className="solid" disabled={soldOut} onClick={submit}>
            {soldOut
              ? t('Sold out', 'نفدت الكمية')
              : t('Add to bag', 'أضف للشنطة')}
          </button>

          <Link className="arrow qv-more" to={'/product/' + product.handle} onClick={onClose}>
            {t('View full details & size finder', 'عرض التفاصيل الكاملة ومساعد المقاس')}
            <Icon name="upRight" />
          </Link>
        </div>
      </div>
    </dialog>
  )
}
