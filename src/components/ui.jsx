import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { WhatsAppIcon } from './icons.jsx';
import { unsplash } from '../data/site.js';

/** "All-on-4" must never break across two lines. */
const keepTogether = (text) =>
  text.split(/(All-on-\d)/).map((x, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{x}</span> : x));

/** Renders "*text*" segments as teal highlights. */
export function Rich({ text, highlightClass = 'text-teal' }) {
  if (typeof text !== 'string') return null;
  const parts = text.split(/\*(.+?)\*/g);
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} className={highlightClass}>{keepTogether(p)}</span>
    ) : (
      <span key={i}>{keepTogether(p)}</span>
    )
  );
}

/** Static wrapper (no scroll animation). `delay` is accepted and ignored. */
// eslint-disable-next-line no-unused-vars
export function Reveal({ as: Tag = 'div', delay, className = '', children, ...props }) {
  return (
    <Tag className={className} {...props}>
      {children}
    </Tag>
  );
}

export function SectionHeader({ eyebrow, title, text, dark = false, center = true, className = '' }) {
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && <span className={dark ? 'eyebrow-dark' : 'eyebrow'}>{eyebrow}</span>}
      <h2 className={`mt-4 text-3xl sm:text-4xl lg:text-[2.6rem] ${dark ? '!text-white' : ''}`}>
        <Rich text={title} highlightClass={dark ? 'text-[#5FC9BB]' : 'text-teal'} />
      </h2>
      {text && (
        <p className={`mt-4 text-lg ${dark ? 'text-white/80' : 'text-muted'}`}>{text}</p>
      )}
    </Reveal>
  );
}

const base =
  'inline-flex items-center justify-center gap-2 text-center sm:whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-offset-4 active:scale-[0.98]';

export function Button({ href, variant = 'primary', size = 'md', className = '', children, ...props }) {
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-[15px]',
    lg: 'px-7 py-3.5 text-base',
  };
  const variants = {
    primary: 'bg-teal text-white shadow-soft hover:bg-teal-hover hover:shadow-lift',
    outline: 'border-2 border-teal text-petrol hover:bg-teal hover:text-white',
    white: 'bg-white text-petrol shadow-soft hover:bg-mint',
    ghostDark: 'border-2 border-white/40 text-white hover:border-white hover:bg-white/10',
  };
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (href) {
    return (
      <a href={href} className={cls} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

/** Green WhatsApp pill. Optional small subtitle under the label. */
export function WaButton({ href, label, sub, size = 'md', className = '' }) {
  const pad = size === 'lg' ? 'px-7 py-3' : size === 'sm' ? 'px-4 py-2' : 'px-6 py-2.5';
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${pad} bg-wa text-white shadow-soft hover:bg-wa-hover hover:shadow-lift ${className}`}
    >
      <WhatsAppIcon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      <span className="flex flex-col items-start text-left leading-tight">
        <span className={size === 'sm' ? 'text-sm' : 'text-[15px]'}>{label}</span>
        {sub && <span className="text-[11px] font-medium text-white/85">{sub}</span>}
      </span>
    </a>
  );
}

export function Img({ id, alt, w = 1200, h, className = '', eager = false, sizes = '(min-width: 1024px) 50vw, 100vw' }) {
  const ratio = h ? h / w : null;
  const src = (width) => unsplash(id, width, ratio ? Math.round(width * ratio) : undefined);
  return (
    <img
      src={src(w)}
      srcSet={`${src(Math.round(w / 2))} ${Math.round(w / 2)}w, ${src(w)} ${w}w, ${src(Math.min(w * 1.6, 2000) | 0)} ${Math.min(w * 1.6, 2000) | 0}w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Silent looping clip from public/video (name.mp4 + name.jpg). Loads only when it comes
 * near the screen and stops when it leaves; just the picture for less motion or saved data.
 */
export function LoopVideo({ name, alt, className = '' }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const [src, setSrc] = useState(null);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false); // stopped by hand: do not restart on scroll

  useEffect(() => {
    const v = ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
    if (!v || still) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return v.pause();
      setSrc(`/video/${name}.mp4`);
      if (!stopped.current) v.play().catch(() => {});
    }, { rootMargin: '200px' });
    io.observe(v);
    return () => io.disconnect();
  }, [name]);

  const toggle = () => {
    stopped.current = !stopped.current;
    setPaused(stopped.current);
    if (stopped.current) ref.current?.pause();
    else ref.current?.play().catch(() => {});
  };

  return (
    <div className="relative">
      <video
        ref={ref} src={src ?? undefined} poster={`/video/${name}.jpg`} role="img" aria-label={alt}
        autoPlay muted loop playsInline preload="none" tabIndex={-1} className={`block object-cover ${className}`}
      />
      {src && (
        <button
          type="button" onClick={toggle} aria-label={paused ? t('hero.play') : t('hero.pause')}
          className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-petrol/60 text-white hover:bg-petrol"
        >
          {paused ? <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

export function CheckItem({ children, dark = false, className = '' }) {
  return (
    <li className={`flex items-start gap-3 ${className}`}>
      <span
        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
          dark ? 'bg-teal text-white' : 'bg-mint text-teal'
        }`}
        aria-hidden="true"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
      <span>{children}</span>
    </li>
  );
}
