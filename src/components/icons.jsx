// Brand icons not available in lucide-react.

export function WhatsAppIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

export function ToothIcon({ className = 'h-6 w-6', strokeWidth = 1.8, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M7.5 3.5C5 3.5 3.5 5.6 3.5 8.2c0 2.2.9 3.5 1.4 5.3.6 2.1.8 7 2.7 7 1.6 0 1.6-3.7 2.4-5.4.5-1 1.1-1.5 2-1.5s1.5.5 2 1.5c.8 1.7.8 5.4 2.4 5.4 1.9 0 2.1-4.9 2.7-7 .5-1.8 1.4-3.1 1.4-5.3 0-2.6-1.5-4.7-4-4.7-1.7 0-2.6.9-4.5.9s-2.8-.9-4.5-.9Z" />
    </svg>
  );
}

/** Tooth with a small leaf: the brand mark. */
export function BrandMark({ className = 'h-10 w-10' }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-mint text-teal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" className="h-[70%] w-[70%]">
        <path d="M10 6.5c-3 0-5 2.5-5 5.6 0 2.7 1.1 4.3 1.8 6.6.7 2.6 1 8.3 3.3 8.3 2 0 2-4.4 3-6.5.6-1.2 1.3-1.8 2.4-1.8s1.8.6 2.4 1.8c1 2.1 1 6.5 3 6.5 2.3 0 2.6-5.7 3.3-8.3.7-2.3 1.8-3.9 1.8-6.6 0-3.1-2-5.6-5-5.6-2 0-3.2 1.1-5.5 1.1S12 6.5 10 6.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M21.5 2.5c-3.2.2-5 2.2-5 4.8 2.8.1 4.8-1.7 5-4.8Z" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Flag({ code, className = 'h-3.5 w-5' }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      alt=""
      aria-hidden="true"
      width="20"
      height="14"
      loading="lazy"
      className={`rounded-[2px] object-cover shadow-sm ${className}`}
    />
  );
}
