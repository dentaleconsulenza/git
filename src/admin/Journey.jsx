import { useState } from 'react';
import { Check, Plus, RotateCcw, X } from 'lucide-react';
import {
  APPOINTMENT_TYPES, CLINICS, STEPS, isoDay, markContacted, saveAppointment, savePlan, saveQuote, setOutcome, updateContact,
} from './store.js';
import { STATUS_DOT, btnLight, btnPrimary, fieldCls, fmtDate, fmtMoney, labelCls } from './ui.jsx';

/** One line describing what is known about a step. Also used by the history. */
export function stepInfo(type, data, t, locale) {
  if (type === 'consult') {
    return [t.appointment[data.type], data.date && fmtDate(data.date, locale), data.time].filter(Boolean).join(' · ');
  }
  if (type === 'quote') return data.amount ? fmtMoney(data.amount) : '';
  if (type === 'treatment') return [data.start, data.end].filter(Boolean).map((d) => fmtDate(d, locale)).join(' – ');
  return '';
}

/**
 * The patient's path. Each step is where its information is entered;
 * saving it completes the step, so the status is never set by hand.
 */
export default function Journey({ c, t, locale }) {
  const [openStep, setOpenStep] = useState(null);
  const filled = { new: true, contacted: !!c.contactedAt, consult: !!c.appointment, quote: !!c.quote, treatment: !!c.plan };
  const last = STEPS.findLastIndex((s) => filled[s]);
  const info = {
    new: `${fmtDate(c.createdAt, locale)} · ${t.source[c.source]}`,
    contacted: c.contactedAt && fmtDate(c.contactedAt, locale),
    consult: c.appointment && stepInfo('consult', c.appointment, t, locale),
    quote: c.quote && stepInfo('quote', c.quote, t, locale),
    treatment: c.plan && [stepInfo('treatment', c.plan, t, locale), c.clinic && t.clinic(c.clinic)].filter(Boolean).join(' · '),
  };
  const close = () => setOpenStep(null);

  return (
    <>
      <ol className="mt-3">
        {STEPS.map((s, i) => {
          const done = filled[s];
          const on = !c.outcome && i === last;
          const isNext = !c.outcome && i === last + 1;
          const expanded = openStep === s;
          const tap = () => {
            if (s === 'contacted' && !done) markContacted(c.id, c.followUp);
            else setOpenStep(expanded ? null : s);
          };
          const row = (
            <>
              <span className={`relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                done ? (on ? 'bg-petrol text-white' : 'bg-teal-hover text-white') : 'border-2 border-petrol/25 bg-white text-petrol'
              }`}>
                {done ? <Check className="h-[18px] w-[18px]" strokeWidth={3} aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-base ${done ? 'font-semibold text-petrol' : 'font-medium text-ink'}`}>{t.step[s]}</span>
                {(info[s] || !done) && (
                  <span className={`block text-[15px] ${done ? 'text-ink' : 'text-muted'}`}>{info[s] || t.stepHint[s]}</span>
                )}
              </span>
            </>
          );
          const rowCls = `relative flex min-h-[60px] w-full items-center gap-3.5 rounded-lg px-2.5 py-2 text-left ${
            on ? 'bg-mint' : isNext ? 'ring-1 ring-inset ring-petrol/30' : ''
          }`;
          return (
            <li key={s} className="relative">
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className={`absolute bottom-[-30px] left-[25px] top-[30px] w-0.5 ${i < last ? 'bg-teal' : 'bg-line'}`} />
              )}
              {s === 'new' ? (
                <div className={rowCls}>{row}</div>
              ) : (
                <button type="button" onClick={tap} aria-expanded={s === 'contacted' && !done ? undefined : expanded} className={`${rowCls} ${on ? '' : 'hover:bg-mint'}`}>
                  {row}
                  <span className="shrink-0 text-[15px] font-semibold text-petrol underline underline-offset-4">
                    {done ? t.edit : s === 'contacted' ? t.markDone : t.addShort}
                  </span>
                </button>
              )}
              {expanded && (
                <div className="relative z-10 my-2 rounded-xl border border-line bg-[#F6FAF9] p-4">
                  {s === 'contacted' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={close} className={btnLight}>{t.cancel}</button>
                      <Remove t={t} onClick={() => { updateContact(c.id, { contactedAt: null }); close(); }} />
                    </div>
                  )}
                  {s === 'consult' && <ConsultForm c={c} t={t} onClose={close} />}
                  {s === 'quote' && <QuoteForm c={c} t={t} onClose={close} />}
                  {s === 'treatment' && <PlanForm c={c} t={t} onClose={close} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 border-t border-line pt-4">
        {c.outcome ? (
          <div className={`flex items-center justify-between gap-3 rounded-lg bg-mint px-4 py-2 text-petrol`}>
            <span className="inline-flex items-center gap-2.5 text-base font-semibold"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[c.outcome]}`} />{t.status[c.outcome]}</span>
            <button type="button" onClick={() => setOutcome(c.id, null)} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline underline-offset-4">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t.reopen}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setOutcome(c.id, 'done')} className={btnLight}>
              <Check className="h-5 w-5 text-teal-hover" aria-hidden="true" /> {t.finish}
            </button>
            <button type="button" onClick={() => setOutcome(c.id, 'lost')} className={btnLight}>
              <X className="h-5 w-5 text-rose-700" aria-hidden="true" /> {t.status.lost}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Remove({ t, onClick }) {
  return (
    <button type="button" onClick={onClick} className="min-h-12 rounded-lg px-3 text-base font-semibold text-red-700 hover:bg-white">{t.removeStep}</button>
  );
}

function FormButtons({ t, filled, onClose, onRemove }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      {filled ? <Remove t={t} onClick={onRemove} /> : <button type="button" onClick={onClose} className={btnLight}>{t.cancel}</button>}
      <button type="submit" className={btnPrimary}>{t.save}</button>
    </div>
  );
}

const ErrorLine = ({ id, children }) => <p id={id} role="alert" className="mt-2 text-[15px] font-semibold text-red-700">{children}</p>;

function ConsultForm({ c, t, onClose }) {
  const [v, setV] = useState(c.appointment ?? { type: 'online', date: '', time: '' });
  const [error, setError] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!v.date) return setError(true);
    saveAppointment(c.id, v);
    onClose();
  };
  return (
    <form onSubmit={submit} noValidate>
      <div role="group" aria-label={t.step.consult} className="grid gap-2">
        {APPOINTMENT_TYPES.map((k) => (
          <button key={k} type="button" aria-pressed={v.type === k} onClick={() => setV({ ...v, type: k })}
            className={`min-h-12 rounded-lg border px-4 text-left text-base font-semibold ${v.type === k ? 'border-petrol bg-petrol text-white' : 'border-petrol/20 bg-white text-petrol'}`}>
            {t.appointment[k]}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2">
        <div>
          <label htmlFor="j-date" className={labelCls}>{t.date}</label>
          <input id="j-date" type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} aria-invalid={error && !v.date} className={fieldCls} />
        </div>
        <div>
          <label htmlFor="j-time" className={labelCls}>{t.time}</label>
          <input id="j-time" type="time" value={v.time} onChange={(e) => setV({ ...v, time: e.target.value })} className={fieldCls} />
        </div>
      </div>
      {error && !v.date && <ErrorLine>{t.errDate}</ErrorLine>}
      <FormButtons t={t} filled={!!c.appointment} onClose={onClose} onRemove={() => { updateContact(c.id, { appointment: null }); onClose(); }} />
    </form>
  );
}

function QuoteForm({ c, t, onClose }) {
  const [amount, setAmount] = useState(c.quote?.amount ? String(c.quote.amount) : '');
  const [error, setError] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    // Whole euros; accepts "2.400", "2 400" and "2400,00".
    const n = Number(amount.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, ''));
    if (!n) return setError(true);
    saveQuote(c.id, { amount: n });
    onClose();
  };
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="j-amount" className={labelCls}>{t.amount}</label>
      <div className="relative">
        <input id="j-amount" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={error} className={`${fieldCls} !pr-10 text-lg font-semibold`} />
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-muted">€</span>
      </div>
      {error && <ErrorLine>{t.errAmount}</ErrorLine>}
      <FormButtons t={t} filled={!!c.quote} onClose={onClose} onRemove={() => { updateContact(c.id, { quote: null }); onClose(); }} />
    </form>
  );
}

function PlanForm({ c, t, onClose }) {
  const [v, setV] = useState(c.plan ?? { start: '', end: '' });
  const [clinic, setClinic] = useState(c.clinic);
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!v.start) return setError(t.errDate);
    if (v.end && v.end < v.start) return setError(t.errEnd);
    savePlan(c.id, v, clinic);
    onClose();
  };
  return (
    <form onSubmit={submit} noValidate>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="j-start" className={labelCls}>{t.arrival}</label>
          <input id="j-start" type="date" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} className={fieldCls} />
        </div>
        <div>
          <label htmlFor="j-end" className={labelCls}>{t.departure}</label>
          <input id="j-end" type="date" min={v.start || isoDay()} value={v.end} onChange={(e) => setV({ ...v, end: e.target.value })} className={fieldCls} />
        </div>
      </div>
      <label htmlFor="j-clinic" className={`${labelCls} mt-3`}>{t.clinicLabel}</label>
      <select id="j-clinic" value={clinic} onChange={(e) => setClinic(e.target.value)} className={fieldCls}>
        {CLINICS.map((k) => <option key={k} value={k}>{k ? t.clinic(k) : t.clinicNone}</option>)}
      </select>
      {error && <ErrorLine>{error}</ErrorLine>}
      <FormButtons t={t} filled={!!c.plan} onClose={onClose} onRemove={() => { updateContact(c.id, { plan: null }); onClose(); }} />
    </form>
  );
}
