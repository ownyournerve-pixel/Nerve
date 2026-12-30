import { useEffect, useRef, useState } from 'react'
import { useDrawerMotion } from '../motion'
import { useI18n } from '../utils/i18n'
import { Icon } from '../ui'

const CODES = ['NERVE10', 'DROP10'] as const

export function CommunityModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useI18n()
  const [selected, setSelected] = useState<(typeof CODES)[number]>('DROP10')
  const [copied, setCopied] = useState(false)

  useDrawerMotion(ref, 'center')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setCopied(false)
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  if (!open) return null

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(selected)
    } catch {
      const tmp = document.createElement('textarea')
      tmp.value = selected
      document.body.append(tmp)
      tmp.select()
      document.execCommand('copy')
      tmp.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <dialog
      ref={ref}
      className="center-modal community-modal"
      aria-labelledby="community-modal-title"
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
          <h2 id="community-modal-title">{t('Holiday Gift Pass', 'بطاقة هدية الكريسماس')}</h2>
          <button type="button" aria-label={t('Close', 'إغلاق')} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="promo-card promo-card-holiday">
          <div className="promo-card-head row">
            <img src="/mark-holiday.svg" alt="NERVE" width="54" height="61" className="promo-mark promo-mark-holiday" />
            <span>{t('HOLIDAY EDIT · FW26/27', 'إصدار الكريسماس · FW26/27')}</span>
          </div>
          <p className="promo-card-sub">
            {t('From Cairo Streets — Christmas Gift Edition · 10% Off', 'من شوارع القاهرة — هدية الكريسماس · خصم 10%')}
          </p>
          <div className="promo-code-display" aria-live="polite">
            <strong>{selected}</strong>
            <span>{t('10% OFF', 'خصم 10%')}</span>
          </div>
          <div className="promo-switch" role="group" aria-label={t('Choose code', 'اختر الكود')}>
            {CODES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={selected === c}
                onClick={() => {
                  setSelected(c)
                  setCopied(false)
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="promo-card-meta">
            <span>{t('All 27 governorates · Bosta / Mylerz', 'الـ 27 محافظة · بوسطة / مايلرز')}</span>
            <span>{t('Enter the code at Shopify checkout', 'استخدم الكود عند الدفع على Shopify')}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="solid" onClick={handleCopy}>
            {copied
              ? t('Copied ' + selected, 'تم نسخ ' + selected)
              : t('Copy code ' + selected, 'انسخ الكود ' + selected)}
          </button>
          <button type="button" className="outline-btn" onClick={onClose}>
            {t('Close', 'إغلاق')}
          </button>
        </div>
      </div>
    </dialog>
  )
}
