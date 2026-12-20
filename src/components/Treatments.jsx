import { useRef, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { SectionHeader, WaButton } from './ui.jsx';

/*
 * One drawing per treatment, all on the same 64 x 84 canvas with the gum line at y = 44:
 * what you see is above it, what holds it is below.
 */
const LINE = '#0F3B3D';
const METAL = '#2A9D8F';
const GOLD = '#F0B34F';
const CROWN = 'M17 44c-2.2-8-3.4-16-1.4-23.5C17.200 14.500 22.500 12.500 27 14.300c3.200 1.300 6.800 1.300 10 0 4.500-1.800 9.800.2 11.400 6.200C50.400 28 49.200 36 47 44Z';
const ROOTS = 'M17 44c1.200 12 3 26.500 7.200 28 3.600 1.200 3.400-12.500 7.800-12.500s4.200 13.700 7.800 12.500C44 70.500 45.800 56 47 44Z';
const ink = { stroke: LINE, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' };

/** Implant screw, its top on the gum line. */
function Screw({ x, w = 9, h = 30, tilt = 0 }) {
  const threads = [0.28, 0.46, 0.64, 0.82];
  return (
    <g transform={`translate(${x} 44) rotate(${tilt})`}>
      <path d={`M${-w / 2} 0h${w}l${-w * 0.14} ${h * 0.86}q${-w * 0.36} ${h * 0.14} ${-w * 0.72} 0Z`} fill={METAL} {...ink} strokeWidth={1.4} />
      {threads.map((y) => <path key={y} d={`M${-w * 0.62} ${h * y}l${w * 1.24} ${-h * 0.06}`} {...ink} strokeWidth={1.3} />)}
    </g>
  );
}

/** A row of joined teeth. */
function Bridge({ y = 24, n = 5, fill = '#fff' }) {
  const w = 54 / n;
  return Array.from({ length: n }, (_, i) => (
    <path
      key={i} fill={fill} {...ink} strokeWidth={1.6}
      d={`M${5 + i * w} ${y + 20}v-13q0-6 ${w * 0.5}-6t${w * 0.5} 6v13Z`}
    />
  ));
}

const DRAWINGS = [
  // Implant: crown on a screw
  <><Screw x={32} w={13} h={32} /><path d={CROWN} fill="#fff" {...ink} /></>,
  // All-on-4
  <><Screw x={12} w={6.500} h={27} tilt={-12} /><Screw x={25} w={6.500} h={27} /><Screw x={39} w={6.500} h={27} /><Screw x={52} w={6.500} h={27} tilt={12} /><Bridge /></>,
  // All-on-6
  <>{[9.500, 18.500, 27.500, 36.500, 45.500, 54.500].map((x) => <Screw key={x} x={x} w={5.200} h={25} />)}<Bridge n={6} /></>,
  // Veneer: a thin shell in front of a healthy tooth
  <><path d={ROOTS} fill="#fff" {...ink} /><path d={CROWN} fill="#fff" {...ink} /><path d="M17.500 41c-2-7-3.100-14-1.300-20.200C17.800 15 22.500 13.200 27 14.800c-4 6-5 16-3.500 26.200Z" fill={GOLD} {...ink} transform="translate(-8 -2)" /></>,
  // Zirconia crown going onto a prepared tooth
  <><path d={ROOTS} fill="#fff" {...ink} /><path d="M22 44l2.500-11q7.500-3 15 0L42 44Z" fill="#fff" {...ink} /><path d={CROWN} fill={GOLD} {...ink} transform="translate(5.800 -5) scale(.82)" /></>,
  // Denture: teeth on their own base, resting on the gum
  <><Bridge y={11} n={6} /><path d="M4 31h56q1 11-5 11H9Q3 42 4 31Z" fill="#E99C8B" {...ink} /></>,
  // Bone graft: new bone filling the gap, ready for an implant
  <>
    <path d="M17 44c0 18 5 30 15 30s15-12 15-30Z" fill="#fff" {...ink} />
    {[[24, 51], [32, 49.500], [40, 51], [28, 58], [36, 58], [24.500, 63], [32, 65], [39.500, 63], [32, 71]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="3.100" fill={GOLD} {...ink} strokeWidth={1.2} />)}
    <path d={CROWN} fill="none" {...ink} strokeDasharray="3 3.500" />
  </>,
  // Smile
  <>
    <path d="M6 33q26 12 52 0-5 27-26 27T6 33Z" fill="#fff" {...ink} />
    <path d="M14.500 36.500v12M23 38.400v18M32 39v21M41 38.400v18M49.500 36.500v12" fill="none" {...ink} strokeWidth={1.4} />
    <path d="M48 8q1.500 7.500 9 9-7.500 1.500-9 9-1.500-7.500-9-9 7.500-1.500 9-9Z" fill={GOLD} {...ink} strokeWidth={1.5} />
  </>,
];

/* 6.10 Treatments: a row of teeth; tap one to read about it */
export default function Treatments() {
  const { t, waLink } = useI18n();
  const items = t('treatments.items');
  const [at, setAt] = useState(0);
  const tabs = useRef([]);

  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + items.length) % items.length;
    setAt(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="trattamenti" className="section bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('treatments.eyebrow')} title={t('treatments.title')} />

        <div className="mt-10 overflow-hidden rounded-3xl border border-line">
          <div role="tablist" aria-label={t('treatments.eyebrow')} onKeyDown={onKey} className="grid grid-cols-4 lg:grid-cols-8">
            {items.map((it, i) => {
              const on = i === at;
              return (
                <button
                  key={it.name} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`treatment-${i}`}
                  aria-selected={on} aria-controls="treatment-panel" tabIndex={on ? 0 : -1} onClick={() => setAt(i)}
                  className="group flex flex-col focus-visible:-outline-offset-4"
                >
                  <span className={`relative block w-[calc(100%+1px)] transition-colors duration-300 ${on ? 'bg-[#9AD1C7]' : 'bg-mint group-hover:bg-[#CFE8E3]'}`}>
                    {/* Below the gum line (44/84 of the drawing) */}
                    <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 top-[52.4%] transition-colors duration-300 ${on ? 'bg-[#F0B9A6]' : 'bg-[#F9E3DA] group-hover:bg-[#F5D3C6]'}`} />
                    <svg viewBox="0 0 64 84" aria-hidden="true" className="relative mx-auto block h-28 sm:h-32">{DRAWINGS[i]}</svg>
                  </span>
                  <span className={`flex w-full flex-1 items-center justify-center px-1 py-2.5 text-center text-[13px] leading-tight transition-colors sm:text-[15px] ${on ? 'bg-petrol font-semibold text-white' : 'bg-white font-medium text-petrol'}`}>
                    {it.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel" id="treatment-panel" aria-labelledby={`treatment-${at}`}
            className="flex flex-col gap-5 bg-petrol px-5 py-6 text-white sm:px-8 md:flex-row md:items-center md:justify-between"
          >
            <div className="md:max-w-xl">
              <h3 className="text-2xl !text-white">{items[at].name}</h3>
              <p className="mt-1.5 min-h-[3.4rem] text-lg leading-snug text-white/90 md:min-h-0">{items[at].text}</p>
            </div>
            <WaButton href={waLink(t('wa.treatment', { treatment: items[at].name }))} label={t('treatments.ask')} sub={t('wa.subtitle')} className="shrink-0" />
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-3xl text-center text-[15px] text-muted">{t('treatments.note')}</p>
      </div>
    </section>
  );
}
