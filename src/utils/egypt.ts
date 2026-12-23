export type Lang = 'en' | 'ar'

export function formatEGP(amount: number, lang: Lang = 'en'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  const formatted = safe.toLocaleString('en-US')
  return lang === 'ar' ? formatted + ' ج.م' : 'EGP ' + formatted
}

export type FitPreference = 'slim' | 'regular' | 'oversized'

export function recommendSize({
  heightCm,
  weightKg,
  fit,
}: {
  heightCm: number
  weightKg: number
  fit: FitPreference
}): { size: 'XS' | 'S' | 'M' | 'L' | 'XL'; score: number } {
  const h = Math.max(145, Math.min(210, heightCm))
  const w = Math.max(40, Math.min(140, weightKg))
  // Balanced streetwear sizing index combining body weight and height
  let score = (w - 50) * 0.1 + (h - 160) * 0.045
  if (fit === 'slim') score -= 0.7
  if (fit === 'oversized') score += 0.85

  let size: 'XS' | 'S' | 'M' | 'L' | 'XL' = 'M'
  if (score < 0.7) size = 'XS'
  else if (score < 1.85) size = 'S'
  else if (score < 3.15) size = 'M'
  else if (score < 4.45) size = 'L'
  else size = 'XL'

  return { size, score: Number(score.toFixed(2)) }
}
