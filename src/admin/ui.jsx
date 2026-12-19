import { useState } from 'react';
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from '../components/icons.jsx';
import { phonePrefixes } from '../data/site.js';
import { CLINICS, LANGUAGES, SOURCES, TREATMENTS, fullNumber, isoDay, logContact, plusDays } from './store.js';

/** One colour per stage: a small dot next to its name. */
export const STATUS_DOT = {
  new: 'bg-[#E9A23B]',
  contacted: 'bg-[#7CC4B9]',
  consult: 'bg-teal',
  quote: 'bg-[#1F7A6F]',
  treatment: 'bg-petrol',
  done: 'bg-[#9DB0B1]',
  lost: 'bg-[#C9574B]',
};

// Touch-friendly controls: at least 48px tall.
const btn =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center text-base font-semibold leading-tight transition-colors';
export const btnPrimary = `${btn} bg-petrol text-white hover:bg-petrol-700`;
export const btnLight = `${btn} border border-petrol/20 bg-white text-petrol hover:border-petrol/50 hover:bg-mint`;
export const btnWa = `${btn} bg-wa-text text-white hover:bg-[#15622A]`;

export const fieldCls =
  'min-h-12 w-full min-w-0 rounded-lg border border-petrol/25 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted focus:border-petrol focus:outline-none focus:ring-4 focus:ring-teal/20';
export const labelCls = 'mb-1.5 block text-[15px] font-semibold text-petrol';

export const isOpen = (c) => !c.outcome;
/** Should be contacted today (or should have been already). */
export const isDue = (c) => isOpen(c) && !!c.followUp && c.followUp <= isoDay();

const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const SQ_DAYS = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'];

/** "17 dhjetor". Browsers often lack Albanian names, so 'sq' is done by hand. */
export function fmtDate(value, locale, weekday = false) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  if (locale.startsWith('sq')) {
    return `${weekday ? `${SQ_DAYS[d.getDay()]}, ` : ''}${d.getDate()} ${SQ_MONTHS[d.getMonth()]}`;
  }
  const s = d.toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(weekday ? { weekday: 'long' } : {}) });
  return s[0].toUpperCase() + s.slice(1);
}

/** "2.400 €" */
export const fmtMoney = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '.')} €`;

export function dayText(day, t, locale) {
  if (!day) return t.reminderNone;
  if (day < isoDay()) return `${t.late} · ${fmtDate(day, locale)}`;
  if (day === isoDay()) return t.dayToday;
  if (day === plusDays(1)) return t.dayTomorrow;
  return fmtDate(day, locale);
}

export function StatusBadge({ status, t }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-medium text-ink">
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[status]}`} />
      {t.status[status]}
    </span>
  );
}

// Initials on one of a few geometric shapes; a person always keeps the same one.
const SHAPES = [
  'rounded-full bg-petrol text-white',
  'rounded-full rounded-br-none bg-[#CFE8E3] text-petrol',
  'rounded-t-full rounded-b-lg bg-[#F6DDB0] text-petrol',
  'rounded-lg rounded-tl-full bg-[#1F7A6F] text-white',
  'rounded-full rounded-tl-none bg-[#9AD1C7] text-petrol',
];

export function Avatar({ c, className = 'h-12 w-12 text-base' }) {
  const initials = c.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const shape = SHAPES[[...c.name].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7) % SHAPES.length];
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center font-semibold tracking-tight ${shape} ${className}`}>
      {initials}
    </span>
  );
}

export function CallLink({ c, t, className = btnPrimary }) {
  return (
    <a href={`tel:${fullNumber(c)}`} onClick={() => logContact(c.id, 'call')} className={className}>
      <Phone className="h-5 w-5 shrink-0" aria-hidden="true" /> {t.call}
    </a>
  );
}

/** Opens the chat, optionally with a message already written. */
export function WaLink({ c, t, text, label, className = btnWa }) {
  return (
    <a
      href={`https://wa.me/${fullNumber(c).replace('+', '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`}
      target="_blank" rel="noopener noreferrer" onClick={() => logContact(c.id, 'whatsapp')} className={className}
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" /> {label ?? t.whatsapp}
    </a>
  );
}

/** Ready-made choices plus a free date. Calls onPick with YYYY-MM-DD, or '' for none. */
export function WhenPicker({ t, onPick, onCancel, id }) {
  const [date, setDate] = useState('');
  return (
    <div className="rounded-xl bg-mint p-4">
      <p className="text-base font-semibold text-petrol">{t.again}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onPick(plusDays(1))} className={btnLight}>{t.when.tomorrow}</button>
        <button type="button" onClick={() => onPick(plusDays(3))} className={btnLight}>{t.when.days3}</button>
        <button type="button" onClick={() => onPick(plusDays(7))} className={btnLight}>{t.when.week}</button>
        <button type="button" onClick={() => onPick('')} className={btnLight}>{t.when.never}</button>
      </div>
      <label htmlFor={id} className="mb-1.5 mt-3 block text-[15px] text-ink">{t.otherDate}</label>
      <div className="flex gap-2">
        <input id={id} type="date" min={isoDay()} value={date} onChange={(e) => setDate(e.target.value)} className={fieldCls} />
        {date >= isoDay() ? (
          <button type="button" onClick={() => onPick(date)} className={btnPrimary}>{t.save}</button>
        ) : (
          <button type="button" onClick={onCancel} className={`${btn} text-petrol hover:bg-white`}>{t.cancel}</button>
        )}
      </div>
    </div>
  );
}

function Select({ id, label, value, onChange, options }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}

/** All contact fields: shared by "new contact" and "edit". */
export function ContactFields({ t, v, set, errors }) {
  const err = (k, text) =>
    errors[k] && <p id={`c-${k}-err`} className="mt-1.5 text-[15px] font-semibold text-red-700">{text}</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="c-name" className={labelCls}>{t.name}</label>
        <input
          id="c-name" value={v.name} onChange={(e) => set({ name: e.target.value })} autoComplete="off"
          aria-invalid={!!errors.name} aria-describedby={errors.name ? 'c-name-err' : undefined} className={fieldCls}
        />
        {err('name', t.errName)}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-phone" className={labelCls}>{t.phone}</label>
        <div className="flex gap-2">
          <select aria-label={t.prefix} value={v.prefix} onChange={(e) => set({ prefix: e.target.value })} className={`${fieldCls} !w-24 shrink-0 !px-2.5`}>
            {[...new Set([v.prefix, ...phonePrefixes])].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input
            id="c-phone" type="tel" inputMode="tel" value={v.phone} onChange={(e) => set({ phone: e.target.value })} autoComplete="off"
            aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'c-phone-err' : undefined} className={fieldCls}
          />
        </div>
        {err('phone', t.errPhone)}
      </div>
      <Select id="c-treatment" label={t.treatmentLabel} value={v.treatment} onChange={(x) => set({ treatment: x })} options={TREATMENTS.map((k) => [k, t.treatment[k]])} />
      <Select id="c-clinic" label={t.clinicLabel} value={v.clinic} onChange={(x) => set({ clinic: x })} options={CLINICS.map((k) => [k, k ? t.clinic(k) : t.clinicNone])} />
      <Select id="c-source" label={t.sourceLabel} value={v.source} onChange={(x) => set({ source: x })} options={SOURCES.map((k) => [k, t.source[k]])} />
      <Select id="c-language" label={t.languageLabel} value={v.language} onChange={(x) => set({ language: x })} options={LANGUAGES.map((k) => [k, t.lang[k]])} />
    </div>
  );
}

/** Returns the invalid fields and focuses the first one. */
export function checkFields(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = true;
  if (v.phone.replace(/\D/g, '').length < 6) e.phone = true;
  if (e.name || e.phone) document.getElementById(e.name ? 'c-name' : 'c-phone')?.focus();
  return e;
}
