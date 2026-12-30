export type HeaderTone = 'dark' | 'light'

export interface RgbaColor {
  r: number
  g: number
  b: number
  a: number
}

export function parseRgb(input: string): RgbaColor | null {
  const value = input.trim().toLowerCase()
  if (!value || value === 'transparent') return null
  const match = value.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([0-9.]+))?\s*\)$/,
  )
  if (!match) return null
  const r = Number(match[1])
  const g = Number(match[2])
  const b = Number(match[3])
  const a = match[4] !== undefined ? Number(match[4]) : 1
  if ([r, g, b, a].some((n) => Number.isNaN(n))) return null
  if (a <= 0.08) return null
  return { r, g, b, a }
}

function toLinear(channel: number): number {
  const c = Math.max(0, Math.min(255, channel)) / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function relativeLuminance({ r, g, b }: Pick<RgbaColor, 'r' | 'g' | 'b'>): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function isDarkColor(color: Pick<RgbaColor, 'r' | 'g' | 'b'>): boolean {
  return relativeLuminance(color) < 0.42
}

export function toneFromBackground(cssColor: string): HeaderTone | null {
  const parsed = parseRgb(cssColor)
  if (!parsed) return null
  return isDarkColor(parsed) ? 'dark' : 'light'
}

export function pickHeaderToneFromSamples(samples: HeaderTone[]): HeaderTone {
  if (samples.length === 0) return 'light'
  let darkCount = 0
  let lightCount = 0
  for (const sample of samples) {
    if (sample === 'dark') darkCount++
    else lightCount++
  }
  return darkCount > lightCount ? 'dark' : 'light'
}

export function computeHeaderGlass(scrollY: number, fadeStart = 0, fadeEnd = 96): number {
  if (!Number.isFinite(scrollY) || fadeEnd <= fadeStart) return 0
  const raw = Math.max(0, Math.min(1, (scrollY - fadeStart) / (fadeEnd - fadeStart)))
  // Cubic smoothstep for velvety start & settle with zero hard threshold snap
  return Number((raw * raw * (3 - 2 * raw)).toFixed(4))
}
