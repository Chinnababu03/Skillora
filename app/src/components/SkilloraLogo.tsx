interface SkilloraLogoProps {
  variant?: 'full' | 'mark';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SkilloraLogo({
  variant = 'full',
  tone = 'light',
  className = '',
}: SkilloraLogoProps) {
  const wordmarkColor = tone === 'light' ? 'text-white' : 'text-navy dark:text-cloud';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#705CFF" />
        <path
          d="M9 22H14V18H18V14H23"
          stroke="#B9F36A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 11L23 14L20 17"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {variant === 'full' ? (
        <span
          className={`font-display text-xl font-extrabold tracking-tight lowercase ${wordmarkColor}`}
        >
          skillora
        </span>
      ) : null}
    </span>
  );
}
