import React from 'react';

interface IdealLogoProps {
  className?: string;
  size?: number;
}

export const IdealLogoIcon: React.FC<IdealLogoProps> = ({ className = 'w-9 h-9', size = 36 }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Amber / Gold gradient */}
        <linearGradient id="idealGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>

        {/* Blueprint Cyan / Sky gradient */}
        <linearGradient id="idealCyan" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="60%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>

        {/* Deep Slate structure facet */}
        <linearGradient id="idealDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* Subtle glow filter */}
        <filter id="idealGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#f59e0b" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Rounded container with dark slate fill & subtle border */}
      <rect x="2" y="2" width="44" height="44" rx="10" fill="url(#idealDark)" stroke="#334155" strokeWidth="1.5" />

      {/* Geometric 'I' Architectural Tower Logo */}
      {/* Top Cap / Beam */}
      <path
        d="M12 11h24v4.5H12z"
        fill="url(#idealGold)"
        filter="url(#idealGlow)"
        rx="2"
      />

      {/* Isometric left column facet */}
      <path
        d="M19 18h5v12h-5z"
        fill="url(#idealCyan)"
      />

      {/* Isometric right column facet with gold accent */}
      <path
        d="M24 18h5v12h-5z"
        fill="url(#idealGold)"
      />

      {/* Architectural Cross Beams / Milestone Level lines */}
      <line x1="16" y1="21.5" x2="32" y2="21.5" stroke="#f8fafc" strokeWidth="1" strokeOpacity="0.8" />
      <line x1="16" y1="26.5" x2="32" y2="26.5" stroke="#f8fafc" strokeWidth="1" strokeOpacity="0.8" />

      {/* Base Foundation Beam */}
      <path
        d="M12 32.5h24v4.5H12z"
        fill="url(#idealGold)"
        rx="2"
      />

      {/* Center dynamic diamond node */}
      <polygon
        points="24,22 26.5,24 24,26 21.5,24"
        fill="#ffffff"
      />
    </svg>
  );
};

export const IdealBrandText: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex flex-col ${className}`}>
      <span className="text-xl font-black tracking-wider text-white whitespace-nowrap block leading-none font-mono">
        IDEAL
      </span>
      <span className="text-[9px] font-bold tracking-widest text-amber-400 uppercase leading-tight mt-0.5">
        ניהול ופיקוח פרויקטים
      </span>
    </div>
  );
};
