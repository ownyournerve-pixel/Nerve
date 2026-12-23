import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  money,
  product,
  productColor,
  productDesc,
  productName,
  type Product,
} from '../collection'
import { useDrawerMotion } from '../motion'
import { useI18n } from '../utils/i18n'
import { Flat, Icon, Photo } from '../ui'

export function QuickViewModal({
  item,
  onClose,
  onSelectProduct,
  onAdd,
}: {
  item: Product | null
  onClose: () => void
  onSelectProduct: (p: Product) => void
  onAdd: (p: Product, size: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { lang, t } = useI18n()
  const [size, setSize] = useState('')
  const [error, setError] = useState(false)
  const [view, setView] = useState<'studio' | 'model'>('studio')

  useDrawerMotion(ref, 'center')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (item) {
      setSize(item.sizes.length === 1 ? item.sizes[0] : '')
      setError(false)
      setView('studio')
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [item])

  if (!item) return null

  const soldOut = item.stock === 0
  const lowStock = item.stock > 0 && item.stock <= 5
  const altColors = (item.altColorIds ?? [])
    .map((id) => product(id))
    .filter((x): x is Product => Boolean(x))

  function submit() {
    if (!item || soldOut) return
    if (!size) {
      setError(true)
      return
    }
    onAdd(item, size)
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
            {view === 'studio' ? (
              <Flat p={item} />
            ) : (
              <Photo frame={item.frame} sizes="(max-width:740px) 92vw, 420px" eager />
            )}
          </div>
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
        </div>

        <div className="qv-body">
          <div className="drawer-title row">
            <span className="muted qv-kicker">
              {item.drop01 ? 'DROP 01 · FW26/27' : item.line === 'Women' ? t('Women', 'حريمي') : t('Men', 'رجالي')}
            </span>
            <button type="button" aria-label={t('Close', 'إغلاق')} onClick={onClose}>
              <Icon name="close" />
            </button>
          </div>

          <h2 id="quick-view-title" className="qv-title">
            {productName(item, lang)}
          </h2>
          <div className="row qv-price-row">
            <strong className="tabular">{money(item.price, lang)}</strong>
            <span className={soldOut ? 'stock-note sold-out' : lowStock ? 'stock-note low' : 'muted'}>
              {soldOut
                ? t('Sold out', 'نفدت الكمية')
                : lowStock
                  ? t('Only ' + item.stock + ' left', 'متبقي ' + item.stock + ' فقط')
                  : productColor(item, lang)}
            </span>
          </div>

          <p className="qv-desc">{productDesc(item, lang)}</p>

          {altColors.length > 0 && (
            <div className="swatches" aria-label={t('Other colors', 'ألوان أخرى')}>
              <span className="muted">{productColor(item, lang)}</span>
              <div className="swatch-row">
                <span
                  className="swatch active"
                  style={{ background: item.swatchHex }}
                  role="img"
                  aria-label={productColor(item, lang)}
                  title={productColor(item, lang)}
                />
                {altColors.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    className="swatch"
                    style={{ background: alt.swatchHex }}
                    aria-label={productName(alt, lang) + ' — ' + productColor(alt, lang)}
                    title={productName(alt, lang) + ' · ' + productColor(alt, lang)}
                    onClick={() => onSelectProduct(alt)}
                  />
                ))}
              </div>
            </div>
          )}

          {item.sizes.length > 1 && (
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
          )}

          {error && (
            <p className="error" role="alert">
              {t('Select a size first.', 'اختر المقاس الأول.')}
            </p>
          )}

          <button type="button" className="solid" disabled={soldOut} onClick={submit}>
            {soldOut
              ? t('Sold out', 'نفدت الكمية')
              : t('Add to bag', 'أضف للشنطة')}
          </button>

          <Link className="arrow qv-more" to={'/product/' + item.id} onClick={onClose}>
            {t('View full details & size finder', 'عرض التفاصيل الكاملة ومساعد المقاس')}
            <Icon name="upRight" />
          </Link>
        </div>
      </div>
    </dialog>
  )
}
