/**
 * Ready-made WhatsApp messages, written in the PATIENT's language (not the panel's).
 * {name}, {date} and {time} are filled in from the contact.
 */
import { isoDay } from './store.js';
import { fmtDate } from './ui.jsx';

const LOCALES = { it: 'it-IT', sq: 'sq-AL', en: 'en-GB' };

const TEXTS = {
  it: {
    hello: 'Ciao {name}, ti scrivo da Consulenza Dentale Albania. Grazie per averci contattato! Quando preferisci che ti chiami per parlare del tuo caso? Se hai una radiografia panoramica, puoi inviarmela qui.',
    consult: 'Ciao {name}, ti ricordo il nostro appuntamento: {date}{time}. Se hai bisogno di spostarlo, scrivimi pure qui.',
    quote: 'Ciao {name}, hai avuto modo di guardare il preventivo? Se hai domande sono a disposizione, anche per una chiamata.',
    trip: 'Ciao {name}, ti aspettiamo a Tirana {date}. Hai bisogno di aiuto con volo, trasferimento o alloggio? Scrivimi qui.',
    treatment: 'Ciao {name}, come ti senti? Per qualsiasi dubbio sul trattamento scrivimi qui.',
    at: ' alle {time}',
  },
  sq: {
    hello: 'Përshëndetje {name}, ju shkruaj nga Consulenza Dentale Albania. Faleminderit që na kontaktuat! Kur preferoni t\'ju telefonoj për të folur për rastin tuaj? Nëse keni një radiografi panoramike, mund të ma dërgoni këtu.',
    consult: 'Përshëndetje {name}, ju kujtoj takimin tonë: {date}{time}. Nëse duhet ta ndryshoni, më shkruani këtu.',
    quote: 'Përshëndetje {name}, a patët mundësi ta shihni preventivin? Nëse keni pyetje, jam në dispozicion, edhe me telefon.',
    trip: 'Përshëndetje {name}, ju presim në Tiranë: {date}. A keni nevojë për ndihmë me fluturimin, transfertën ose akomodimin? Më shkruani këtu.',
    treatment: 'Përshëndetje {name}, si ndiheni? Për çdo paqartësi rreth trajtimit më shkruani këtu.',
    at: ' në orën {time}',
  },
  en: {
    hello: 'Hello {name}, I am writing from Consulenza Dentale Albania. Thank you for contacting us! When would you like me to call you about your case? If you have a panoramic X-ray, you can send it to me here.',
    consult: 'Hello {name}, a reminder of our appointment: {date}{time}. If you need to change it, just write to me here.',
    quote: 'Hello {name}, did you have a chance to look at the quote? If you have any questions, I am happy to help, also by phone.',
    trip: 'Hello {name}, we look forward to seeing you in Tirana on {date}. Do you need help with your flight, transfer or accommodation? Write to me here.',
    treatment: 'Hello {name}, how are you feeling? If you have any questions about the treatment, write to me here.',
    at: ' at {time}',
  },
};

/** Messages that make sense for this contact now, the most useful one first. */
export function messagesFor(c) {
  const tx = TEXTS[c.language] ?? TEXTS.it;
  const keys = [];
  if (c.plan) keys.push(c.plan.start > isoDay() ? 'trip' : 'treatment');
  if (c.quote && !c.plan) keys.push('quote');
  if (c.appointment?.date && c.appointment.date >= isoDay()) keys.push('consult');
  if (!c.appointment && !c.quote && !c.plan) keys.push('hello');
  return keys.map((key) => {
    const a = c.appointment;
    const day = key === 'trip' ? c.plan.start : a?.date;
    const date = day ? fmtDate(day, LOCALES[c.language] ?? 'it-IT', true) : '';
    const text = tx[key]
      .replace('{name}', () => c.name.split(/\s+/)[0])
      .replace('{date}', () => (c.language === 'en' ? date : date.toLowerCase()))
      .replace('{time}', () => (a?.time ? tx.at.replace('{time}', a.time) : ''));
    return { key, text };
  });
}
