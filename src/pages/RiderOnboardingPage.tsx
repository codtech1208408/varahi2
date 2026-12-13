import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Bike,
  FileText,
  ShieldCheck,
  User,
  Landmark,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';

type RiderStep = 1 | 2 | 3 | 4 | 5 | 6;

interface RiderApplicationData {
  id: string;
  // 1. Personal
  fullName: string;
  mobile: string;
  otpVerified: boolean;
  email: string;
  city: string;
  selfiePhoto: string;
  // 2. Vehicle & Shift
  vehicleType: 'Electric Scooter' | 'Petrol Bike' | 'Bicycle';
  vehicleNumber: string;
  shiftType: 'Full-Time (8-10 hrs)' | 'Part-Time (4-5 hrs)' | 'Weekends Only';
  kitSize: 'M' | 'L' | 'XL';
  // 3. KYC Documents
  dlDoc: string;
  aadhaarDoc: string;
  panDoc: string;
  rcDoc: string;
  // 4. Bank / UPI
  accountNumber: string;
  ifsc: string;
  upiId: string;
  // 5. Status
  acceptedTerms: boolean;
  status: 'Draft' | 'Pending' | 'Verified' | 'Rejected';
}

const INITIAL_RIDER_APP: RiderApplicationData = {
  id: '',
  fullName: '',
  mobile: '',
  otpVerified: false,
  email: '',
  city: 'Thrissur Central, Kerala',
  selfiePhoto: '',
  vehicleType: 'Electric Scooter',
  vehicleNumber: '',
  shiftType: 'Full-Time (8-10 hrs)',
  kitSize: 'L',
  dlDoc: '',
  aadhaarDoc: '',
  panDoc: '',
  rcDoc: '',
  accountNumber: '',
  ifsc: '',
  upiId: '',
  acceptedTerms: false,
  status: 'Draft',
};

export const RiderOnboardingPage: React.FC = () => {
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<RiderStep>(1);
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState<RiderApplicationData>(() => {
    try {
      const raw = localStorage.getItem('varahi_rider_onboarding');
      if (raw) return JSON.parse(raw) as RiderApplicationData;
    } catch {
      // ignore
    }
    return INITIAL_RIDER_APP;
  });

  // Sync approval status with PostgreSQL (/api/v1/onboarding/applications)
  useEffect(() => {
    if (form.status === 'Draft' || (!form.id && !form.fullName)) return;
    fetch('/api/v1/onboarding/applications')
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: Array<{ id: string; role: string; status: string; payload?: { name?: string } }>) => {
        if (!Array.isArray(rows)) return;
        const match = rows.find(
          (r) =>
            r.role === 'rider' &&
            ((form.id && r.id === form.id) || (form.fullName && r.payload?.name === form.fullName))
        );
        if (!match) return;
        const mappedStatus =
          match.status === 'Verified' ? 'Verified' : match.status === 'Rejected' ? 'Rejected' : 'Pending';
        if (mappedStatus !== form.status) {
          const next = { ...form, status: mappedStatus as RiderApplicationData['status'] };
          setForm(next);
          localStorage.setItem('varahi_rider_onboarding', JSON.stringify(next));
        }
      })
      .catch(() => {});
  }, [form.id, form.fullName, form.status]);

  useEffect(() => {
    if (form.status === 'Pending' || form.status === 'Verified') {
      setStep(6);
    }
  }, [form.status]);

  const updateForm = (patch: Partial<RiderApplicationData>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('varahi_rider_onboarding', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof RiderApplicationData
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const raw = reader.result;
      if (!file.type.startsWith('image/')) {
        updateForm({ [field]: raw } as Partial<RiderApplicationData>);
        showToast(`${file.name} uploaded`, 'success');
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        updateForm({ [field]: compressed } as Partial<RiderApplicationData>);
        showToast(`${file.name} uploaded`, 'success');
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!form.acceptedTerms) {
      showToast('Please accept Rider Partner Terms & Conditions', 'error');
      return;
    }
    const riderId = form.id || `RID${Math.floor(10000 + Math.random() * 90000)}`;
    const updated: RiderApplicationData = { ...form, id: riderId, status: 'Pending' };
    updateForm(updated);

    // Push into Admin Panel's varahi_admin_riders so Admin can Approve/Reject KYC
    try {
      const raw = localStorage.getItem('varahi_admin_riders');
      const existing = raw ? JSON.parse(raw) : [];
      const newRiderRecord = {
        id: riderId,
        name: form.fullName || 'New Delivery Partner',
        email: form.email || 'rider@varahi.in',
        phone: form.mobile || '+91 98000 00000',
        city: form.city,
        vehicle: `${form.vehicleNumber || 'KL-08-NEW'} • ${form.vehicleType}`,
        kycStatus: 'Pending',
        kycDocs: 'DL, Aadhaar, PAN',
        status: 'Inactive',
        onlineStatus: 'Offline',
        assignedDeliveries: 0,
        completedDeliveries: 0,
        pendingDeliveries: 0,
        earnings: 0,
        incentives: 0,
        joinedDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        onboardingDetails: {
          shiftType: form.shiftType,
          kitSize: form.kitSize,
          upiId: form.upiId,
          accountNumber: form.accountNumber,
          ifsc: form.ifsc,
          selfiePhoto: form.selfiePhoto,
          dlDoc: form.dlDoc,
          aadhaarDoc: form.aadhaarDoc,
          panDoc: form.panDoc,
          rcDoc: form.rcDoc,
        },
      };
      const filtered = Array.isArray(existing)
        ? existing.filter((r: { id: string }) => r.id !== riderId)
        : [];
      localStorage.setItem('varahi_admin_riders', JSON.stringify([newRiderRecord, ...filtered]));
      fetch('/api/v1/onboarding/rider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRiderRecord),
      }).catch(() => {});
    } catch {
      // ignore
    }

    if (password.trim().length > 0 && form.email.trim()) {
      fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.fullName.trim(),
          email: form.email.trim(),
          password: password.trim(),
          role: 'rider',
        }),
      }).catch(() => {});
    }

    setStep(6);
    showToast('Rider KYC submitted for Admin approval!', 'success');
  };

  const stepLabels = [
    { num: 1, title: 'Personal', icon: User },
    { num: 2, title: 'Vehicle', icon: Bike },
    { num: 3, title: 'KYC Docs', icon: FileText },
    { num: 4, title: 'Payout', icon: Landmark },
    { num: 5, title: 'Review', icon: ShieldCheck },
    { num: 6, title: 'Approval', icon: Clock },
  ];

  return (
    <div className="h-dvh overflow-y-auto bg-[#F8F7FC] flex flex-col">
      <header className="h-16 bg-white border-b border-slate-100 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/partner" className="p-2 rounded-xl hover:bg-slate-100 text-slate-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <VarahiLogo />
          <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
            Rider Onboarding
          </span>
        </div>
        <Link to="/partner/rider" className="hidden sm:inline-flex text-xs font-bold text-brand-700 hover:underline whitespace-nowrap shrink-0">
          Rider Dashboard →
        </Link>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 pt-5 pb-28 space-y-6 flex-1">
        {/* Stepper */}
        <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-4 shadow-card">
          <div className="grid grid-cols-3 sm:flex sm:items-center sm:justify-between gap-1.5 sm:gap-2">
            {stepLabels.map((s) => {
              const Icon = s.icon;
              const active = step === s.num;
              const done = step > s.num || form.status === 'Verified';
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (form.status !== 'Pending' && form.status !== 'Verified') {
                      setStep(s.num as RiderStep);
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-brand-700 text-white shadow'
                      : done
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{s.num}. {s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 1: Personal Details */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">1. Personal Details &amp; City</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <input
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => updateForm({ fullName: e.target.value })}
                className="border border-slate-200 rounded-xl px-4 py-2.5"
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => updateForm({ email: e.target.value })}
                  className="flex-1 min-w-[180px] border border-slate-200 rounded-xl px-4 py-2.5"
                />
                {!form.otpVerified ? (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!form.email.trim() || !form.email.includes('@')) {
                        showToast('Please enter a valid email address first', 'error');
                        return;
                      }
                      try {
                        const res = await fetch('/api/v1/auth/forgot-password', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: form.email.trim(), role: 'rider' }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data?.message || 'Failed to send OTP', 'error');
                          return;
                        }
                        setOtpSent(true);
                        showToast(`OTP sent to ${form.email.trim()}`, 'info');
                      } catch {
                        showToast('Network error sending OTP', 'error');
                      }
                    }}
                    className="bg-brand-50 text-brand-800 font-bold text-xs px-4 py-2.5 rounded-xl shrink-0"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                )}
              </div>
            </div>

            {!form.otpVerified && otpSent && (
              <div className="flex items-center gap-2 text-sm">
                <input
                  placeholder="Enter Email OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  className="w-44 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!otpInput.trim()) {
                      showToast('Please enter the OTP sent to your email', 'error');
                      return;
                    }
                    try {
                      const res = await fetch('/api/v1/auth/verify-otp', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          email: form.email.trim(),
                          role: 'rider',
                          otp: otpInput.trim(),
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data?.error || 'Invalid or expired OTP', 'error');
                        return;
                      }
                      updateForm({ otpVerified: true });
                      showToast('Email OTP verified!', 'success');
                    } catch {
                      showToast('Network error verifying OTP', 'error');
                    }
                  }}
                  className="bg-emerald-600 text-white font-bold text-xs px-3 py-2 rounded-xl"
                >
                  Verify
                </button>
              </div>
            )}

            <div className="relative text-sm">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Create Login Password (min 6 chars) *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <input
                placeholder="Mobile Number (+91...)"
                value={form.mobile}
                onChange={(e) => updateForm({ mobile: e.target.value })}
                className="flex-1 min-w-[200px] border border-slate-200 rounded-xl px-4 py-2.5"
              />
              {!form.otpVerified ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!form.email.trim() || !form.email.includes('@')) {
                        showToast('Please enter a valid email address first', 'error');
                        return;
                      }
                      try {
                        const res = await fetch('/api/v1/auth/forgot-password', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: form.email.trim(), role: 'rider' }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data?.message || 'Failed to send OTP', 'error');
                          return;
                        }
                        setOtpSent(true);
                        showToast(`OTP sent to ${form.email.trim()}`, 'info');
                      } catch {
                        showToast('Network error sending OTP', 'error');
                      }
                    }}
                    className="bg-brand-50 text-brand-800 font-bold text-xs px-4 py-2.5 rounded-xl"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                  {otpSent && (
                    <div className="flex items-center gap-2">
                      <input
                        placeholder="Enter Email OTP"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        className="w-36 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!otpInput.trim()) {
                            showToast('Please enter the OTP sent to your email', 'error');
                            return;
                          }
                          try {
                            const res = await fetch('/api/v1/auth/verify-otp', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                email: form.email.trim(),
                                role: 'rider',
                                otp: otpInput.trim(),
                              }),
                            });
                            const data = await res.json();
                            if (!res.ok) {
                              showToast(data?.error || 'Invalid or expired OTP', 'error');
                              return;
                            }
                            updateForm({ otpVerified: true });
                            showToast('Email OTP verified!', 'success');
                          } catch {
                            showToast('Network error verifying OTP', 'error');
                          }
                        }}
                        className="bg-emerald-600 text-white font-bold text-xs px-3 py-2 rounded-xl"
                      >
                        Verify
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" /> OTP Verified
                </span>
              )}
            </div>

            <select
              value={form.city}
              onChange={(e) => updateForm({ city: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50"
            >
              <option>Thrissur Central, Kerala</option>
              <option>Kochi, Kerala</option>
              <option>Bengaluru, Karnataka</option>
              <option>Chennai, Tamil Nadu</option>
            </select>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Rider Selfie Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'selfiePhoto')}
                className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand-50 file:text-brand-700 file:font-bold"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setStep(2)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: Vehicle &amp; Shift →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle & Shift */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">2. Vehicle, Shift &amp; Delivery Kit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <select
                value={form.vehicleType}
                onChange={(e) => updateForm({ vehicleType: e.target.value as RiderApplicationData['vehicleType'] })}
                className="border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50"
              >
                <option value="Electric Scooter">Electric Scooter</option>
                <option value="Petrol Bike">Petrol Bike</option>
                <option value="Bicycle">Bicycle</option>
              </select>
              <input
                placeholder="Vehicle Number (e.g. KL-08-BX-4920)"
                value={form.vehicleNumber}
                onChange={(e) => updateForm({ vehicleNumber: e.target.value.toUpperCase() })}
                className="border border-slate-200 rounded-xl px-4 py-2.5 uppercase"
              />
              <select
                value={form.shiftType}
                onChange={(e) => updateForm({ shiftType: e.target.value as RiderApplicationData['shiftType'] })}
                className="border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50"
              >
                <option value="Full-Time (8-10 hrs)">Full-Time (8-10 hrs)</option>
                <option value="Part-Time (4-5 hrs)">Part-Time (4-5 hrs)</option>
                <option value="Weekends Only">Weekends Only</option>
              </select>
              <select
                value={form.kitSize}
                onChange={(e) => updateForm({ kitSize: e.target.value as RiderApplicationData['kitSize'] })}
                className="border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50"
              >
                <option value="M">T-Shirt &amp; Bag Kit: M</option>
                <option value="L">T-Shirt &amp; Bag Kit: L</option>
                <option value="XL">T-Shirt &amp; Bag Kit: XL</option>
              </select>
            </div>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(1)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button type="button" onClick={() => setStep(3)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: KYC Documents →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: KYC Documents */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">3. KYC Document Upload</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">Driving Licence (Front &amp; Back)</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'dlDoc')} />
                {form.dlDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">Aadhaar Card</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'aadhaarDoc')} />
                {form.aadhaarDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">PAN Card</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'panDoc')} />
                {form.panDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">Vehicle RC Book (If motorized)</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'rcDoc')} />
                {form.rcDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
            </div>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(2)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button type="button" onClick={() => setStep(4)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: Bank &amp; UPI →
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Bank / UPI Payout */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">4. Bank &amp; UPI Payout Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <input
                placeholder="Bank Account Number"
                value={form.accountNumber}
                onChange={(e) => updateForm({ accountNumber: e.target.value })}
                className="border border-slate-200 rounded-xl px-4 py-2.5"
              />
              <input
                placeholder="IFSC Code (e.g. SBIN0001234)"
                value={form.ifsc}
                onChange={(e) => updateForm({ ifsc: e.target.value.toUpperCase() })}
                className="border border-slate-200 rounded-xl px-4 py-2.5 uppercase"
              />
            </div>
            <input
              placeholder="UPI ID for Instant Withdrawals (e.g. rider@upi)"
              value={form.upiId}
              onChange={(e) => updateForm({ upiId: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
            />
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(3)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button type="button" onClick={() => setStep(5)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: Review &amp; Submit →
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Review & Submission */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">5. Review &amp; Submit</h2>
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-xs font-bold text-brand-700">
                <Edit3 className="w-3.5 h-3.5" /> Edit Information
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <p><strong>Rider Name:</strong> {form.fullName || '—'}</p>
              <p><strong>Mobile:</strong> {form.mobile || '—'}</p>
              <p><strong>Email:</strong> {form.email || '—'} {form.otpVerified ? '(OTP Verified)' : ''}</p>
              <p><strong>Zone:</strong> {form.city}</p>
              <p><strong>Vehicle:</strong> {form.vehicleType} ({form.vehicleNumber || '—'})</p>
              <p><strong>Shift:</strong> {form.shiftType}</p>
              <p><strong>UPI / Bank:</strong> {form.upiId || form.accountNumber || '—'}</p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) => updateForm({ acceptedTerms: e.target.checked })}
              />
              I accept the VARAHI Delivery Partner Terms &amp; Safety Guidelines
            </label>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(4)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow"
              >
                Submit for Admin KYC Approval
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Waiting for Approval / Activated */}
        {step === 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-card text-center space-y-5">
            {form.status === 'Verified' ? (
              <>
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-extrabold text-slate-900">KYC Verified &amp; Account Active!</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Welcome aboard, <strong>{form.fullName || 'Rider'}</strong>! You can now go Online and accept deliveries.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/partner/rider')}
                  className="bg-brand-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow"
                >
                  Open Rider Dashboard →
                </button>
              </>
            ) : form.status === 'Rejected' ? (
              <>
                <AlertCircle className="w-14 h-14 text-rose-600 mx-auto" />
                <h2 className="text-2xl font-extrabold text-slate-900">KYC Corrections Needed</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Admin requested clearer KYC documents. Please update and resubmit.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateForm({ status: 'Draft' });
                    setStep(1);
                  }}
                  className="bg-brand-700 text-white font-bold text-sm px-6 py-3 rounded-xl"
                >
                  Edit &amp; Resubmit KYC
                </button>
              </>
            ) : (
              <>
                <Clock className="w-14 h-14 text-amber-500 mx-auto" />
                <span className="inline-block text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                  KYC Verification in Progress • Approval Pending
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">Thank you for registering!</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Our team is verifying your Driving Licence and KYC documents. You will be notified once activated.
                </p>
                <div className="max-w-sm mx-auto text-left space-y-2 bg-slate-50 p-4 rounded-2xl text-xs font-bold">
                  <p className="text-emerald-700">✓ Personal details submitted</p>
                  <p className="text-emerald-700">✓ Vehicle &amp; shift selected</p>
                  <p className="text-emerald-700">✓ KYC documents uploaded</p>
                  <p className="text-emerald-700">✓ Bank / UPI payout added</p>
                  <p className="text-amber-700">⏳ Admin KYC verification pending</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateForm({ status: 'Draft' });
                    setStep(1);
                  }}
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow"
                >
                  Edit &amp; Resubmit KYC
                </button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
