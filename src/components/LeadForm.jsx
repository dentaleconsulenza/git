import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { contacts, phonePrefixes } from '../data/site.js';
import { sendLead } from '../data/sendLead.js';
import { T as CRM } from '../admin/i18n.js';
import { WhatsAppIcon } from './icons.jsx';
import { FORM_TREATMENTS, addContact } from '../admin/store.js';
import { Button, CheckItem, Reveal, Rich, WaButton } from './ui.jsx';

const EMPTY = { name: '', prefix: '+39', phone: '', q1: '', privacy: false };

const TOTAL = 3; // 1: name, 2: treatment, 3: phone + privacy

/** Errors for a single step, so each question is checked before moving on. */
function validate(step, v) {
  const e = {};
  if (step === 1 && v.name.trim().length < 2) e.name = true;
  if (step === 3) {
    if (v.phone.replace(/\D/g, '').length < 6) e.phone = true;
    if (!v.privacy) e.privacy = true;
  }
  return e;
}

const inputCls = (err) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 transition-colors focus:border-teal focus:outline-none focus:ring-4 focus:ring-teal/15 ${
    err ? 'border-red-500' : 'border-line'
  }`;

function ErrorText({ id, show, children }) {
  if (!show) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-red-600">
      {children}
    </p>
  );
}

export default function LeadForm() {
  const { t, lang, waLink } = useI18n();
  const [values, setValues] = useState(EMPTY);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | failed | done
  const stepRef = useRef(null);
  const moved = useRef(false);

  // After a step change, move focus to the new question (never on first page load).
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    stepRef.current?.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
  }, [step, status]);

  const goTo = (n) => {
    moved.current = true;
    setErrors({});
    setStep(n);
  };

  const onInput = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [key]: val }));
    setErrors((er) => ({ ...er, [key]: false }));
  };

  const choose = (i) => {
    setValues((v) => ({ ...v, q1: i }));
    goTo(3);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const errs = validate(step, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.name ? 'f-name' : errs.phone ? 'f-phone' : 'f-privacy')?.focus();
      return;
    }
    if (step < TOTAL) {
      goTo(step + 1);
      return;
    }
    setStatus('sending');
    const treatment = FORM_TREATMENTS[values.q1] ?? 'unsure';
    try {
      await sendLead({
        name: values.name.trim(),
        phone: `${values.prefix} ${values.phone.trim()}`,
        treatment: CRM.sq.treatment[treatment],
        language: CRM.sq.lang[lang],
      });
    } catch {
      setStatus('failed');
      return;
    }
    // DEMO: also saved in this browser's CRM demo (/admin/), until the database is connected.
    addContact({
      name: values.name.trim(),
      prefix: values.prefix,
      phone: values.phone.trim(),
      language: lang,
      treatment,
      source: 'form',
    });
    moved.current = true;
    setStatus('done');
  };

  const reset = () => {
    setValues(EMPTY);
    setStatus('idle');
    goTo(1);
  };

  const name = values.name.trim();
  const questionCls = 'block font-display tracking-tight text-xl font-bold leading-snug text-petrol focus:outline-none';

  return (
    <section id="consulenza" className="section relative overflow-hidden bg-petrol text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[480px] w-[480px] rounded-full bg-teal/20 blur-3xl" />
      <div className="container-x relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 [&>*]:min-w-0">
        <Reveal className="lg:pt-6">
          <span className="eyebrow-dark">{t('form.badge')}</span>
          <h2 className="mt-4 text-3xl !text-white sm:text-4xl lg:text-[2.6rem]">
            <Rich text={t('form.title')} highlightClass="text-[#5FC9BB]" />
          </h2>
          <p className="mt-4 text-lg text-white/80">{t('form.text')}</p>
          <ul className="mt-8 space-y-3.5 text-white/90">
            {t('form.checks').map((c) => (
              <CheckItem key={c} dark>{c}</CheckItem>
            ))}
          </ul>
        </Reveal>

        <Reveal>
          <div className="rounded-3xl bg-white p-6 text-ink shadow-lift sm:p-8" ref={stepRef}>
            {status === 'done' ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-mint text-teal">
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </span>
                <h3 tabIndex={-1} data-autofocus className="mt-5 text-3xl focus:outline-none">{t('form.successTitle', { name })}</h3>
                <p className="mt-2 text-lg text-muted">{t('form.successText')}</p>
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-wa-text hover:underline"
                >
                  <WhatsAppIcon className="h-5 w-5" /> {t('form.successWa')}
                </a>
                <button type="button" onClick={reset} className="mt-6 text-sm font-medium text-muted underline underline-offset-4 hover:text-petrol">
                  {t('form.again')}
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-2xl">{t('form.cardTitle')}</h3>
                <WaButton href={waLink()} label={t('form.waCta')} sub={t('wa.subtitle')} size="lg" className="mt-5 w-full" />

                <div className="my-6 flex items-center gap-4 text-sm font-semibold text-petrol">
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                  {t('form.or')}
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>

                <form onSubmit={onSubmit} noValidate>
                  <p className="text-sm font-semibold text-teal-hover">{t('form.progress', { n: step, total: TOTAL })}</p>
                  <div className="mt-2 flex gap-1.5" aria-hidden="true">
                    {Array.from({ length: TOTAL }, (_, i) => (
                      <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-teal' : 'bg-line'}`} />
                    ))}
                  </div>

                  <div className="mt-6 min-h-[190px]">
                    {step === 1 && (
                      <div>
                        <label htmlFor="f-name" className={`mb-3 ${questionCls}`}>{t('form.qName')}</label>
                        <input
                          id="f-name" data-autofocus type="text" autoComplete="given-name" required
                          value={values.name} onChange={onInput('name')}
                          aria-invalid={!!errors.name} aria-describedby={errors.name ? 'f-name-err' : undefined}
                          className={inputCls(errors.name)}
                        />
                        <ErrorText id="f-name-err" show={errors.name}>{t('form.errors.name')}</ErrorText>
                      </div>
                    )}

                    {step === 2 && (
                      <div role="group" aria-labelledby="f-q1">
                        <p id="f-q1" tabIndex={-1} data-autofocus className={`mb-3 break-words ${questionCls}`}>{t('form.q1', { name })}</p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {t('form.q1Options').map((opt, i) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => choose(i)}
                              aria-pressed={values.q1 === i}
                              className={`rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition-colors ${
                                values.q1 === i ? 'border-teal bg-mint text-petrol' : 'border-line bg-white text-petrol hover:border-teal hover:bg-mint'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-4">
                        <div>
                          <label htmlFor="f-phone" className={`mb-3 ${questionCls}`}>{t('form.qPhone')}</label>
                        <div className="flex gap-2">
                          <select
                            aria-label={t('form.prefix')}
                            autoComplete="tel-country-code"
                            value={values.prefix} onChange={onInput('prefix')}
                            className={`${inputCls(false)} !w-[6.5rem] shrink-0 cursor-pointer pr-2`}
                          >
                            {phonePrefixes.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                          <input
                            id="f-phone" data-autofocus type="tel" inputMode="tel" autoComplete="tel-national" required
                            value={values.phone} onChange={onInput('phone')}
                            aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'f-phone-err' : undefined}
                            className={`${inputCls(errors.phone)} min-w-0`}
                          />
                        </div>
                        <ErrorText id="f-phone-err" show={errors.phone}>{t('form.errors.phone')}</ErrorText>
                      </div>
                      <div>
                        <div className="flex items-start gap-3 text-sm text-muted">
                          <input
                            id="f-privacy" type="checkbox" required
                            checked={values.privacy} onChange={onInput('privacy')}
                            aria-invalid={!!errors.privacy} aria-describedby={errors.privacy ? 'f-privacy-err' : undefined}
                            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-teal"
                          />
                          <span>
                            <label htmlFor="f-privacy" className="cursor-pointer">
                              {t('form.privacy')} <span className="text-red-600" aria-hidden="true">*</span>
                            </label>{' '}
                            <a href="#privacy" className="font-medium text-teal-hover underline underline-offset-2">{t('form.privacyLink')}</a>
                          </span>
                        </div>
                        <ErrorText id="f-privacy-err" show={errors.privacy}>{t('form.errors.privacy')}</ErrorText>
                      </div>
                      </div>
                    )}
                  </div>

                  {status === 'failed' && (
                    <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[15px] font-medium text-red-700">
                      {t('form.errors.send')}{' '}
                      <a href={waLink()} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">WhatsApp</a>
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => goTo(step - 1)}
                        disabled={status === 'sending'}
                        className="inline-flex items-center gap-1.5 rounded-full px-2 py-3 text-[15px] font-semibold text-petrol hover:bg-mint sm:px-4 disabled:opacity-60"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        {t('form.back')}
                      </button>
                    )}
                    {step !== 2 && (
                      <Button type="submit" size="md" disabled={status === 'sending'} className="flex-1 disabled:opacity-70">
                        {status === 'sending' ? t('form.sending') : t(step === TOTAL ? 'form.submit' : 'form.next')}
                        {status !== 'sending' && <ArrowRight className="hidden h-5 w-5 sm:block" aria-hidden="true" />}
                      </Button>
                    )}
                  </div>
                </form>

                <p className="mt-5 text-center text-sm text-muted">
                  {t('form.callPrompt')}{' '}
                  <a href={`tel:${contacts.italy.tel}`} className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-petrol hover:underline">
                    <Phone className="h-4 w-4 text-teal" aria-hidden="true" />
                    {contacts.italy.display}
                  </a>
                </p>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
