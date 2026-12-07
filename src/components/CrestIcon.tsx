export function CrestIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 6C24.5 11.5 17 12.5 13 13V31C13 44.5 21.8 53.6 32 58C42.2 53.6 51 44.5 51 31V13C47 12.5 39.5 11.5 32 6Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M32 10.5C26 14.5 20.5 15.5 17 16V30.5C17 41.2 23.8 48.8 32 52.8C40.2 48.8 47 41.2 47 30.5V16C43.5 15.5 38 14.5 32 10.5Z"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.55"
      />
      {/* Olive branches */}
      <path
        d="M22 39C22 31 26 24.5 32 20.5C38 24.5 42 31 42 39"
        stroke="#b48f4c"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M25.5 34.5C27.5 33 29.5 33.5 31 35M38.5 34.5C36.5 33 34.5 33.5 33 35M27 28.5C28.8 27.2 30.4 27.6 31.6 29M37 28.5C35.2 27.2 33.6 27.6 32.4 29"
        stroke="#b48f4c"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="32" cy="18" r="1.4" fill="#b48f4c" />
    </svg>
  );
}
