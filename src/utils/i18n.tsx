import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import type { Lang } from './egypt'

const LANG_KEY = 'nerve.lang.v1'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'ar' || saved === 'en') return saved
  } catch {}
  return 'en'
}

type I18nCtx = {
  lang: Lang
  isAr: boolean
  setLang: (next: Lang) => void
  toggleLang: () => void
  t: (en: string, ar: string) => string
}

const Context = createContext<I18nCtx>({
  lang: 'en',
  isAr: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (en) => en,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {}
  }, [lang])

  const setLang = (next: Lang) => setLangState(next)
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'))
  const t = (en: string, ar: string) => (lang === 'ar' ? ar : en)

  return (
    <Context.Provider value={{ lang, isAr: lang === 'ar', setLang, toggleLang, t }}>
      {children}
    </Context.Provider>
  )
}

export function useI18n() {
  return useContext(Context)
}
