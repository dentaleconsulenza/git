import { useEffect, useRef, useState } from 'react';
import { Bell, Check, Pencil, Trash2, X } from 'lucide-react';
import Journey, { stepInfo } from './Journey.jsx';
import { messagesFor } from './messages.js';
import { addContact, addNote, deleteContact, deleteNote, updateContact } from './store.js';
import {
  Avatar, CallLink, ContactFields, WaLink, WhenPicker,
  btnLight, btnPrimary, btnWa, checkFields, dayText, fieldCls, fmtDate, isDue, isOpen, labelCls,
} from './ui.jsx';

/** Panel on the right on tablet and laptop, full screen on phones. */
function Panel({ onClose, children }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const els = ref.current.querySelectorAll('button:not([disabled]), a[href], input, select, textarea');
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-petrol/45" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref} role="dialog" aria-modal="true" aria-labelledby="panel-title" tabIndex={-1}
        className="relative flex h-full w-full flex-col bg-white shadow-2xl !outline-none md:w-[600px]"
      >
        {children}
      </div>
    </div>
  );
}

/** Quiet geometric pattern behind the panel's title. */
function Pattern() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 flex">
      <span className="aspect-square h-full rounded-tl-full bg-white/[0.06]" />
      <span className="aspect-square h-full rounded-full bg-white/[0.09]" />
    </div>
  );
}

function CloseButton({ t, onClose }) {
  return (
    <button type="button" onClick={onClose} aria-label={t.close} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20">
      <X className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}

const box = 'border-b border-line pb-7 last:border-0';

export function NewContactPanel({ t, onClose, onSaved }) {
  const [v, setV] = useState({ name: '', prefix: '+39', phone: '', treatment: 'unsure', clinic: '', source: 'whatsapp', language: 'it' });
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const errs = checkFields(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const c = addContact({ ...v, name: v.name.trim(), phone: v.phone.trim() });
    if (note.trim()) addNote(c.id, note.trim());
    onSaved(c.id);
  };
  return (
    <Panel onClose={onClose}>
      <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-petrol px-5 py-5 sm:px-8">
        <Pattern />
        <h2 id="panel-title" className="relative text-3xl !text-white">{t.add}</h2>
        <CloseButton t={t} onClose={onClose} />
      </div>
      <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div>
            <ContactFields t={t} v={v} set={(p) => setV((s) => ({ ...s, ...p }))} errors={errors} />
            <label htmlFor="c-note" className={`${labelCls} mt-4`}>{t.firstNote}</label>
            <textarea id="c-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} className={fieldCls} />
          </div>
        </div>
        <div className="flex gap-3 border-t border-line bg-white px-5 py-4 sm:px-8">
          <button type="button" onClick={onClose} className={`${btnLight} flex-1`}>{t.cancel}</button>
          <button type="submit" className={`${btnPrimary} flex-1`}><Check className="h-5 w-5" aria-hidden="true" /> {t.save}</button>
        </div>
      </form>
    </Panel>
  );
}

/** Suggested message for this moment, already written in the patient's language. */
function Messages({ c, t }) {
  const [first] = messagesFor(c);
  if (!first || !isOpen(c)) return null;
  return (
    <section className={box}>
      <h3 className="text-2xl">{t.messages}</h3>
      <p className="mt-1 text-[15px] text-muted">{t.messagesHint(t.lang[c.language])}</p>
      <p className="mt-4 text-base font-semibold text-petrol">{t.messageTitle[first.key]}</p>
      <p className="mt-1.5 rounded-2xl rounded-tl-none bg-[#E7F5E9] px-4 py-3 text-base text-ink" lang={c.language}>{first.text}</p>
      <WaLink c={c} t={t} text={first.text} label={t.sendMessage} className={`${btnWa} mt-3 w-full`} />
    </section>
  );
}

/** Notes typed by hand and events written automatically, newest first. */
function History({ c, t, locale }) {
  const items = [
    ...c.notes.map((n) => ({ ...n, note: true })),
    ...c.activity,
    { id: 'created', at: c.createdAt, type: 'created' },
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <ul className="mt-4 space-y-1">
      {items.map((x) => {
        const extra = x.type === 'created' ? t.source[c.source] : x.data && stepInfo(x.type, x.data, t, locale);
        return (
          <li key={x.id} className={`flex items-start gap-3 rounded-lg ${x.note ? 'bg-mint py-2 pl-3 pr-1' : 'px-3 py-1.5'}`}>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{fmtDate(x.at, locale)}</p>
              {x.note ? (
                <p className="whitespace-pre-line break-words text-base text-ink">{x.text}</p>
              ) : (
                <p className="text-base text-ink"><span className="font-semibold text-petrol">{t.event[x.type]}</span>{extra && ` · ${extra}`}</p>
              )}
            </div>
            {x.note && (
              <button type="button" aria-label={t.deleteNote} onClick={() => window.confirm(t.deleteNoteConfirm) && deleteNote(c.id, x.id)}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-rose-50 hover:text-rose-700">
                <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ContactPanel({ c, t, locale, onClose }) {
  const [editing, setEditing] = useState(false);
  const [changingDate, setChangingDate] = useState(false);
  const [note, setNote] = useState('');

  // A note that was typed but not saved is kept when closing the panel.
  const draft = useRef('');
  useEffect(() => {
    draft.current = note;
  }, [note]);
  useEffect(
    () => () => {
      if (draft.current.trim()) addNote(c.id, draft.current.trim());
    },
    [c.id]
  );

  const saveNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    addNote(c.id, note.trim());
    setNote('');
  };

  const remove = () => {
    if (!window.confirm(t.removeConfirm(c.name))) return;
    draft.current = '';
    deleteContact(c.id);
    onClose();
  };

  const facts = [
    [t.treatmentLabel, t.treatment[c.treatment]],
    [t.clinicLabel, c.clinic ? t.clinic(c.clinic) : t.clinicNone],
    [t.sourceLabel, t.source[c.source]],
    [t.languageLabel, t.lang[c.language]],
    [t.created, fmtDate(c.createdAt, locale)],
  ];

  return (
    <Panel onClose={onClose}>
      <div className="relative overflow-hidden bg-petrol px-5 pb-6 pt-5 text-white sm:px-8">
        <Pattern />
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar c={c} className="h-16 w-16 text-xl" />
            <div className="min-w-0">
              <h2 id="panel-title" className="break-words text-3xl !text-white">{c.name}</h2>
              <p className="text-lg text-white/90">{c.prefix} {c.phone}</p>
            </div>
          </div>
          <CloseButton t={t} onClose={onClose} />
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-3">
          <CallLink c={c} t={t} className={`${btnLight} !border-transparent`} />
          <WaLink c={c} t={t} />
        </div>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-5 py-7 sm:px-8">
        {isOpen(c) &&
          (changingDate ? (
            <WhenPicker
              id="p-date" t={t} onCancel={() => setChangingDate(false)}
              onPick={(day) => { updateContact(c.id, { followUp: day }); setChangingDate(false); }}
            />
          ) : (
            <section className={`${box} flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-3">
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-full rounded-br-none ${isDue(c) ? 'bg-[#F6DDB0] text-petrol' : 'bg-mint text-teal-hover'}`}>
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="!font-sans text-sm !font-medium !text-muted">{t.reminder}</h3>
                  <p className="text-xl font-semibold leading-snug tracking-tight text-petrol">{dayText(c.followUp, t, locale)}</p>
                </div>
              </div>
              <button type="button" onClick={() => setChangingDate(true)} className={btnLight}>{t.changeDate}</button>
            </section>
          ))}

        <section className={box}>
          <h3 className="text-2xl">{t.path}</h3>
          <p className="mt-1 text-[15px] text-muted">{t.pathHint}</p>
          <Journey c={c} t={t} locale={locale} />
        </section>

        <Messages c={c} t={t} />

        <section className={box}>
          <h3 id="note-title" className="text-2xl">{t.history}</h3>
          <form onSubmit={saveNote} className="mt-3">
            <textarea id="p-note" aria-labelledby="note-title" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} className={fieldCls} />
            {note.trim() && <button type="submit" className={`${btnPrimary} mt-2 w-full`}>{t.saveNote}</button>}
          </form>
          <History c={c} t={t} locale={locale} />
        </section>

        {editing ? (
          <EditForm c={c} t={t} onDone={() => setEditing(false)} />
        ) : (
          <section className={box}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-2xl">{t.details}</h3>
              <button type="button" onClick={() => setEditing(true)} className={btnLight}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> {t.edit}
              </button>
            </div>
            <dl className="mt-3 divide-y divide-line text-base">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <button type="button" onClick={remove} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg text-base font-semibold text-red-700 hover:bg-rose-50">
          <Trash2 className="h-5 w-5" aria-hidden="true" /> {t.remove}
        </button>
      </div>
    </Panel>
  );
}

function EditForm({ c, t, onDone }) {
  const [v, setV] = useState(() => {
    const { name, prefix, phone, treatment, clinic, source, language } = c;
    return { name, prefix, phone, treatment, clinic, source, language };
  });
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const errs = checkFields(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateContact(c.id, { ...v, name: v.name.trim(), phone: v.phone.trim() });
    onDone();
  };
  return (
    <form onSubmit={submit} noValidate className={box}>
      <h3 className="mb-4 text-2xl">{t.details}</h3>
      <ContactFields t={t} v={v} set={(p) => setV((s) => ({ ...s, ...p }))} errors={errors} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onDone} className={btnLight}>{t.cancel}</button>
        <button type="submit" className={btnPrimary}>{t.save}</button>
      </div>
    </form>
  );
}
