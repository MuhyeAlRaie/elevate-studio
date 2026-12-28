import type { Lang, Text } from '../types'
import { app } from './storage'

export const pick = (lang: Lang, value: Text): string => (typeof value === 'string' ? value : value[lang])

/** Interface text lives beside the component that shows it: `L('Save design', 'حفظ التصميم')`. */
export function useLang() {
  const lang = app.use((s) => s.lang)
  return {
    lang,
    rtl: lang === 'ar',
    L: (en: string, ar: string) => (lang === 'ar' ? ar : en),
    tx: (value: Text) => pick(lang, value),
    setLang: (next: Lang) => app.set({ lang: next }),
  }
}

const locale = (lang: Lang) => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB')
export const formatDate = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

export function formatAgo(iso: string, lang: Lang) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 6e4)
  const rtf = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en', { numeric: 'auto' })
  if (minutes < 60) return rtf.format(-minutes, 'minute')
  if (minutes < 1440) return rtf.format(-Math.round(minutes / 60), 'hour')
  return rtf.format(-Math.round(minutes / 1440), 'day')
}
