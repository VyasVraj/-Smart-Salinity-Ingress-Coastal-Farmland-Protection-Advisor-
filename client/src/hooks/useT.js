import { useEffect, useState } from 'react'
import en from '../i18n/en.json'
import hi from '../i18n/hi.json'
import gu from '../i18n/gu.json'

const DICTS = { en, hi, gu }
const STORAGE_KEY = 'salinity-shield-lang'
const LANG_EVENT = 'salinity-shield-lang-change'

export function getStoredLang() {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    return DICTS[val] ? val : 'en'
  } catch {
    return 'en'
  }
}

export function setStoredLang(lang) {
  const next = DICTS[lang] ? lang : 'en'
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: next }))
    window.dispatchEvent(new CustomEvent('advisory-language-change', { detail: next }))
  }
}

export function useT() {
  const [lang, setLangState] = useState(getStoredLang)

  useEffect(() => {
    const onChange = (e) => {
      const next = e?.detail && DICTS[e.detail] ? e.detail : getStoredLang()
      setLangState(next)
    }
    window.addEventListener(LANG_EVENT, onChange)
    window.addEventListener('advisory-language-change', onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener(LANG_EVENT, onChange)
      window.removeEventListener('advisory-language-change', onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [])

  const dict = DICTS[lang] || en
  const t = (key, fallback) => dict[key] ?? en[key] ?? fallback ?? key

  return { t, lang, setLang: setStoredLang }
}
