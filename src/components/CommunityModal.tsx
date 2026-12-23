import { useEffect, useRef, useState } from 'react'
import { useDrawerMotion } from '../motion'
import { useI18n } from '../utils/i18n'
import { Icon } from '../ui'

const CODES = ['NERVE10', 'DROP10'] as const

export function CommunityModal({
  open,
  activeCode,
  onClose,
  onApplyCode,
}: {
  open: boolean
  activeCode: string
  onClose: () => void
  onApplyCode: (code: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useI18n()
  const [selected, setSelected] = useState<(typeof CODES)[number]>('DROP10')
  const [copied, setCopied] = useState(false)
  const [applied, setApplied] = useState(false)

  useDrawerMotion(ref, 'center')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setCopied(false)
      setApplied(activeCode === selected)
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, activeCode, selected])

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
          <h2 id="community-modal-title">{t('Drop 01 Code', 'كود خصم دروب 01')}</h2>
          <button type="button" aria-label={t('Close', 'إغلاق')} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="promo-card">
          <div className="promo-card-head row">
            <img src="/mark.svg" alt="NERVE" width="44" height="40" className="promo-mark" />
            <span>DROP 01 · FW26/27</span>
          </div>
          <p className="promo-card-sub">
            {t('From Cairo Streets — Screenshot & Save 10%', 'من شوارع القاهرة — اعمل سكرين شوت ووفر 10%')}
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
                  setApplied(activeCode === c)
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="promo-card-meta">
            <span>{t('All 27 governorates · Bosta / Mylerz', 'الـ 27 محافظة · بوسطة / مايلرز')}</span>
            <span>{t('Free shipping over EGP 3,500', 'شحن مجاني فوق 3,500 ج.م')}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="solid"
            onClick={() => {
              onApplyCode(selected)
              setApplied(true)
            }}
          >
            {applied
              ? t(selected + ' applied to bag', 'تم تطبيق ' + selected + ' في الشنطة')
              : t('Apply ' + selected + ' to bag', 'تطبيق ' + selected + ' في الشنطة')}
          </button>
          <button type="button" className="outline-btn" onClick={handleCopy}>
            {copied ? t('Copied ' + selected, 'تم نسخ ' + selected) : t('Copy code', 'نسخ الكود')}
          </button>
        </div>
      </div>
    </dialog>
  )
}
