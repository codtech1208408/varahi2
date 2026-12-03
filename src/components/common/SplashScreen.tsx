import React, { useEffect, useState } from 'react';

export const SplashScreen: React.FC = () => {
  const isPortalOrAdmin =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/admin') ||
      window.location.pathname.startsWith('/partner'));
  const [visible, setVisible] = useState(!isPortalOrAdmin);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (isPortalOrAdmin) return;
    const fadeTimer = setTimeout(() => setFadingOut(true), 1700);
    const hideTimer = setTimeout(() => setVisible(false), 2200);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [isPortalOrAdmin]);

  if (!visible) return null;

  return (
    <div
      onClick={() => {
        setFadingOut(true);
        setTimeout(() => setVisible(false), 300);
      }}
      role="status"
      aria-label="Loading VAARAHI"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#F8F7FC] via-[#F3EEFF] to-[#EDE5FF] px-6 transition-opacity duration-500 cursor-pointer ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Brand Radial Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.14)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center">
        <img
          src="/vaarahi-splash.png"
          alt="VAARAHI — Food & Grocery Delivery"
          className="w-64 sm:w-80 md:w-[360px] h-auto object-contain animate-float-slow select-none"
        />

        {/* Smooth Loading Indicator */}
        <div className="mt-8 w-44 h-1.5 rounded-full bg-brand-100 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-700 via-purple-600 to-gold-400 rounded-full animate-[splashProgress_1.7s_ease-out_forwards]" />
        </div>
      </div>

      <style>{`
        @keyframes splashProgress {
          0% { width: 10%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};
