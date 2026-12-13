export function BrandLogo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brandBg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id="brandStroke" x1="8" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Rounded Emblem Base */}
      <rect x="1.5" y="1.5" width="33" height="33" rx="9" fill="url(#brandBg)" />
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="9"
        stroke="white"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Orthogonal System Connector Lines */}
      <path
        d="M14.5 11.5H18C19.1046 11.5 20 12.3954 20 13.5V22.5C20 23.6046 19.1046 24.5 18 24.5H14.5M20 18H23"
        stroke="url(#brandStroke)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Top-Left Service Node */}
      <rect x="7" y="8" width="8" height="7" rx="2.2" fill="white" />

      {/* Bottom-Left Database / Storage Node */}
      <rect x="7" y="21" width="8" height="7" rx="2.2" fill="#A5F3FC" />

      {/* Right Target / Gateway Node */}
      <rect x="22" y="13.5" width="7.5" height="9" rx="2.4" fill="white" />

      {/* Flow Junction Accent */}
      <circle cx="20" cy="18" r="2" fill="#38BDF8" stroke="#312E81" strokeWidth="1" />
    </svg>
  );
}
