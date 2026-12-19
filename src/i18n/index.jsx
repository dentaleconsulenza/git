import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import it from './it.json';
import sq from './sq.json';
import en from './en.json';
import { contacts } from '../data/site.js';

export const dictionaries = { it, sq, en };
export const LANGS = [
  { code: 'it', label: 'IT', name: 'Italiano', flag: 'it' },
  { code: 'sq', label: 'AL', name: 'Shqip', flag: 'al' },
  { code: 'en', label: 'EN', name: 'English', flag: 'gb' },
];
const STORAGE_KEY = 'cda-lang';
const DEFAULT_LANG = 'it';

function readStoredLang() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v && dictionaries[v]) return v;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_LANG;
}

function lookup(dict, key) {
  return key.split('.').reduce((obj, k) => (obj == null ? undefined : obj[k]), dict);
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const setLang = useCallback((code) => {
    if (!dictionaries[code]) return;
    setLangState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* storage unavailable */
    }
  }, []);

  // SEO: keep <html lang>, title, description and OG tags in sync with the active language.
  useEffect(() => {
    const meta = dictionaries[lang].meta;
    document.documentElement.lang = lang;
    document.title = meta.title;
    const set = (selector, value) => {
      const el = document.head.querySelector(selector);
      if (el) el.setAttribute('content', value);
    };
    set('meta[name="description"]', meta.description);
    set('meta[property="og:title"]', meta.title);
    set('meta[property="og:description"]', meta.description);
    set('meta[property="og:locale"]', meta.ogLocale);
  }, [lang]);

  const value = useMemo(() => {
    const dict = dictionaries[lang];
    const t = (key, vars) => {
      let v = lookup(dict, key);
      if (v === undefined) v = lookup(dictionaries[DEFAULT_LANG], key);
      if (v === undefined) return key;
      if (typeof v === 'string' && vars) {
        v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
      }
      return v;
    };
    // WhatsApp link: ALWAYS the Albanian number, with a message in the active language.
    const waLink = (text = dict.wa.default) =>
      `https://wa.me/${contacts.whatsapp.waId}?text=${encodeURIComponent(text)}`;
    return { lang, setLang, t, waLink };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider');
  return ctx;
}
