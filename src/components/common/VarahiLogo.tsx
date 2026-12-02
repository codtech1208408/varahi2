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
      ? 'h-11 sm:h-12'
      : size === 'lg'
      ? 'h-20 sm:h-24'
      : 'h-14 sm:h-[72px]';

  return (
    <div className="inline-flex items-center select-none">
      <div
        className={`shrink-0 flex items-center justify-center overflow-hidden ${
          inverted ? 'bg-white rounded-2xl px-3 py-1.5 shadow-md' : ''
        }`}
      >
        <img
          src="/varahi-logo.png"
          alt="VAARAHI — Food & Grocery Delivery"
          className={`${imgHeight} w-auto max-w-[230px] sm:max-w-[300px] object-contain`}
        />
      </div>
    </div>
  );
};
