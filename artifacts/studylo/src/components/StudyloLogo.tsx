export function StudyloLogo({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      {/* Rounded square background with gradient */}
      <rect width="36" height="36" rx="10" fill="url(#bg)" />

      {/* Open book — left page */}
      <path
        d="M10 11C10 11 13 10 18 11.5V25C13 23.5 10 24.5 10 24.5V11Z"
        fill="white"
        opacity="0.92"
      />
      {/* Open book — right page */}
      <path
        d="M18 11.5C23 10 26 11 26 11V24.5C26 24.5 23 23.5 18 25V11.5Z"
        fill="white"
        opacity="0.7"
      />
      {/* Book spine */}
      <line x1="18" y1="11.5" x2="18" y2="25" stroke="url(#bg)" strokeWidth="1.2" opacity="0.5" />

      {/* Lightning bolt — top right */}
      <path
        d="M24 7L21.5 13H24L20.5 20L28 11H25L27 7Z"
        fill="url(#spark)"
        opacity="0.9"
      />

      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="spark" x1="20" y1="7" x2="27" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0ABFC" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
    </svg>
  );
}
