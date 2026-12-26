import { createContext, useContext, useEffect, useState } from 'react'

export const Language = createContext('en')

export function useLanguage() {
  const lang = useContext(Language)
  const t = (en, cn) => lang === 'zh-CN' ? cn : en
  const dateLabel = value => new Date(value).toLocaleDateString(lang, {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Shanghai',
  })
  return { t, dateLabel }
}

export function usePreference(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
    catch { return fallback }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) }
    catch { /* Preferences still work for this visit when storage is disabled. */ }
  }, [key, value])
  return [value, setValue]
}
