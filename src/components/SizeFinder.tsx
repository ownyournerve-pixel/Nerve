import { useState } from 'react'
import { recommendSize, type FitPreference } from '../utils/egypt'
import { useI18n } from '../utils/i18n'

const fits: { id: FitPreference; en: string; ar: string }[] = [
  { id: 'slim', en: 'Slim', ar: 'مضبوط' },
  { id: 'regular', en: 'Regular', ar: 'معتدل' },
  { id: 'oversized', en: 'Oversized', ar: 'أوفر سايز' },
]

export function SizeFinder({
  availableSizes,
  onSelectSize,
}: {
  availableSizes: string[]
  onSelectSize: (size: string) => void
}) {
  const { t } = useI18n()
  const [heightCm, setHeightCm] = useState(176)
  const [weightKg, setWeightKg] = useState(72)
  const [fit, setFit] = useState<FitPreference>('regular')
  const [applied, setApplied] = useState(false)

  const { size } = recommendSize({ heightCm, weightKg, fit })
  const match = availableSizes.includes(size) ? size : availableSizes[0]

  return (
    <div className="size-finder" aria-label={t('Size finder', 'مساعد اختيار المقاس')}>
      <div className="finder-grid">
        <div className="finder-field">
          <div className="row">
            <label htmlFor="sf-height">{t('Height', 'الطول')}</label>
            <strong className="tabular">
              {heightCm} {t('cm', 'سم')}
            </strong>
          </div>
          <input
            id="sf-height"
            type="range"
            min={150}
            max={205}
            step={1}
            value={heightCm}
            onChange={(e) => {
              setHeightCm(Number(e.target.value))
              setApplied(false)
            }}
          />
        </div>
        <div className="finder-field">
          <div className="row">
            <label htmlFor="sf-weight">{t('Weight', 'الوزن')}</label>
            <strong className="tabular">
              {weightKg} {t('kg', 'كجم')}
            </strong>
          </div>
          <input
            id="sf-weight"
            type="range"
            min={45}
            max={130}
            step={1}
            value={weightKg}
            onChange={(e) => {
              setWeightKg(Number(e.target.value))
              setApplied(false)
            }}
          />
        </div>
      </div>

      <div className="finder-fit">
        <span>{t('Preferred fit', 'تفضيل القَصّة')}</span>
        <div className="sizes finder-fit-buttons">
          {fits.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={fit === f.id}
              onClick={() => {
                setFit(f.id)
                setApplied(false)
              }}
            >
              {t(f.en, f.ar)}
            </button>
          ))}
        </div>
      </div>

      <div className="finder-result row">
        <div>
          <span className="muted">{t('Recommended size', 'المقاس المقترح')}</span>
          <strong className="finder-size">{match}</strong>
        </div>
        <button
          type="button"
          className="finder-apply"
          onClick={() => {
            onSelectSize(match)
            setApplied(true)
          }}
        >
          {applied
            ? t('Selected ' + match, 'تم اختيار ' + match)
            : t('Select size ' + match, 'اختر مقاس ' + match)}
        </button>
      </div>
    </div>
  )
}
