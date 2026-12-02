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
  const imgSize =
    size === 'sm'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : size === 'lg'
      ? 'h-24 w-24 sm:h-28 sm:w-28'
      : 'h-16 w-16 sm:h-[76px] sm:w-[76px]';

  return (
    <div className="inline-flex items-center select-none">
      <div
        className={`${imgSize} shrink-0 overflow-hidden flex items-center justify-center ${
          inverted ? 'bg-white rounded-2xl p-1.5 shadow-md' : ''
        }`}
      >
        <img
          src="/varahi-logo.png"
          alt="VARAHI"
          className="w-full h-full object-contain scale-110"
        />
      </div>
    </div>
  );
};
