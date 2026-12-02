import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Mail, Lock, UserPlus, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';

type AuthMode = 'otp' | 'email' | 'register' | 'forgot';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginUser, showToast } = useStore();

  const [mode, setMode] = useState<AuthMode>('otp');
  const [phone, setPhone] = useState('9847055120');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['1', '2', '3', '4', '5', '6']);

  const [email, setEmail] = useState('arjun.menon@varahi.in');
  const [password, setPassword] = useState('••••••••');
  const [fullName, setFullName] = useState('');

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (phone.length < 10) {
        showToast('Enter a valid 10-digit mobile number', 'error');
        return;
      }
      setOtpSent(true);
      showToast('OTP sent! Use demo code 123456', 'info');
      return;
    }
    loginUser({ phone: `+91 ${phone}` });
    navigate('/');
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({ email });
    navigate('/');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({
      name: fullName || 'New VARAHI Shopper',
      email: email || 'customer@varahi.in',
      phone: `+91 ${phone}`,
    });
    navigate('/');
  };

  const handleGoogleLogin = () => {
    loginUser({
      name: 'Arjun Menon',
      email: 'arjun.menon@gmail.com',
    });
    navigate('/');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-5 bg-gradient-to-br from-brand-950 via-brand-800 to-purple-700 text-white p-8 sm:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <VarahiLogo size="lg" inverted showTagline />
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                One Account for Shopping, Food &amp; Bill Payments
              </h1>
              <p className="text-sm text-brand-100 leading-relaxed">
                Track live orders, access VARAHI Wallet cashback, save addresses, and unlock member-only deals.
              </p>
            </div>
          </div>

          <div className="mt-8 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-gold-400 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-white">Bank-Grade Security</p>
              <p className="text-brand-200">Instant OTP &amp; Google OAuth sign-in</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
          {/* Login Method Tabs */}
          {mode !== 'register' && mode !== 'forgot' && (
            <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl">
              {[
                { id: 'otp', label: 'Mobile OTP' },
                { id: 'email', label: 'Email Login' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setMode(t.id as AuthMode);
                    setOtpSent(false);
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
                    mode === t.id ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {/* MOBILE OTP */}
          {mode === 'otp' && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Login with Mobile Number</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  We&apos;ll send a 6-digit verification code to your phone
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Mobile Number</label>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden focus-within:border-brand-600">
                  <span className="px-3.5 py-2.5 bg-slate-50 text-sm font-bold text-slate-600 border-r border-slate-200">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 px-3.5 py-2.5 text-sm font-bold outline-none"
                    placeholder="Enter 10-digit mobile"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Enter 6-Digit OTP</label>
                    <span className="text-[11px] font-bold text-emerald-700">Demo OTP: 123456</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const next = [...otp];
                          next[idx] = e.target.value.replace(/\D/g, '');
                          setOtp(next);
                        }}
                        className="h-11 text-center font-extrabold text-base border border-slate-200 rounded-xl focus:border-brand-600 outline-none"
                      />
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3.5 rounded-xl shadow-md"
              >
                <Smartphone className="w-4 h-4" />
                {otpSent ? 'Verify OTP & Sign In' : 'Send OTP'}
              </button>
            </form>
          )}

          {/* EMAIL LOGIN */}
          {mode === 'email' && (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Sign In with Email</h2>
                <p className="text-xs text-slate-500 mt-0.5">Access your VARAHI account with password</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-brand-600"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-brand-600"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3.5 rounded-xl"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* REGISTER */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Create New Customer Account</h2>
                <p className="text-xs text-slate-500 mt-0.5">Join VARAHI and earn ₹100 welcome cashback</p>
              </div>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-Digit Mobile Number"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <input
                type="password"
                required
                placeholder="Create Password"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3.5 rounded-xl"
              >
                <UserPlus className="w-4 h-4" /> Create Account
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast('Password reset link sent to your email!');
                setMode('email');
              }}
              className="space-y-4"
            >
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-brand-700" /> Reset Your Password
              </h2>
              <p className="text-xs text-slate-500">
                Enter your registered email address and we&apos;ll send a reset link.
              </p>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-brand-700 text-white font-bold text-sm py-3 rounded-xl"
                >
                  Send Reset Link
                </button>
                <button
                  type="button"
                  onClick={() => setMode('email')}
                  className="px-4 py-3 text-xs font-bold text-slate-600"
                >
                  Back
                </button>
              </div>
            </form>
          )}

          {/* Divider + Google Login */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs font-semibold text-slate-400">OR</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm py-3 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Sign In / Sign Up Option at Bottom */}
          <div className="pt-4 border-t border-slate-100 text-center text-xs">
            {mode === 'register' ? (
              <p className="text-slate-600">
                Already have a VARAHI account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('otp');
                    setOtpSent(false);
                  }}
                  className="font-extrabold text-brand-700 hover:underline ml-1"
                >
                  Sign In
                </button>
              </p>
            ) : (
              <p className="text-slate-600">
                New to VARAHI?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setOtpSent(false);
                  }}
                  className="font-extrabold text-brand-700 hover:underline ml-1"
                >
                  Sign Up / Create Account
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
