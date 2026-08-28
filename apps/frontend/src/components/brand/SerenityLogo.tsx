interface SerenityLogoProps {
  className?: string;
  priority?: boolean;
}

export function SerenityLogo({ className = '', priority = false }: SerenityLogoProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      role="img"
      aria-label="Serenity - AI based mindcare and companion"
      className={className}
      data-priority={priority || undefined}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="serenity-orbit" x1="14" y1="12" x2="82" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#638C72" />
          <stop offset="0.52" stopColor="#8FA89B" />
          <stop offset="1" stopColor="#A9C4B2" />
        </linearGradient>
        <linearGradient id="serenity-core" x1="28" y1="18" x2="72" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E3EBE5" />
          <stop offset="0.48" stopColor="#638C72" />
          <stop offset="1" stopColor="#4E715B" />
        </linearGradient>
        <filter id="serenity-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d="M72.5 14.5a37 37 0 1 0 8.8 48.2"
        fill="none"
        stroke="url(#serenity-orbit)"
        strokeLinecap="round"
        strokeWidth="2.5"
        opacity=".9"
      />
      <circle cx="72.5" cy="14.5" r="3.5" fill="#638C72" filter="url(#serenity-glow)" />

      <path
        d="M55.3 19.2c-12.6 4.6-21.1 15.3-21.1 28.2 0 15.2 11.3 21.3 22.1 26.5 7.8 3.8 12.7 7 12.7 12.7"
        fill="none"
        stroke="url(#serenity-core)"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <path
        d="M54.6 19.5c6.4 5.7 10.2 11.2 10.2 17.2 0 7.1-5 10.8-10.4 14.8-6.2 4.6-12.8 9.6-12.8 19.6"
        fill="none"
        stroke="#F8FAFC"
        strokeLinecap="round"
        strokeWidth="2.4"
        opacity=".92"
      />
      <path
        d="M38.5 67.5c5.4 4.7 12.2 6.7 19.1 6.5-4.9 4.2-10.4 6.2-16.5 6.2-1.2-4.2-2.1-8.4-2.6-12.7Z"
        fill="url(#serenity-orbit)"
        opacity=".85"
      />
      <path
        d="M58.7 77.7c5.2-1.7 10.4-5.2 14.6-10.4-.4 7.9-4.9 14.2-13.7 18.4-1.3-2.7-1.6-5.3-.9-8Z"
        fill="url(#serenity-core)"
      />
      <circle cx="42" cy="26" r="1.2" fill="#F8FAFC" />
      <circle cx="48" cy="22" r=".8" fill="#F8FAFC" opacity=".8" />
    </svg>
  );
}
