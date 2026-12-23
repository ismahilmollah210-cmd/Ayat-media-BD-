import React from 'react';

interface LogoMarkProps {
  logoDataUrl: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LogoMark({ logoDataUrl, size = 'md' }: LogoMarkProps) {
  const dimensions =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-16 h-16' : 'w-10 h-10';

  if (logoDataUrl) {
    return (
      <div
        className={`${dimensions} rounded-lg overflow-hidden bg-[#070C1B] border border-[#D4AF37]/40 flex items-center justify-center shrink-0`}
      >
        <img
          src={logoDataUrl}
          alt="AYAT MEDIA BD অফিসিয়াল লোগো"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dimensions} rounded-lg bg-[#0B1224] border border-[#D4AF37]/45 flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="w-3/4 h-3/4" fill="none">
        <path
          d="M20 5L33 32H26.5L20 17.5L13.5 32H7L20 5Z"
          stroke="#E5C158"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M14.5 26H25.5" stroke="#5DA9FF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
