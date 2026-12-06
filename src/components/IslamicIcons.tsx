import React from 'react';

export const DiwanLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="diwanBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#065F46" />
        <stop offset="100%" stopColor="#022C22" />
      </linearGradient>
      <linearGradient id="diwanGold" x1="20" y1="15" x2="100" y2="105" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F0D48A" />
        <stop offset="55%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9A7228" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="112" height="112" rx="28" fill="url(#diwanBg)" stroke="url(#diwanGold)" strokeWidth="2.5" />
    {/* 8-point subtle Islamic star */}
    <path
      d="M60 14L70 30L88 26L84 44L100 54L86 66L90 84L72 82L60 98L48 82L30 84L34 66L20 54L36 44L32 26L50 30L60 14Z"
      stroke="url(#diwanGold)"
      strokeOpacity="0.28"
      strokeWidth="1.5"
    />
    {/* Crescent Moon */}
    <path
      d="M66 25C58.5 26.5 53 33.1 53 41C53 49.8 60.2 57 69 57C73.6 57 77.7 55.1 80.6 52C76.6 58.6 69.3 63 61 63C48.8 63 39 53.2 39 41C39 29.8 47.4 20.6 58.3 19.2C61.2 20.5 63.8 22.5 66 25Z"
      fill="url(#diwanGold)"
    />
    {/* Open Quran / Book */}
    <path
      d="M28 66C38 62 50 63 60 71C70 63 82 62 92 66V90C82 86 70 87 60 94C50 87 38 86 28 90V66Z"
      fill="#FAF6EE"
      fillOpacity="0.14"
      stroke="url(#diwanGold)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M60 71V94" stroke="url(#diwanGold)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M36 74C43 72 50 73 55 77" stroke="url(#diwanGold)" strokeWidth="2" strokeLinecap="round" />
    <path d="M84 74C77 72 70 73 65 77" stroke="url(#diwanGold)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IslamicDivider: React.FC<{ className?: string }> = ({ className = 'w-full h-5' }) => (
  <svg viewBox="0 0 320 20" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="0" y1="10" x2="128" y2="10" stroke="var(--gold)" strokeOpacity="0.45" strokeWidth="1" />
    <path d="M160 2L168 10L160 18L152 10L160 2Z" fill="var(--gold)" fillOpacity="0.85" />
    <path d="M142 6L146 10L142 14L138 10L142 6Z" fill="var(--accent)" fillOpacity="0.7" />
    <path d="M178 6L182 10L178 14L174 10L178 6Z" fill="var(--accent)" fillOpacity="0.7" />
    <line x1="192" y1="10" x2="320" y2="10" stroke="var(--gold)" strokeOpacity="0.45" strokeWidth="1" />
  </svg>
);

export const QuranFrameBadge: React.FC<{ number: number }> = ({ number }) => (
  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
    <svg viewBox="0 0 44 44" className="w-10 h-10" fill="none">
      <path
        d="M22 2L27.5 7.5H36.5V16.5L42 22L36.5 27.5V36.5H27.5L22 42L16.5 36.5H7.5V27.5L2 22L7.5 16.5V7.5H16.5L22 2Z"
        fill="var(--gold-soft)"
        stroke="var(--gold)"
        strokeWidth="1.5"
      />
    </svg>
    <span className="absolute text-xs font-bold" style={{ color: 'var(--accent)' }}>
      {number}
    </span>
  </div>
);
