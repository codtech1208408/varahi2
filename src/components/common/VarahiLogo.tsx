import React from 'react';

interface VarahiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showTagline?: boolean;
}

export const VarahiLogo: React.FC<VarahiLogoProps> = ({
  size = 'md',
  inverted = false,
}) => {
  const imgHeight =
    size === 'sm'
      ? 'h-9 sm:h-12'
      : size === 'lg'
      ? 'h-20 sm:h-28'
      : 'h-10 sm:h-[78px]';

  return (
    <div className="inline-flex items-center select-none">
      <div
        className={`shrink-0 flex items-center justify-center overflow-hidden ${
          inverted ? 'bg-brand-50/95 rounded-2xl px-3.5 py-2 shadow-md' : ''
        }`}
      >
        <img
          src="/varahi-logo.png"
          alt="VAARAHI — Food & Grocery Delivery"
          className={`${imgHeight} w-auto max-w-none object-contain`}
        />
      </div>
    </div>
  );
};
