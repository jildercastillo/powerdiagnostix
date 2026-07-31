import React from 'react';

interface CompanyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light' | 'on-yellow';
  showAppName?: boolean;
  className?: string;
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  size = 'md',
  variant = 'dark',
  showAppName = true,
  className = '',
}) => {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const isOnYellow = variant === 'on-yellow' || variant === 'light';

  // High contrast colors
  const towerColor = isOnYellow ? '#000000' : '#EAB308';
  const sparkColor = isOnYellow ? '#000000' : '#FACC15';
  const mainTextColor = isOnYellow ? 'text-black' : 'text-yellow-500';
  const subTextColor = isOnYellow ? 'text-black font-black' : 'text-zinc-300 font-extrabold';

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {/* Top row: Transmission Tower Icon + CAT ENERGY Text */}
      <div className="flex items-center gap-2.5">
        {/* Transmission Tower Graphic */}
        <div className={`${isSm ? 'h-7 w-auto' : isLg ? 'h-12 w-auto' : 'h-9 w-auto'} flex items-center shrink-0`}>
          <svg
            viewBox="0 0 120 120"
            className={`${isSm ? 'w-7 h-7' : isLg ? 'w-12 h-12' : 'w-9 h-9'}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Electrical Tower Body */}
            <path
              d="M60 10 L38 110 L46 110 L60 40 L74 110 L82 110 Z"
              fill={towerColor}
            />
            {/* Cross Arms */}
            <path
              d="M20 40 H100 M15 62 H105 M10 84 H110"
              stroke={towerColor}
              strokeWidth="7"
              strokeLinecap="square"
            />
            {/* Bracing */}
            <path
              d="M38 40 L82 62 M82 40 L38 62 M32 62 L88 84 M88 62 L32 84"
              stroke={towerColor}
              strokeWidth="5"
            />
            {/* Top Spark */}
            <path
              d="M60 2 L64 16 L56 20 L62 34"
              stroke={sparkColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* CAT ENERGY Main Text */}
        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            <span
              className={`${
                isSm ? 'text-lg' : isLg ? 'text-3xl' : 'text-2xl'
              } font-black tracking-tighter ${mainTextColor} font-sans leading-none uppercase`}
              style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
            >
              CAT ENERGY
            </span>
          </div>

          {/* Subtitle: AUDITORIA, CONSULTORIA Y SERVICIOS EN ENERGIA */}
          <span
            className={`${
              isSm ? 'text-[8px]' : isLg ? 'text-[11px]' : 'text-[9.5px]'
            } ${subTextColor} tracking-wider uppercase leading-none mt-1`}
          >
            AUDITORIA, CONSULTORIA Y SERVICIOS EN ENERGIA
          </span>
        </div>
      </div>

      {/* Optional App Name Badge: PowerDiagnostix */}
      {showAppName && (
        <div className="flex items-center gap-1.5 mt-0.5">
          <span
            className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
              isOnYellow
                ? 'bg-black text-yellow-400 border border-black'
                : 'text-yellow-400 bg-yellow-400/10 border border-yellow-500/30'
            }`}
          >
            PowerDiagnostix
          </span>
          <span className={`text-[10px] font-bold ${isOnYellow ? 'text-black/80' : 'text-zinc-400'}`}>
            • Sistema de Gestión Energética
          </span>
        </div>
      )}
    </div>
  );
};

