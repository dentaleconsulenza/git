import { useEffect, useRef, useState } from 'react';

const DOT = 56; // diameter of the numbered circle

/**
 * Numbered steps joined by a line that fills as the page is scrolled:
 * a marker travels from 1 to the last step and lights each one as it arrives.
 */
export default function Steps({ steps }) {
  const list = useRef(null);
  const fill = useRef(null);
  const marker = useRef(null);
  const track = useRef(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const ol = list.current;
    let frame = 0;

    const update = () => {
      frame = 0;
      const centres = [...ol.children].map((li) => li.offsetTop + DOT / 2);
      const first = centres[0];
      const last = centres[centres.length - 1];
      // The reading line sits a little below the middle of the screen.
      const reading = window.innerHeight * 0.58 - ol.getBoundingClientRect().top;
      const y = Math.min(Math.max(reading, first), last);
      track.current.style.height = `${last - first}px`;
      fill.current.style.transform = `scaleY(${(y - first) / (last - first)})`;
      marker.current.style.transform = `translateY(${y - first}px)`;
      // A step lights up when the marker reaches the edge of its circle.
      setCurrent(Math.max(0, centres.findLastIndex((c) => c - DOT / 2 <= y)));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const size = new ResizeObserver(queue); // text length changes with the language
    size.observe(ol);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      size.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <div ref={track} aria-hidden="true" className="absolute left-[26px] top-7 w-1 rounded-full bg-[#CFE8E3]">
        <span ref={fill} className="absolute inset-0 origin-top rounded-full bg-teal" style={{ transform: 'scaleY(0)' }} />
        <span ref={marker} className="absolute -left-1.5 -top-2 h-4 w-4 rounded-full bg-petrol ring-4 ring-teal/30" />
      </div>
      <ol ref={list}>
      {steps.map((s, i) => {
        const reached = i <= current;
        const on = i === current;
        return (
          <li key={i} className="relative flex gap-5 pb-8 last:pb-0">
            <span
              className={`relative z-10 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 font-display text-lg font-bold tracking-tight transition-all duration-300 ${
                on ? 'scale-110 border-white bg-petrol text-white shadow-lift' : reached ? 'border-white bg-teal-hover text-white' : 'border-[#CFE8E3] bg-white text-petrol'
              }`}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className={`flex-1 rounded-2xl border bg-white p-5 transition-all duration-300 ${on ? 'border-teal shadow-lift' : 'border-line shadow-none'}`}>
              <h3 className="text-lg">{s.title}</h3>
              <p className="mt-1.5 text-[15px] text-muted">{s.text}</p>
            </div>
          </li>
        );
      })}
      </ol>
    </div>
  );
}
