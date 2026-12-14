import React from 'react';

interface RiderAvatarSvgProps {
  heading?: number;
  size?: number;
  className?: string;
}

/**
 * 2D Top-Down Food Delivery Scooter/Bike Rider SVG facing 0° North (Up).
 * Rotates smoothly via CSS transform to match forward trajectory bearing.
 */
export const RiderAvatarSvg: React.FC<RiderAvatarSvgProps> = ({
  heading = 0,
  size = 48,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center pointer-events-none select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: `rotate(${heading}deg)`,
        transition: 'transform 0.35s linear',
        filter: 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.35))',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="headlightGlow" cx="50%" cy="20%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle headlight glow cone (North) */}
        <ellipse cx="32" cy="8" rx="10" ry="7" fill="url(#headlightGlow)" />

        {/* Front wheel */}
        <rect x="29" y="5" width="6" height="11" rx="3" fill="#0F172A" />

        {/* Front forks */}
        <rect x="27" y="12" width="2" height="6" rx="1" fill="#94A3B8" />
        <rect x="35" y="12" width="2" height="6" rx="1" fill="#94A3B8" />

        {/* Side mirrors */}
        <ellipse cx="19" cy="17" rx="3" ry="1.8" fill="#334155" stroke="#CBD5E1" strokeWidth="0.8" />
        <ellipse cx="45" cy="17" rx="3" ry="1.8" fill="#334155" stroke="#CBD5E1" strokeWidth="0.8" />

        {/* Handlebars + grips */}
        <path d="M20 19 Q32 16 44 19" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        <rect x="18" y="17.5" width="5" height="3" rx="1.5" fill="#0F172A" />
        <rect x="41" y="17.5" width="5" height="3" rx="1.5" fill="#0F172A" />

        {/* Headlight cowl */}
        <path d="M26 16 C26 12, 38 12, 38 16 L37 22 L27 22 Z" fill="#6D28D9" />
        <ellipse cx="32" cy="13.5" rx="3.2" ry="1.8" fill="#FEF9C3" />

        {/* Sleek scooter/bike body chassis */}
        <rect x="24" y="21" width="16" height="28" rx="7" fill="#4C1D95" />
        <rect x="26" y="23" width="12" height="16" rx="5" fill="#5B21B6" />

        {/* Rider shoulders & arms */}
        <path
          d="M22 28 C22 22, 42 22, 42 28 L40 35 L24 35 Z"
          fill="#1E293B"
        />
        <path d="M23 27 L21 20" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M41 27 L43 20" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />

        {/* Rider helmet with front visor facing North */}
        <circle cx="32" cy="28" r="6.5" fill="#F8FAFC" stroke="#334155" strokeWidth="1.2" />
        <path d="M27 25.5 C29 23, 35 23, 37 25.5" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

        {/* Rear insulated Food Delivery Bag (vibrant orange-red with white border & emblem) */}
        <rect
          x="22"
          y="36"
          width="20"
          height="16"
          rx="3.5"
          fill="#F97316"
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        {/* Bag emblem */}
        <circle cx="32" cy="44" r="4" fill="#FFFFFF" fillOpacity="0.9" />
        <path d="M30.5 44 L32 41.5 L33.5 44 L32 46.5 Z" fill="#EA580C" />

        {/* Rear mudguard & taillight */}
        <rect x="29" y="52" width="6" height="6" rx="2.5" fill="#0F172A" />
        <rect x="28" y="51.5" width="8" height="2.2" rx="1" fill="#EF4444" />
      </svg>
    </div>
  );
};

/**
 * Calculate forward trajectory bearing angle (0° to 360°) from prev to next coordinates.
 */
export function calculateBearing(
  prevLat: number,
  prevLng: number,
  nextLat: number,
  nextLng: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const dLng = toRad(nextLng - prevLng);
  const lat1 = toRad(prevLat);
  const lat2 = toRad(nextLat);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
