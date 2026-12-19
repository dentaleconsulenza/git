/**
 * CRM data layer (DEMO).
 * Contacts are kept in this browser's localStorage only. Every read and write goes
 * through the functions below, so they can later be swapped for a real backend
 * (e.g. Supabase) without touching the screens.
 *
 * A contact's status is never typed in: it follows from what is known about the
 * patient (see deriveStatus), so adding or removing information moves it by itself.
 */
import { useEffect, useState } from 'react';

const KEY = 'cda-crm-contacts-v1';
const EVENT = 'cda-crm-change';

/** The five steps of the patient's path. */
export const STEPS = ['new', 'contacted', 'consult', 'quote', 'treatment'];
export const STATUSES = [...STEPS, 'done', 'lost'];
export const APPOINTMENT_TYPES = ['italy', 'online', 'video'];
export const TREATMENTS = ['single', 'fullArch', 'veneersCrowns', 'unsure', 'other'];
export const SOURCES = ['form', 'whatsapp', 'phone', 'referral', 'other'];
export const CLINICS = ['', 'A', 'B'];
export const LANGUAGES = ['it', 'sq', 'en'];
/** Order of the answers in the website form ("Cosa vorresti migliorare?"). */
export const FORM_TREATMENTS = ['single', 'fullArch', 'veneersCrowns', 'unsure'];

const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);

/** Local date as YYYY-MM-DD. */
export function isoDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** YYYY-MM-DD, n days after the given day (default today). */
export function plusDays(n, day) {
  const d = day ? new Date(`${day}T12:00:00`) : new Date();
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

function deriveStatus(c) {
  if (c.outcome) return c.outcome;
  if (c.plan) return 'treatment';
  if (c.quote) return 'quote';
  if (c.appointment) return 'consult';
  if (c.contactedAt) return 'contacted';
  return 'new';
}

/** Fills in the fields that contacts saved by earlier versions of the panel lack. */
function upgrade(c) {
  if (c.activity) return c;
  const s = c.status;
  const next = {
    ...c,
    contactedAt: s === 'new' ? null : c.createdAt,
    appointment: s === 'consult' || s === 'video' ? { type: s === 'video' ? 'video' : 'online', date: '', time: '' } : null,
    quote: s === 'quote' ? { amount: 0 } : null,
    plan: s === 'treatment' || s === 'done' ? { start: '', end: '' } : null,
    outcome: s === 'done' || s === 'lost' ? s : null,
    activity: [],
  };
  return { ...next, status: deriveStatus(next) };
}

function demoContacts() {
  const at = (n, hour = 10) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const c = (name, phone, o) => {
    const contact = {
      id: uid(),
      createdAt: at(-o.ago, 9),
      updatedAt: at(-o.ago, 9),
      name,
      prefix: o.prefix ?? '+39',
      phone,
      language: o.language ?? 'it',
      treatment: o.treatment,
      source: o.source,
      clinic: o.clinic ?? '',
      followUp: o.follow == null ? '' : plusDays(o.follow),
      contactedAt: o.contacted == null ? null : at(-o.contacted, 11),
      appointment: o.appointment ?? null,
      quote: o.quote ?? null,
      plan: o.plan ?? null,
      outcome: o.outcome ?? null,
      notes: (o.notes ?? []).map(([ago, text]) => ({ id: uid(), at: at(-ago, 15), text })),
      activity: (o.activity ?? []).map(([ago, type, data]) => ({ id: uid(), at: at(-ago, 12), type, data })),
    };
    return { ...contact, status: deriveStatus(contact) };
  };
  const visit = (n, type, time) => ({ type, date: plusDays(n), time });
  const roberto = visit(1, 'video', '18:30');
  const anna = visit(2, 'italy', '17:00');
  const lucia = { amount: 2400 };
  const paolo = { start: plusDays(-4), end: plusDays(3) };
  return [
    c('Giulia Bianchi', '333 412 7781', { ago: 0, treatment: 'fullArch', source: 'form', follow: 0 }),
    c('Marco Ferri', '347 220 9134', { ago: 1, treatment: 'single', source: 'whatsapp', follow: 0, contacted: 1, notes: [[1, 'Ha inviato la panoramica su WhatsApp.']], activity: [[1, 'whatsapp']] }),
    c('Anna Russo', '328 551 0042', { ago: 3, treatment: 'veneersCrowns', source: 'form', follow: 2, contacted: 2, appointment: anna, activity: [[1, 'consult', anna], [2, 'call']] }),
    c('Arben Hoxha', '69 210 4471', { ago: 4, prefix: '+355', language: 'sq', treatment: 'unsure', source: 'whatsapp', follow: 3, contacted: 3, activity: [[3, 'whatsapp']] }),
    c('Roberto Conti', '340 118 6620', { ago: 6, treatment: 'fullArch', source: 'phone', clinic: 'A', follow: 1, contacted: 5, appointment: roberto, notes: [[3, 'Chiede tempi per All-on-6.']], activity: [[2, 'consult', roberto], [5, 'call']] }),
    c('Lucia Greco', '339 870 3315', { ago: 9, treatment: 'single', source: 'referral', clinic: 'B', follow: -1, contacted: 8, appointment: visit(-6, 'online', '16:00'), quote: lucia, activity: [[4, 'quote', lucia], [8, 'call']] }),
    c('Paolo Marino', '335 664 2209', { ago: 30, treatment: 'fullArch', source: 'form', clinic: 'A', follow: 4, contacted: 29, appointment: visit(-24, 'video', '18:00'), quote: { amount: 6800 }, plan: paolo, activity: [[12, 'treatment', paolo], [29, 'call']] }),
    c('Elena Galli', '349 302 7718', { ago: 60, treatment: 'veneersCrowns', source: 'whatsapp', clinic: 'B', contacted: 59, appointment: visit(-50, 'online', '11:00'), quote: { amount: 3100 }, plan: { start: plusDays(-25), end: plusDays(-18) }, outcome: 'done', notes: [[14, 'Trattamento completato. Molto soddisfatta.']], activity: [[14, 'done']] }),
    c('Franco Villa', '331 908 5560', { ago: 20, treatment: 'single', source: 'phone', contacted: 19, outcome: 'lost', notes: [[15, 'Ha deciso di curarsi in Italia.']], activity: [[15, 'lost'], [19, 'call']] }),
  ];
}

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw).map(upgrade);
  } catch {
    /* storage unavailable or corrupted */
  }
  const seeded = demoContacts();
  write(seeded, false);
  return seeded;
}

function write(list, notify = true) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
  if (notify) window.dispatchEvent(new Event(EVENT));
}

export function addContact(data) {
  const now = new Date().toISOString();
  const contact = {
    id: uid(),
    createdAt: now,
    updatedAt: now,
    name: '',
    prefix: '+39',
    phone: '',
    language: 'it',
    treatment: 'unsure',
    source: 'other',
    clinic: '',
    followUp: isoDay(),
    contactedAt: null,
    appointment: null, // { type, date, time }
    quote: null, // { amount }
    plan: null, // { start, end }: treatment dates in Albania
    outcome: null, // 'done' | 'lost'
    notes: [],
    activity: [], // { id, at, type, data }: written automatically
    ...data,
  };
  contact.status = deriveStatus(contact);
  write([contact, ...read()]);
  return contact;
}

/** Saves changes, recalculates the status and, if given, adds a line to the history. */
export function updateContact(id, patch, log) {
  const now = new Date().toISOString();
  write(
    read().map((c) => {
      if (c.id !== id) return c;
      const next = { ...c, ...patch, updatedAt: now };
      // An appointment, quote or trip means the patient has been contacted.
      if (next.appointment || next.quote || next.plan) next.contactedAt ??= now;
      if (log) next.activity = [{ id: uid(), at: now, ...log }, ...c.activity];
      return { ...next, status: deriveStatus(next) };
    })
  );
}

const find = (id) => read().find((c) => c.id === id);

/** Called when Call or WhatsApp is tapped: the contact counts as contacted from then on. */
export function logContact(id, type) {
  const c = find(id);
  if (!c) return;
  const last = c.activity.find((a) => a.type === type);
  if (last && Date.now() - new Date(last.at).getTime() < 10 * 60 * 1000) return; // tapped twice
  updateContact(id, { contactedAt: c.contactedAt ?? new Date().toISOString() }, { type });
}

/** "I contacted them": sets when to get in touch again ('' for never). */
export function markContacted(id, followUp) {
  const c = find(id);
  if (!c) return;
  updateContact(
    id,
    { followUp, contactedAt: c.contactedAt ?? new Date().toISOString() },
    c.contactedAt ? undefined : { type: 'contacted' }
  );
}

/* The steps below also plan the next reminder, so nobody is forgotten. */

export function saveAppointment(id, appointment) {
  const reminder = appointment.date >= isoDay() ? { followUp: appointment.date } : {};
  updateContact(id, { appointment, outcome: null, ...reminder }, { type: 'consult', data: appointment });
}

export function saveQuote(id, quote) {
  updateContact(id, { quote, outcome: null, followUp: plusDays(3) }, { type: 'quote', data: quote });
}

export function savePlan(id, plan, clinic) {
  const after = plusDays(1, plan.end || plan.start);
  const reminder = after >= isoDay() ? { followUp: after } : {};
  updateContact(id, { plan, clinic, outcome: null, ...reminder }, { type: 'treatment', data: plan });
}

/** 'done', 'lost', or null to reopen. */
export function setOutcome(id, outcome) {
  updateContact(id, { outcome }, { type: outcome ?? 'reopened' });
}

export function addNote(id, text) {
  const c = find(id);
  if (c) updateContact(id, { notes: [{ id: uid(), at: new Date().toISOString(), text }, ...c.notes] });
}

export function deleteNote(id, noteId) {
  const c = find(id);
  if (c) updateContact(id, { notes: c.notes.filter((n) => n.id !== noteId) });
}

export function deleteContact(id) {
  write(read().filter((c) => c.id !== id));
}

export function resetDemo() {
  write(demoContacts());
}

/** Live list of contacts; also updates when another tab (e.g. the website form) adds one. */
export function useContacts() {
  const [list, setList] = useState(read);
  useEffect(() => {
    const refresh = () => setList(read());
    const onStorage = (e) => e.key === KEY && refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return list;
}

/** Digits only, for wa.me and tel: links. */
export function fullNumber(c) {
  return `${c.prefix}${c.phone}`.replace(/[^\d+]/g, '');
}
