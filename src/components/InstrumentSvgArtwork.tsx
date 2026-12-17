interface InstrumentSvgProps {
  variant: 'kenong' | 'gender' | 'gambang' | 'rebab' | 'pandai' | 'voyager';
  className?: string;
}

export function InstrumentSvgArtwork({ variant, className = '' }: InstrumentSvgProps) {
  if (variant === 'kenong') {
    return (
      <svg viewBox="0 0 400 300" className={`w-full h-full ${className}`} role="img" aria-label="Kenong and Kethuk bronze kettles illustration">
        <rect width="400" height="300" fill="#EAE3D5" />
        <g opacity="0.18" stroke="#78350F" strokeWidth="1">
          <line x1="24" y1="24" x2="376" y2="24" />
          <line x1="24" y1="276" x2="376" y2="276" />
        </g>
        {/* Teak wooden box base */}
        <rect x="65" y="160" width="160" height="72" rx="6" fill="#4A2C18" stroke="#29170B" strokeWidth="2" />
        <rect x="75" y="170" width="140" height="52" rx="3" fill="#3B2110" />
        {/* Large Kenong kettle */}
        <ellipse cx="145" cy="158" rx="68" ry="22" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <path d="M84 158 C84 102, 206 102, 206 158 Z" fill="url(#bronzeGrad)" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="145" cy="112" rx="18" ry="11" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        {/* Smaller Kethuk kettle */}
        <rect x="255" y="182" width="90" height="50" rx="5" fill="#4A2C18" stroke="#29170B" strokeWidth="2" />
        <ellipse cx="300" cy="180" rx="40" ry="13" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="300" cy="166" rx="12" ry="7" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        {/* Cord-wrapped beater */}
        <line x1="210" y1="254" x2="338" y2="246" stroke="#57361E" strokeWidth="6" strokeLinecap="round" />
        <circle cx="208" cy="254" r="10" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
        <defs>
          <linearGradient id="bronzeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (variant === 'gender') {
    return (
      <svg viewBox="0 0 400 300" className={`w-full h-full ${className}`} role="img" aria-label="Gender Barung tube-resonated metallophone illustration">
        <rect width="400" height="300" fill="#EAE3D5" />
        {/* Side wooden posts */}
        <rect x="48" y="88" width="20" height="145" rx="4" fill="#4A2C18" />
        <rect x="332" y="88" width="20" height="145" rx="4" fill="#4A2C18" />
        <rect x="44" y="218" width="312" height="18" rx="4" fill="#3B2110" />
        {/* Bamboo / metal tube resonators */}
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 80 + i * 21;
          const h = 115 - i * 4;
          return (
            <g key={i}>
              <rect x={x} y={102} width="14" height={h} rx="3" fill="#C7B69B" stroke="#8C7A5B" strokeWidth="1" />
              {/* Bronze key suspended above */}
              <rect x={x - 1} y={84} width="16" height="10" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
            </g>
          );
        })}
        {/* Suspension cords */}
        <line x1="68" y1="89" x2="332" y2="89" stroke="#991B1B" strokeWidth="1.8" />
        {/* Disc mallets */}
        <line x1="120" y1="254" x2="210" y2="254" stroke="#57361E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="118" cy="254" r="9" fill="#F5F0E6" stroke="#92400E" strokeWidth="2" />
        <line x1="225" y1="254" x2="310" y2="254" stroke="#57361E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="223" cy="254" r="9" fill="#F5F0E6" stroke="#92400E" strokeWidth="2" />
      </svg>
    );
  }

  if (variant === 'gambang') {
    return (
      <svg viewBox="0 0 400 300" className={`w-full h-full ${className}`} role="img" aria-label="Gambang Kayu wooden xylophone illustration">
        <rect width="400" height="300" fill="#EAE3D5" />
        {/* Boat-shaped carved resonator trough */}
        <path d="M40 164 L360 144 L344 222 C280 236, 120 236, 56 222 Z" fill="#4A2C18" stroke="#29170B" strokeWidth="2" />
        <rect x="90" y="222" width="220" height="14" rx="3" fill="#29170B" />
        {/* Graduated ironwood bars */}
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 58 + i * 18;
          const y = 132 + i * 0.4;
          const h = 36 - i * 0.8;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width="13"
              height={h}
              rx="2"
              fill="#8B4513"
              stroke="#451A03"
              strokeWidth="1.2"
            />
          );
        })}
        {/* Long flexible horn mallets */}
        <line x1="100" y1="256" x2="210" y2="252" stroke="#D6C7B2" strokeWidth="3" strokeLinecap="round" />
        <circle cx="98" cy="256" r="8" fill="#451A03" />
        <line x1="220" y1="252" x2="325" y2="256" stroke="#D6C7B2" strokeWidth="3" strokeLinecap="round" />
        <circle cx="218" cy="252" r="8" fill="#451A03" />
      </svg>
    );
  }

  if (variant === 'rebab') {
    return (
      <svg viewBox="0 0 400 300" className={`w-full h-full ${className}`} role="img" aria-label="Rebab two-string fiddle and Suling bamboo flute illustration">
        <rect width="400" height="300" fill="#EAE3D5" />
        {/* Rebab heart-shaped resonator */}
        <path
          d="M150 156 C115 156, 108 216, 150 232 C192 216, 185 156, 150 156 Z"
          fill="#E5D5BA"
          stroke="#57361E"
          strokeWidth="3"
        />
        <line x1="150" y1="52" x2="150" y2="262" stroke="#3B2110" strokeWidth="6" strokeLinecap="round" />
        <circle cx="150" cy="48" r="8" fill="#D97706" />
        <line x1="147" y1="74" x2="147" y2="225" stroke="#B45309" strokeWidth="1" />
        <line x1="153" y1="74" x2="153" y2="225" stroke="#B45309" strokeWidth="1" />
        {/* Bow */}
        <path d="M90 245 Q150 218 222 238" fill="none" stroke="#4A2C18" strokeWidth="4" strokeLinecap="round" />
        <line x1="92" y1="245" x2="220" y2="238" stroke="#F5F0E6" strokeWidth="1.5" />
        {/* Bamboo Suling */}
        <rect x="266" y="64" width="16" height="196" rx="4" fill="#C89B54" stroke="#78350F" strokeWidth="1.5" />
        <rect x="265" y="78" width="18" height="8" fill="#78350F" />
        {[140, 162, 184, 206, 228].map((y) => (
          <circle key={y} cx="274" cy={y} r="3" fill="#29170B" />
        ))}
      </svg>
    );
  }

  if (variant === 'pandai') {
    return (
      <svg viewBox="0 0 640 360" className={`w-full h-full ${className}`} role="img" aria-label="Traditional Gangsa bronze forging schematic">
        <rect width="640" height="360" fill="#1F1915" />
        <circle cx="320" cy="180" r="120" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.5" />
        <circle cx="320" cy="180" r="92" fill="url(#glowForge)" stroke="#D97706" strokeWidth="3" />
        <circle cx="320" cy="180" r="32" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        <text x="320" y="324" textAnchor="middle" fill="#D6C7B2" fontSize="13" fontFamily="monospace" letterSpacing="2">
          GANGSA BRONZE ALLOY · 77% COPPER / 23% TIN
        </text>
        <defs>
          <radialGradient id="glowForge">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#92400E" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#451A03" stopOpacity="0.9" />
          </radialGradient>
        </defs>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 360" className={`w-full h-full ${className}`} role="img" aria-label="Voyager Golden Record 1977 Ketawang Puspawarna notation disc">
      <rect width="640" height="360" fill="#161310" />
      <circle cx="320" cy="175" r="112" fill="none" stroke="#D97706" strokeWidth="2" />
      <circle cx="320" cy="175" r="92" fill="none" stroke="#D97706" strokeWidth="0.8" opacity="0.6" />
      <circle cx="320" cy="175" r="72" fill="none" stroke="#D97706" strokeWidth="0.8" opacity="0.5" />
      <circle cx="320" cy="175" r="52" fill="none" stroke="#D97706" strokeWidth="0.8" opacity="0.4" />
      <circle cx="320" cy="175" r="24" fill="#B45309" />
      <circle cx="320" cy="175" r="6" fill="#161310" />
      <text x="320" y="324" textAnchor="middle" fill="#FDE68A" fontSize="13" fontFamily="monospace" letterSpacing="2">
        VOYAGER GOLDEN RECORD · 1977 · 2 3 2 1 · 2 3 2 6
      </text>
    </svg>
  );
}
