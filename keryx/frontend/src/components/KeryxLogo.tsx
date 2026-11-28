interface KeryxLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Símbolo Keryx: duas curvas entrelaçadas inspiradas no caduceu transformadas em
 * fluxo dinâmico de precisão (entrada de pedido -> produto acabado).
 */
export function KeryxLogo({ variant = 'light', size = 'md' }: KeryxLogoProps) {
  const iconDim = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textColor = variant === 'light' ? 'text-white' : 'text-[#0F172A]';
  const subColor = variant === 'light' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill={variant === 'light' ? '#1E293B' : '#0F172A'}
          stroke="#334155"
          strokeWidth="1"
        />
        {/* Eixo de precisão central */}
        <line x1="16" y1="6" x2="16" y2="26" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
        {/* Fluxos entrelaçados estilo caduceu vetorial */}
        <path
          d="M9 10C9 10 13 13.5 16 13.5C19 13.5 23 10 23 10"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M9.5 17.5C12 15 20 20 22.5 17.5"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M22.5 14.5C20 17 12 12 9.5 14.5"
          stroke="#10B981"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="16" cy="7" r="1.8" fill="#06B6D4" />
      </svg>
      <div className="leading-none">
        <span className={`font-bold tracking-tight text-lg ${textColor}`}>Keryx</span>
        {size === 'lg' && (
          <span className={`block text-[10px] font-medium tracking-widest uppercase mt-0.5 ${subColor}`}>
            Precision B2B
          </span>
        )}
      </div>
    </div>
  );
}
