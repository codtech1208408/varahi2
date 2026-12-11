import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, ShoppingCart, Store, Bike, X, ShieldCheck } from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';

export const PartnerPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useStore();
  const [registerModal, setRegisterModal] = useState<'vendor' | 'rider' | null>(null);

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden bg-[#F8F7FC] flex flex-col">
      {/* Curved Purple Header (Full-Width on Desktop & Mobile) */}
      <div className="relative bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#7C3AED] pt-8 sm:pt-12 pb-16 sm:pb-20 px-6 flex flex-col items-center text-white">
        <div className="max-w-6xl w-full flex items-center justify-between mb-4 sm:mb-6">
          <Link
            to="/"
            className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3.5 py-2 rounded-full transition-colors"
          >
            ← Customer Storefront
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-brand-100">
            <ShieldCheck className="w-4 h-4 text-gold-400" /> Verified Partner Onboarding
          </span>
        </div>

        <VarahiLogo size="lg" inverted />

        <svg
          viewBox="0 0 1440 70"
          className="absolute bottom-0 left-0 right-0 w-full h-10 sm:h-14 text-[#F8F7FC]"
          preserveAspectRatio="none"
        >
          <path
            d="M0,30 C420,85 1020,-10 1440,36 L1440,70 L0,70 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Main Content (Full Responsive Width on Desktop, Mobile App Stack on Mobile) */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-12 -mt-2 space-y-6 sm:space-y-8">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-brand-950">Partner Portal</h1>
          <p className="text-xs sm:text-base text-slate-500 max-w-lg mx-auto leading-relaxed">
            Login as Vendor or Rider to manage your business on VARAHI
          </p>
        </div>

        {/* 2-Column Horizontal Layout on Mobile & Desktop */}
        <div className="grid grid-cols-2 gap-3 sm:gap-6">
          {/* Vendor Login Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#FFFBF2] to-[#FFF6E5] border border-amber-100 p-3.5 sm:p-7 shadow-card flex flex-col sm:flex-row items-center text-center sm:text-left gap-3 sm:gap-6">
            <div className="w-16 h-16 sm:w-32 sm:h-32 rounded-2xl bg-white/85 border border-amber-100 flex items-center justify-center shrink-0 shadow-sm">
              <div className="text-center">
                <div className="w-9 h-9 sm:w-16 sm:h-16 mx-auto rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow">
                  <Store className="w-5 h-5 sm:w-8 sm:h-8" />
                </div>
                <span className="text-[9px] sm:text-xs font-extrabold text-amber-800 mt-1 sm:mt-1.5 block tracking-wider">
                  STORE
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full flex flex-col justify-between space-y-2 sm:space-y-2.5">
              <div>
                <h2 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                  Vendor Login
                </h2>
                <p className="text-[10.5px] sm:text-sm text-slate-600 leading-snug mt-1 line-clamp-3 sm:line-clamp-none">
                  Manage your store, products, orders, earnings and payouts.
                </p>
              </div>
              <div className="space-y-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const raw = localStorage.getItem('varahi_vendor_onboarding');
                      const parsed = raw ? JSON.parse(raw) : null;
                      navigate(parsed?.status === 'Active' ? '/partner/vendor' : '/partner/vendor/onboarding');
                    } catch {
                      navigate('/partner/vendor/onboarding');
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-brand-800 to-brand-700 hover:from-brand-900 hover:to-brand-800 text-white font-bold text-xs sm:text-sm py-2 sm:py-3 px-3 sm:px-4 rounded-full shadow-md transition-all"
                >
                  Login <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterModal('vendor')}
                  className="w-full text-center text-[10.5px] sm:text-xs font-bold text-brand-800 underline"
                >
                  Register as Vendor
                </button>
              </div>
            </div>
          </div>

          {/* Rider Login Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#F7F4FF] to-[#EFEAFF] border border-brand-100 p-3.5 sm:p-7 shadow-card flex flex-col sm:flex-row items-center text-center sm:text-left gap-3 sm:gap-6">
            <div className="w-16 h-16 sm:w-32 sm:h-32 rounded-2xl bg-white/85 border border-brand-100 flex items-center justify-center shrink-0 shadow-sm">
              <div className="text-center">
                <div className="w-9 h-9 sm:w-16 sm:h-16 mx-auto rounded-xl sm:rounded-2xl bg-gradient-to-br from-brand-700 to-purple-600 text-white flex items-center justify-center shadow">
                  <Bike className="w-5 h-5 sm:w-8 sm:h-8" />
                </div>
                <span className="text-[9px] sm:text-xs font-extrabold text-brand-800 mt-1 sm:mt-1.5 block tracking-wider">
                  DELIVERY
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full flex flex-col justify-between space-y-2 sm:space-y-2.5">
              <div>
                <h2 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                  Rider Login
                </h2>
                <p className="text-[10.5px] sm:text-sm text-slate-600 leading-snug mt-1 line-clamp-3 sm:line-clamp-none">
                  Accept deliveries, navigate, earn and track your earnings.
                </p>
              </div>
              <div className="space-y-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const raw = localStorage.getItem('varahi_rider_onboarding');
                      const parsed = raw ? JSON.parse(raw) : null;
                      navigate(parsed?.status === 'Verified' ? '/partner/rider' : '/partner/rider/onboarding');
                    } catch {
                      navigate('/partner/rider/onboarding');
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-brand-800 to-brand-700 hover:from-brand-900 hover:to-brand-800 text-white font-bold text-xs sm:text-sm py-2 sm:py-3 px-3 sm:px-4 rounded-full shadow-md transition-all"
                >
                  Login <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterModal('rider')}
                  className="w-full text-center text-[10.5px] sm:text-xs font-bold text-brand-800 underline"
                >
                  Register as Rider
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Continue Shopping Card */}
        <Link
          to="/"
          className="max-w-xl mx-auto w-full rounded-2xl border border-slate-200 bg-white hover:bg-brand-50/40 p-4 flex items-center justify-between transition-colors shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-800 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-extrabold text-brand-900 leading-tight">
                Continue Shopping
              </p>
              <p className="text-xs text-slate-500">Go back to customer mode</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </Link>
      </div>

      {/* Registration Modal */}
      {registerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                Register as {registerModal === 'vendor' ? 'Vendor' : 'Rider'}
              </h3>
              <button
                type="button"
                onClick={() => setRegisterModal(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast(
                  `${registerModal === 'vendor' ? 'Vendor' : 'Rider'} onboarding application submitted!`
                );
                setRegisterModal(null);
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder={registerModal === 'vendor' ? 'Store / Restaurant Name' : 'Full Name'}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <input
                required
                type="tel"
                placeholder="10-Digit Mobile Number"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <input
                required
                placeholder="City (e.g. Thrissur, Kerala)"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <button
                type="submit"
                className="w-full bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm py-3 rounded-xl"
              >
                Submit Application
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
