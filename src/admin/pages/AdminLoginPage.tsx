import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { VarahiLogo } from '../../components/common/VarahiLogo';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('rampower070@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('rampower070@gmail.com');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter admin email and password');
      return;
    }
    if (email.trim().toLowerCase() !== 'rampower070@gmail.com') {
      setError('Wrong details');
      return;
    }
    let dbPass = localStorage.getItem('varahi_admin_password') || 'Varahi@2026';
    try {
      const res = await fetch('/api/v1/store/varahi_admin_password').then((r) => r.json());
      if (res?.ok && typeof res.value === 'string' && res.value) {
        dbPass = res.value;
      }
    } catch {
      // fallback to localStorage/default
    }
    if (password !== dbPass) {
      setError('Wrong details');
      return;
    }
    setError('');
    localStorage.setItem('varahi_admin_auth', '1');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-md w-full p-7 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <VarahiLogo />
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider bg-brand-100 text-brand-800 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Console
          </span>
          <h1 className="text-xl font-extrabold text-slate-900">Admin Sign In</h1>
          <p className="text-xs text-slate-500">Enter your admin email and password to continue</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3.5">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 focus-within:border-brand-600 rounded-xl px-3.5 py-2.5">
            <Mail className="w-4 h-4 text-brand-700 shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="flex-1 text-sm bg-transparent outline-none"
            />
          </div>
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 focus-within:border-brand-600 rounded-xl px-3.5 py-2.5">
            <Lock className="w-4 h-4 text-brand-700 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="flex-1 text-sm bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-slate-400 hover:text-slate-600 shrink-0"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
          <button
            type="submit"
            className="w-full bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm py-3 rounded-xl shadow"
          >
            Login to Admin Panel
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setForgotOpen((v) => !v);
              setStatusMsg('');
            }}
            className="text-xs font-bold text-brand-700 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        {forgotOpen && (
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Admin Reset Email"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
            />
            {!otpSent ? (
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch('/api/v1/admin/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: resetEmail }),
                  });
                  const data = await res.json();
                  if (res.ok && data.ok) {
                    setOtpSent(true);
                    setStatusMsg(`OTP sent to ${resetEmail}`);
                  } else {
                    setStatusMsg(data.error || 'Failed to send OTP');
                  }
                }}
                className="w-full bg-brand-50 text-brand-800 font-bold text-xs py-2.5 rounded-xl"
              >
                Send Reset OTP to Email
              </button>
            ) : !otpVerified ? (
              <div className="space-y-2">
                <input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!otp.trim()) {
                      setStatusMsg('Enter OTP');
                      return;
                    }
                    const res = await fetch('/api/v1/auth/verify-otp', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: resetEmail, role: 'admin', otp: otp.trim() }),
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) {
                      setOtpVerified(true);
                      setStatusMsg('OTP verified! Enter your new password.');
                    } else {
                      setStatusMsg(data.error || 'Invalid OTP');
                    }
                  }}
                  className="w-full bg-brand-700 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  Verify OTP
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="New Password"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
                />
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newPass.trim() || newPass !== confirmPass) {
                      setStatusMsg('Passwords do not match');
                      return;
                    }
                    await fetch('/api/v1/admin/reset-password', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: resetEmail, otp, newPassword: newPass }),
                    }).catch(() => {});
                    await fetch('/api/v1/store/varahi_admin_password', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ value: newPass }),
                    }).catch(() => {});
                    localStorage.setItem('varahi_admin_password', newPass);
                    setStatusMsg('Password reset! You can login now.');
                    setOtpSent(false);
                    setOtpVerified(false);
                    setOtp('');
                    setNewPass('');
                    setConfirmPass('');
                    setForgotOpen(false);
                  }}
                  className="w-full bg-emerald-600 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  Save New Password
                </button>
              </div>
            )}
            {statusMsg && <p className="text-xs font-semibold text-brand-700 text-center">{statusMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
