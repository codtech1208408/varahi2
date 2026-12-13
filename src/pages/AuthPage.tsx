import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  User,
  UserPlus,
  Store,
  Bike,
  Phone,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Handshake,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from '../components/common/SmartImage';

type AuthView = 'welcome' | 'customer' | 'partner';
type CustomerMode = 'login' | 'email' | 'register' | 'forgot';
type PartnerRole = 'vendor' | 'rider';

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
);

const BottomWaveDecor: React.FC = () => (
  <div className="relative w-full h-12 sm:h-16 overflow-hidden pointer-events-none select-none mt-auto shrink-0">
    <svg viewBox="0 0 1440 120" className="w-full h-full" preserveAspectRatio="none">
      <path
        d="M0,48 C360,110 1080,-10 1440,56 L1440,120 L0,120 Z"
        fill="#F59E0B"
        opacity="0.85"
      />
      <path
        d="M0,74 C420,10 1020,115 1440,42 L1440,120 L0,120 Z"
        fill="#5B21B6"
      />
    </svg>
  </div>
);

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginUser, showToast } = useStore();

  const paramView = searchParams.get('view');
  const paramRole = searchParams.get('role');

  const [view, setView] = useState<AuthView>(
    paramView === 'customer' || paramView === 'partner' ? paramView : 'welcome'
  );

  // Customer Auth State
  const [customerMode, setCustomerMode] = useState<CustomerMode>('email');
  const [custPhone, setCustPhone] = useState('');
  const [custOtpSent, setCustOtpSent] = useState(false);
  const [custOtp, setCustOtp] = useState('');
  const [custOtpVerified, setCustOtpVerified] = useState(false);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [custConfirmPassword, setCustConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Partner Auth State
  const [partnerRole, setPartnerRole] = useState<PartnerRole>(
    paramRole === 'rider' ? 'rider' : 'vendor'
  );

  useEffect(() => {
    if (paramView === 'customer' || paramView === 'partner') {
      setView(paramView);
    }
    if (paramRole === 'vendor' || paramRole === 'rider') {
      setPartnerRole(paramRole);
    }
  }, [paramView, paramRole]);
  const [partnerMode, setPartnerMode] = useState<'login' | 'register'>('login');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotRole, setForgotRole] = useState<'customer' | 'vendor' | 'rider'>('customer');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerOtpSent, setPartnerOtpSent] = useState(false);
  const [partnerOtp, setPartnerOtp] = useState('');
  const [partnerBusinessName, setPartnerBusinessName] = useState('');
  const [partnerPassword, setPartnerPassword] = useState('');
  const [showPartnerPass, setShowPartnerPass] = useState(false);

  // Handlers
  const handleCustomerMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custOtpSent) {
      if (custPhone.trim().length < 10) {
        showToast('Please enter a valid 10-digit mobile number', 'error');
        return;
      }
      setCustOtpSent(true);
      setCustOtp('123456');
      showToast('OTP sent to +91 ' + custPhone + ' (Demo: 123456)', 'info');
      return;
    }
    loginUser({ phone: `+91 ${custPhone}` });
    navigate('/');
  };

  const handleCustomerEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: custEmail.trim(), password: custPassword, role: 'customer' }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Login failed', 'error');
        return;
      }
      loginUser({ name: data.user?.name, email: data.user?.email || custEmail });
      navigate('/');
    } catch {
      showToast('Network error during login', 'error');
    }
  };

  const handleCustomerRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (custPassword && custConfirmPassword && custPassword !== custConfirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (!custOtp.trim()) {
      showToast('Please enter the OTP sent to your email', 'error');
      return;
    }
    try {
      if (!custOtpVerified) {
        const verifyRes = await fetch('/api/v1/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: custEmail.trim(),
            role: 'customer',
            otp: custOtp.trim(),
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          showToast(verifyData?.error || 'Invalid or expired OTP', 'error');
          return;
        }
        setCustOtpVerified(true);
      }

      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: custName.trim(),
          email: custEmail.trim(),
          password: custPassword,
          role: 'customer',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Registration failed', 'error');
        return;
      }
      loginUser({
        name: data.user?.name || custName || 'New VARAHI Customer',
        email: data.user?.email || custEmail,
      });
      showToast('Account registered successfully!', 'success');
      navigate('/');
    } catch {
      showToast('Network error during registration', 'error');
    }
  };

  const triggerGoogleSignIn = (role: 'customer' | 'vendor' | 'rider') => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const googleAccounts = (window as unknown as { google?: { accounts?: { oauth2?: { initTokenClient: (cfg: { client_id: string; scope: string; callback: (resp: { access_token?: string; error?: string }) => void }) => { requestAccessToken: () => void } } } } }).google?.accounts?.oauth2;

    const completeGoogleAuth = async (googleEmail: string) => {
      try {
        const res = await fetch('/api/v1/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: googleEmail, role }),
        });
        const data = await res.json();
        if (role !== 'customer' && res.status === 403 && data?.pendingApproval) {
          showToast(data.error || 'Your account is pending admin approval.', 'info');
          navigate(role === 'vendor' ? '/partner/vendor/onboarding' : '/partner/rider/onboarding');
          return;
        }
        if (!res.ok) {
          showToast(data?.error || 'Account not registered. Please sign up first.', 'error');
          return;
        }
        if (role === 'customer') {
          loginUser({ name: data.user?.name, email: data.user?.email || googleEmail });
          navigate('/');
        } else {
          localStorage.setItem('varahi_partner_email', googleEmail.trim().toLowerCase());
          if (data.user?.name) localStorage.setItem('varahi_partner_name', data.user.name);
          showToast(`Signed in with Google as ${role === 'vendor' ? 'Vendor' : 'Rider'}`);
          navigate(role === 'vendor' ? '/partner/vendor' : '/partner/rider');
        }
      } catch {
        showToast('Network error during Google sign-in', 'error');
      }
    };

    if (clientId && googleAccounts) {
      const tokenClient = googleAccounts.initTokenClient({
        client_id: clientId,
        scope: 'email profile',
        callback: async (tokenResp) => {
          if (!tokenResp?.access_token) {
            showToast('Google sign-in was cancelled or failed', 'error');
            return;
          }
          try {
            const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResp.access_token}` },
            });
            const profile = await infoRes.json();
            if (!profile?.email) {
              showToast('Could not read Google email', 'error');
              return;
            }
            await completeGoogleAuth(profile.email);
          } catch {
            showToast('Failed to fetch Google profile', 'error');
          }
        },
      });
      tokenClient.requestAccessToken();
      return;
    }

    const fallbackEmail = custEmail.trim() || window.prompt('Enter your Google Email to sign in:')?.trim() || '';
    if (fallbackEmail) {
      completeGoogleAuth(fallbackEmail);
    }
  };

  const handleGoogleCustomer = () => {
    triggerGoogleSignIn('customer');
  };

  const getPartnerDestination = (role: 'vendor' | 'rider', email?: string) => {
    try {
      const normalized = (email || '').trim().toLowerCase();
      if (role === 'vendor') {
        const raw = localStorage.getItem('varahi_vendor_onboarding');
        const parsed = raw ? JSON.parse(raw) : null;
        if (normalized && (!parsed?.email || parsed.email.toLowerCase() !== normalized)) {
          return '/partner/vendor/onboarding';
        }
        return parsed?.status === 'Active' ? '/partner/vendor' : '/partner/vendor/onboarding';
      }
      const raw = localStorage.getItem('varahi_rider_onboarding');
      const parsed = raw ? JSON.parse(raw) : null;
      if (normalized && (!parsed?.email || parsed.email.toLowerCase() !== normalized)) {
        return '/partner/rider/onboarding';
      }
      return parsed?.status === 'Verified' ? '/partner/rider' : '/partner/rider/onboarding';
    } catch {
      return role === 'vendor' ? '/partner/vendor/onboarding' : '/partner/rider/onboarding';
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custEmail.trim() || !custEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    if (!partnerPassword) {
      showToast('Please enter your password', 'error');
      return;
    }

    try {
      if (partnerMode === 'register') {
        const res = await fetch('/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: partnerBusinessName.trim(),
            email: custEmail.trim(),
            password: partnerPassword,
            role: partnerRole,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data?.error || 'Registration failed', 'error');
          return;
        }
        if (partnerRole === 'vendor') {
          localStorage.removeItem('varahi_vendor_onboarding');
        } else {
          localStorage.removeItem('varahi_rider_onboarding');
        }
        showToast('Account created! Please complete your onboarding details.', 'info');
        navigate(partnerRole === 'vendor' ? '/partner/vendor/onboarding' : '/partner/rider/onboarding');
        return;
      }

      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: custEmail.trim(),
          password: partnerPassword,
          role: partnerRole,
        }),
      });
      const data = await res.json();
      if (res.status === 403 && data?.pendingApproval) {
        showToast(data.error || 'Your account is pending admin approval.', 'info');
        navigate(partnerRole === 'vendor' ? '/partner/vendor/onboarding' : '/partner/rider/onboarding');
        return;
      }
      if (!res.ok) {
        showToast(data?.error || 'Login failed', 'error');
        return;
      }
      localStorage.setItem('varahi_partner_email', custEmail.trim().toLowerCase());
      if (data.user?.name) localStorage.setItem('varahi_partner_name', data.user.name);
      showToast(`Signed in as ${partnerRole === 'vendor' ? 'Vendor' : 'Rider'}`);
      navigate(partnerRole === 'vendor' ? '/partner/vendor' : '/partner/rider');
    } catch {
      showToast('Network error during partner authentication', 'error');
    }
  };

  const handlePartnerGoogle = () => {
    triggerGoogleSignIn(partnerRole);
  };

  // SCREEN 1: WELCOME ROLE CHOOSER (Customer vs Partner)
  if (view === 'welcome') {
    return (
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white flex flex-col">
        {/* Top Bar: Back to Store */}
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-800 px-3 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Center Brand & Role Cards */}
        <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex flex-col items-center justify-center space-y-6 sm:space-y-8">
          <div className="text-center space-y-3">
            <img
              src="/vaarahi-splash.png"
              alt="VAARAHI — Food & Grocery Delivery"
              className="w-48 sm:w-64 h-auto mx-auto object-contain"
            />
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              Welcome to <span className="text-brand-800">VARAHI</span>
            </h1>
            <p className="text-xs sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed">
              Shop from multiple stores, order food, get grocery and more at your doorstep.
            </p>
          </div>

          {/* Customer & Partner Selection Cards */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Customer Card */}
            <button
              type="button"
              onClick={() => {
                setView('customer');
                setCustomerMode('email');
                setCustOtpSent(false);
              }}
              className="group text-left rounded-3xl bg-gradient-to-r from-[#FAF7FF] via-[#F4EEFF] to-[#EDE5FF] border border-brand-200/80 hover:border-brand-400 p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-28 h-24 sm:w-36 sm:h-28 rounded-2xl overflow-hidden bg-[#F6F1FF] shrink-0">
                  <SmartImage
                    src="/customer-card-art.jpg"
                    alt="Customer Shopping"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-brand-900 font-extrabold text-lg sm:text-xl">
                    <User className="w-5 h-5 text-brand-700 shrink-0" />
                    <span>Customer</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                    Shop, order food, recharge &amp; pay bills
                  </p>
                </div>
              </div>

              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand-700 group-hover:bg-brand-800 text-white flex items-center justify-center shrink-0 shadow-md transition-transform group-hover:translate-x-0.5">
                <ChevronRight className="w-5 h-5" />
              </span>
            </button>

            {/* Partner Card */}
            <button
              type="button"
              onClick={() => {
                setView('partner');
                setPartnerMode('login');
                setPartnerOtpSent(false);
              }}
              className="group text-left rounded-3xl bg-gradient-to-r from-[#FFFDF8] via-[#FFF8EA] to-[#FFF2D9] border border-amber-200/80 hover:border-amber-400 p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-28 h-24 sm:w-36 sm:h-28 rounded-2xl overflow-hidden bg-[#FFF9ED] shrink-0">
                  <SmartImage
                    src="/partner-card-art.png"
                    alt="Partner Vendor & Rider"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-slate-900 font-extrabold text-lg sm:text-xl">
                    <Store className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>Partner</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                    Register as Vendor or Rider and grow your business
                  </p>
                </div>
              </div>

              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-orange-500 group-hover:bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-md transition-transform group-hover:translate-x-0.5">
                <ChevronRight className="w-5 h-5" />
              </span>
            </button>
          </div>
        </div>

        <BottomWaveDecor />
      </div>
    );
  }

  // SCREEN 2: CUSTOMER LOGIN & CUSTOMER REGISTER
  if (view === 'customer') {
    return (
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#F8F5FF] via-white to-white flex flex-col">
        {/* Top Back Arrow & Logo */}
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setView('welcome');
              setCustOtpSent(false);
            }}
            className="w-10 h-10 rounded-full hover:bg-brand-50 text-slate-800 flex items-center justify-center transition-colors"
            aria-label="Back to Welcome"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full">
            Customer Account
          </span>
        </div>

        <div className="flex-1 w-full max-w-md mx-auto px-5 pb-8 flex flex-col items-center justify-center">
          <img
            src="/vaarahi-splash.png"
            alt="VAARAHI"
            className="w-44 sm:w-52 h-auto object-contain mb-4"
          />

          {/* CUSTOMER LOGIN (Mobile OTP) */}
          {customerMode === 'login' && (
            <div className="w-full space-y-5">
              <div className="text-center space-y-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 inline-flex items-center justify-center gap-2">
                  <User className="w-6 h-6 text-slate-800" />
                  Customer <span className="text-brand-800">Login</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">Login to continue shopping</p>
              </div>

              <form onSubmit={handleCustomerEmailSubmit} className="space-y-3.5">
                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
                  <Mail className="w-4 h-4 text-brand-700 shrink-0" />
                  <input
                    type="email"
                    required
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="Enter Email Address"
                    className="flex-1 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] hover:from-[#4C1D95] hover:to-[#6D28D9] text-white font-bold text-sm py-3.5 rounded-full shadow-lg transition-all"
                >
                  <span>{custOtpSent ? 'Verify & Login' : 'Get OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-xs font-semibold text-slate-400">Or continue with</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleCustomer}
                  className="w-full flex items-center justify-center gap-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm py-3 rounded-full shadow-sm transition-colors"
                >
                  <GoogleIcon />
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={() => setCustomerMode('email')}
                  className="w-full flex items-center justify-center gap-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm py-3 rounded-full shadow-sm transition-colors"
                >
                  <Mail className="w-4 h-4 text-brand-700" />
                  Continue with Email
                </button>
              </div>

              <p className="text-center text-xs sm:text-sm text-slate-600 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setForgotRole('customer');
                    setForgotEmail(custEmail);
                    setForgotOtpSent(false);
                    setForgotOpen(true);
                  }}
                  className="font-extrabold text-brand-800 underline mr-3"
                >
                  Forgot Password?
                </button>
                New to VARAHI?{' '}
                <button
                  type="button"
                  onClick={() => setCustomerMode('register')}
                  className="font-extrabold text-brand-800 underline"
                >
                  Register Now
                </button>
              </p>
            </div>
          )}

          {/* CUSTOMER EMAIL LOGIN */}
          {customerMode === 'email' && (
            <div className="w-full space-y-5">
              <div className="text-center space-y-1">
                <h1 className="text-2xl font-extrabold text-slate-900 inline-flex items-center justify-center gap-2">
                  <Mail className="w-6 h-6 text-brand-700" />
                  Email <span className="text-brand-800">Login</span>
                </h1>
                <p className="text-xs text-slate-500">Sign in using your registered email</p>
              </div>

              <form onSubmit={handleCustomerEmailSubmit} className="space-y-3.5">
                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
                  <Mail className="w-4 h-4 text-brand-700 shrink-0" />
                  <input
                    type="email"
                    required
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="Email Address"
                    className="flex-1 text-sm outline-none bg-transparent"
                  />
                </div>

                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
                  <Lock className="w-4 h-4 text-brand-700 shrink-0" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={custPassword}
                    onChange={(e) => setCustPassword(e.target.value)}
                    placeholder="Password"
                    className="flex-1 text-sm outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex justify-between px-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setCustomerMode('email')}
                    className="font-bold text-slate-500 hover:text-brand-700"
                  >
                    ← Use Mobile OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerMode('forgot')}
                    className="font-bold text-brand-700 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white font-bold text-sm py-3.5 rounded-full shadow-lg"
                >
                  Login Now
                </button>
              </form>

              <p className="text-center text-xs text-slate-600">
                New to VARAHI?{' '}
                <button
                  type="button"
                  onClick={() => setCustomerMode('register')}
                  className="font-extrabold text-brand-800 underline"
                >
                  Register Now
                </button>
              </p>
            </div>
          )}

          {/* FORGOT PASSWORD */}
          {customerMode === 'forgot' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast('Password reset link sent to your email!');
                setCustomerMode('email');
              }}
              className="w-full space-y-4"
            >
              <div className="text-center">
                <h1 className="text-2xl font-extrabold text-slate-900">Reset Password</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your email to receive a reset link
                </p>
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-full px-4 py-3">
                <Mail className="w-4 h-4 text-brand-700" />
                <input
                  type="email"
                  required
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="Registered Email Address"
                  className="flex-1 text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand-700 text-white font-bold text-sm py-3.5 rounded-full shadow-lg"
              >
                Send Reset Link
              </button>
              <button
                type="button"
                onClick={() => setCustomerMode('email')}
                className="w-full text-xs font-bold text-slate-500"
              >
                Back to Email Login
              </button>
            </form>
          )}

          {/* CUSTOMER REGISTER (Matches Second Screenshot Right Side) */}
          {customerMode === 'register' && (
            <div className="w-full space-y-4">
              <div className="text-center space-y-0.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 inline-flex items-center justify-center gap-2">
                  <UserPlus className="w-6 h-6 text-slate-800" />
                  Customer <span className="text-brand-800">Register</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">Create your VARAHI account</p>
              </div>

              <form onSubmit={handleCustomerRegisterSubmit} className="space-y-2.5">
                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                  <User className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="Full Name"
                    className="flex-1 text-sm outline-none bg-transparent"
                  />
                </div>

                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Mobile Number"
                    className="flex-1 min-w-0 text-sm outline-none bg-transparent"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      type="email"
                      required
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                      placeholder="Email Address"
                      className="flex-1 min-w-0 text-sm outline-none bg-transparent"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!custEmail.trim() || !custEmail.includes('@')) {
                        showToast('Enter a valid email address first', 'error');
                        return;
                      }
                      try {
                        const res = await fetch('/api/v1/auth/forgot-password', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: custEmail.trim(), role: 'customer' }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data?.message || 'Failed to send OTP', 'error');
                          return;
                        }
                        setCustOtp('');
                        showToast(`OTP sent to ${custEmail.trim()}`, 'info');
                      } catch {
                        showToast('Network error sending OTP', 'error');
                      }
                    }}
                    className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-sm shrink-0"
                  >
                    Get OTP
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                    <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={custOtp}
                      onChange={(e) => {
                        setCustOtp(e.target.value.replace(/\D/g, ''));
                        setCustOtpVerified(false);
                      }}
                      placeholder="Enter Email OTP"
                      className="flex-1 min-w-0 text-sm outline-none bg-transparent"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={custOtpVerified}
                    onClick={async () => {
                      if (!custOtp.trim()) {
                        showToast('Enter the OTP sent to your email', 'error');
                        return;
                      }
                      try {
                        const res = await fetch('/api/v1/auth/verify-otp', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            email: custEmail.trim(),
                            role: 'customer',
                            otp: custOtp.trim(),
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data?.error || 'Invalid or expired OTP', 'error');
                          return;
                        }
                        setCustOtpVerified(true);
                        showToast('Email OTP verified!', 'success');
                      } catch {
                        showToast('Network error verifying OTP', 'error');
                      }
                    }}
                    className={`text-xs font-bold px-4 py-2.5 rounded-full shadow-sm shrink-0 ${
                      custOtpVerified
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {custOtpVerified ? '✓ Verified' : 'Verify OTP'}
                  </button>
                </div>

                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                  <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={custPassword}
                    onChange={(e) => setCustPassword(e.target.value)}
                    placeholder="Create Password"
                    className="flex-1 text-sm outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="text-slate-400"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-2.5 shadow-sm">
                  <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    value={custConfirmPassword}
                    onChange={(e) => setCustConfirmPassword(e.target.value)}
                    placeholder="Confirm Password"
                    className="flex-1 text-sm outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    className="text-slate-400"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] hover:from-[#4C1D95] hover:to-[#6D28D9] text-white font-bold text-sm py-3 rounded-full shadow-lg mt-1"
                >
                  Register
                </button>
              </form>

              <p className="text-center text-xs sm:text-sm text-slate-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setCustomerMode('email')}
                  className="font-extrabold text-brand-800 underline"
                >
                  Login Now
                </button>
              </p>
            </div>
          )}
        </div>

        <BottomWaveDecor />
      </div>
    );
  }

  // SCREEN 3: PARTNER LOGIN (Matches Third Screenshot)
  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#FFF9F0] via-white to-white flex flex-col">
      {/* Top Back Arrow */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setView('welcome');
            setPartnerOtpSent(false);
          }}
          className="w-10 h-10 rounded-full hover:bg-amber-50 text-slate-800 flex items-center justify-center transition-colors"
          aria-label="Back to Welcome"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full">
          Partner Portal
        </span>
      </div>

      <div className="flex-1 w-full max-w-md mx-auto px-5 pb-10 flex flex-col items-center justify-center space-y-5">
        <img
          src="/vaarahi-splash.png"
          alt="VAARAHI"
          className="w-48 sm:w-56 h-auto object-contain"
        />

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 inline-flex items-center justify-center gap-2">
            <Handshake className="w-7 h-7 text-brand-800" />
            Partner Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">Login to manage your business</p>
        </div>

        {/* Vendor (Store) | Rider (Delivery) Toggle */}
        <div className="w-full bg-white border border-slate-200 rounded-full p-1 flex items-center shadow-sm">
          <button
            type="button"
            onClick={() => setPartnerRole('vendor')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs sm:text-sm font-bold transition-all ${
              partnerRole === 'vendor'
                ? 'bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow'
                : 'text-slate-700 hover:text-brand-800'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Vendor (Store)</span>
          </button>

          <button
            type="button"
            onClick={() => setPartnerRole('rider')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs sm:text-sm font-bold transition-all ${
              partnerRole === 'rider'
                ? 'bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow'
                : 'text-slate-700 hover:text-brand-800'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Rider (Delivery)</span>
          </button>
        </div>

        {/* Partner Login / Register Form */}
        <form onSubmit={handlePartnerSubmit} className="w-full space-y-3.5">
          {partnerMode === 'register' && (
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
              {partnerRole === 'vendor' ? (
                <Store className="w-4 h-4 text-brand-700 shrink-0" />
              ) : (
                <User className="w-4 h-4 text-brand-700 shrink-0" />
              )}
              <input
                type="text"
                required
                value={partnerBusinessName}
                onChange={(e) => setPartnerBusinessName(e.target.value)}
                placeholder={
                  partnerRole === 'vendor' ? 'Store / Restaurant Name' : 'Rider Full Name'
                }
                className="flex-1 text-sm outline-none bg-transparent"
              />
            </div>
          )}

          <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
            <Mail className="w-4 h-4 text-brand-700 shrink-0" />
            <input
              type="email"
              required
              value={custEmail}
              onChange={(e) => setCustEmail(e.target.value)}
              placeholder="Enter Email Address"
              className="flex-1 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
            />
          </div>

          <div className="flex items-center gap-2.5 bg-white border border-slate-200 focus-within:border-brand-600 rounded-full px-4 py-3 shadow-sm">
            <Lock className="w-4 h-4 text-brand-700 shrink-0" />
            <input
              type={showPartnerPass ? 'text' : 'password'}
              required
              value={partnerPassword}
              onChange={(e) => setPartnerPassword(e.target.value)}
              placeholder="Enter Password"
              className="flex-1 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
            />
            <button
              type="button"
              onClick={() => setShowPartnerPass((v) => !v)}
              className="text-slate-400 hover:text-slate-600 shrink-0"
              aria-label={showPartnerPass ? 'Hide password' : 'Show password'}
            >
              {showPartnerPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] hover:from-[#4C1D95] hover:to-[#6D28D9] text-white font-bold text-sm py-3.5 rounded-full shadow-lg transition-all"
          >
            {partnerMode === 'register'
              ? `Register & Continue to ${partnerRole === 'vendor' ? 'Vendor' : 'Rider'} Onboarding`
              : `Login as ${partnerRole === 'vendor' ? 'Vendor' : 'Rider'}`}
          </button>

          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setForgotRole(partnerRole);
                setForgotEmail(custEmail);
                setForgotOtpSent(false);
                setForgotOpen(true);
              }}
              className="text-xs font-extrabold text-brand-800 underline"
            >
              Forgot Password?
            </button>
          </div>
        </form>

        <div className="w-full relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-xs font-semibold text-slate-400">Or continue with</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <button
          type="button"
          onClick={handlePartnerGoogle}
          className="w-full flex items-center justify-center gap-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm py-3 rounded-full shadow-sm transition-colors"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <p className="text-center text-xs sm:text-sm text-slate-600">
          {partnerMode === 'login' ? 'New Partner? ' : 'Already a Partner? '}
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(
                partnerRole === 'vendor' ? 'varahi_vendor_onboarding' : 'varahi_rider_onboarding'
              );
              navigate(partnerRole === 'vendor' ? '/partner/vendor/onboarding' : '/partner/rider/onboarding');
            }}
            className="font-extrabold text-brand-800 underline"
          >
            Register Now
          </button>
        </p>
      </div>

      <BottomWaveDecor />
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 capitalize">
                {forgotRole} Forgot / Reset Password
              </h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="Enter your registered Email"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
            />
            {!forgotOtpSent ? (
              <button
                type="button"
                disabled={forgotLoading || !forgotEmail}
                onClick={async () => {
                  setForgotLoading(true);
                  try {
                    const res = await fetch('/api/v1/auth/forgot-password', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: forgotEmail, role: forgotRole }),
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) {
                      setForgotOtpSent(true);
                      showToast(data.message || `OTP sent to ${forgotEmail}`, 'success');
                    } else {
                      showToast(data.error || 'Failed to send OTP', 'error');
                    }
                  } catch {
                    showToast('Network error sending OTP', 'error');
                  } finally {
                    setForgotLoading(false);
                  }
                }}
                className="w-full bg-brand-700 text-white font-bold text-xs py-3 rounded-xl disabled:opacity-50"
              >
                {forgotLoading ? 'Sending OTP...' : 'Send Reset OTP to Email'}
              </button>
            ) : (
              <div className="space-y-3">
                <input
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold tracking-widest"
                />
                <input
                  type="password"
                  value={forgotNewPass}
                  onChange={(e) => setForgotNewPass(e.target.value)}
                  placeholder="New Password (min 6 chars)"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
                <button
                  type="button"
                  disabled={forgotLoading}
                  onClick={async () => {
                    setForgotLoading(true);
                    try {
                      const res = await fetch('/api/v1/auth/reset-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          email: forgotEmail,
                          role: forgotRole,
                          otp: forgotOtp,
                          newPassword: forgotNewPass,
                        }),
                      });
                      const data = await res.json();
                      if (res.ok && data.ok) {
                        showToast('Password reset successfully!', 'success');
                        setForgotOpen(false);
                        setForgotOtp('');
                        setForgotNewPass('');
                      } else {
                        showToast(data.error || 'Invalid OTP', 'error');
                      }
                    } catch {
                      showToast('Network error resetting password', 'error');
                    } finally {
                      setForgotLoading(false);
                    }
                  }}
                  className="w-full bg-emerald-600 text-white font-bold text-xs py-3 rounded-xl"
                >
                  Verify OTP &amp; Reset Password
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
