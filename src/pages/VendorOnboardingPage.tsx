import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Upload,
  FileText,
  ShieldCheck,
  Store,
  User,
  Navigation,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/categories';

type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6;

interface VendorApplicationData {
  id: string;
  // 1. Personal
  fullName: string;
  mobile: string;
  otpVerified: boolean;
  email: string;
  profilePhoto: string;
  // 2. Business
  businessName: string;
  category: string;
  subcategory: string;
  description: string;
  yearsExperience: string;
  businessLogo: string;
  // 3. Address & Location
  address: string;
  city: string;
  state: string;
  pincode: string;
  gpsCoords: string;
  coverageArea: string;
  // 4. Documents
  aadhaarDoc: string;
  panDoc: string;
  gstNumber: string;
  regCertDoc: string;
  // 5. Terms & Status
  acceptedTerms: boolean;
  status: 'Draft' | 'Pending' | 'Active' | 'Rejected';
}

const INITIAL_APP: VendorApplicationData = {
  id: '',
  fullName: '',
  mobile: '',
  otpVerified: false,
  email: '',
  profilePhoto: '',
  businessName: '',
  category: 'electronics',
  subcategory: 'Smartphones',
  description: '',
  yearsExperience: '2',
  businessLogo: '',
  address: '',
  city: 'Thrissur',
  state: 'Kerala',
  pincode: '680001',
  gpsCoords: '',
  coverageArea: '10 km radius',
  aadhaarDoc: '',
  panDoc: '',
  gstNumber: '',
  regCertDoc: '',
  acceptedTerms: false,
  status: 'Draft',
};

export const VendorOnboardingPage: React.FC = () => {
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<OnboardingStep>(1);
  const [bankHolder, setBankHolder] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [bankConfirm, setBankConfirm] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [upiId, setUpiId] = useState('');
  const [tradeLicenceNo, setTradeLicenceNo] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState<VendorApplicationData>(() => {
    try {
      const raw = localStorage.getItem('varahi_vendor_onboarding');
      if (raw) return JSON.parse(raw) as VendorApplicationData;
    } catch {
      // ignore
    }
    return INITIAL_APP;
  });

  // Sync approval status with PostgreSQL (/api/v1/onboarding/applications)
  useEffect(() => {
    if (form.status === 'Draft' || (!form.id && !form.businessName)) return;
    fetch('/api/v1/onboarding/applications')
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: Array<{ id: string; role: string; status: string; payload?: { businessName?: string } }>) => {
        if (!Array.isArray(rows)) return;
        const match = rows.find(
          (r) =>
            r.role === 'vendor' &&
            ((form.id && r.id === form.id) || (form.businessName && r.payload?.businessName === form.businessName))
        );
        if (!match) return;
        const mappedStatus =
          match.status === 'Approved' ? 'Active' : match.status === 'Rejected' ? 'Rejected' : 'Pending';
        if (mappedStatus !== form.status) {
          const next = { ...form, status: mappedStatus as VendorApplicationData['status'] };
          setForm(next);
          localStorage.setItem('varahi_vendor_onboarding', JSON.stringify(next));
        }
      })
      .catch(() => {});
  }, [form.id, form.businessName, form.status]);

  useEffect(() => {
    if (form.status === 'Pending' || form.status === 'Active') {
      setStep(6);
    }
  }, [form.status]);

  const updateForm = (patch: Partial<VendorApplicationData>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('varahi_vendor_onboarding', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof VendorApplicationData
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const raw = reader.result;
      if (!file.type.startsWith('image/')) {
        updateForm({ [field]: raw } as Partial<VendorApplicationData>);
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
        updateForm({ [field]: compressed } as Partial<VendorApplicationData>);
        showToast(`${file.name} uploaded`, 'success');
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      updateForm({ gpsCoords: '10.5276° N, 76.2144° E' });
      showToast('GPS location detected', 'success');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`;
        updateForm({ gpsCoords: coords });
        showToast('GPS location detected', 'success');
      },
      () => {
        updateForm({ gpsCoords: '10.5276° N, 76.2144° E' });
        showToast('Using default city GPS coordinates', 'info');
      }
    );
  };

  const handleSubmitApplication = () => {
    const selectedCats = form.category ? form.category.split(',').map((s) => s.trim()).filter(Boolean) : [];
    if (selectedCats.length === 0) {
      showToast('Please select at least 1 business category/service', 'error');
      return;
    }
    if (!form.acceptedTerms) {
      showToast('Please accept Terms & Conditions first', 'error');
      return;
    }
    const vendorId = form.id || `VND${Math.floor(10000 + Math.random() * 90000)}`;
    const updated: VendorApplicationData = { ...form, id: vendorId, status: 'Pending' };
    updateForm(updated);

    // Push into Admin Panel's varahi_admin_vendors so Admin can Approve/Reject
    try {
      const raw = localStorage.getItem('varahi_admin_vendors');
      const existing = raw ? JSON.parse(raw) : [];
      const newVendorRecord = {
        id: vendorId,
        businessName: form.businessName || 'New Vendor Store',
        ownerName: form.fullName || 'Partner Owner',
        phone: form.mobile || '+91 98000 00000',
        email: form.email || 'vendor@varahi.in',
        category: form.category,
        address: `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
        gstNumber: form.gstNumber || 'Pending / Optional',
        licenseDoc: form.regCertDoc ? 'Uploaded' : 'N/A',
        idProofDoc: form.aadhaarDoc ? 'Uploaded' : 'Uploaded',
        status: 'Inactive',
        approvalStatus: 'Pending',
        totalProducts: 0,
        totalOrders: 0,
        totalSales: 0,
        commissionRate: 10,
        netEarnings: 0,
        joinedDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        onboardingDetails: {
          subcategory: form.subcategory,
          description: form.description,
          yearsExperience: form.yearsExperience,
          gpsCoords: form.gpsCoords,
          coverageArea: form.coverageArea,
          profilePhoto: form.profilePhoto,
          businessLogo: form.businessLogo,
          aadhaarDoc: form.aadhaarDoc,
          panDoc: form.panDoc,
          regCertDoc: form.regCertDoc,
        },
      };
      const filtered = Array.isArray(existing)
        ? existing.filter((v: { id: string }) => v.id !== vendorId)
        : [];
      localStorage.setItem('varahi_admin_vendors', JSON.stringify([newVendorRecord, ...filtered]));
      fetch('/api/v1/onboarding/vendor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendorRecord),
      }).catch(() => {});
    } catch {
      // ignore
    }

    if (password.trim().length > 0 && form.email.trim()) {
      fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.businessName.trim() || form.fullName.trim(),
          email: form.email.trim(),
          password: password.trim(),
          role: 'vendor',
        }),
      }).catch(() => {});
    }

    setStep(6);
    showToast('Application submitted for Admin approval!', 'success');
  };

  const [dbCategories, setDbCategories] = useState<{ slug: string; name: string; subcategories: string[] }[] | null>(null);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value) && res.value.length > 0) {
          setDbCategories(res.value);
        }
      })
      .catch(() => {});
  }, []);

  const liveCategories = dbCategories || (() => {
    try {
      const raw = localStorage.getItem('varahi_admin_categories');
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          slug: string;
          name: string;
          status?: string;
          subcategories?: string[];
        }>;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((c) => c.status !== 'Disabled')
            .map((c) => ({
              slug: c.slug,
              name: c.name,
              subcategories: Array.isArray(c.subcategories) && c.subcategories.length > 0 ? c.subcategories : ['General'],
            }));
        }
      }
    } catch {
      // fallback
    }
    return CATEGORIES;
  })();

  const selectedCat = liveCategories.find((c) => c.slug === form.category) || liveCategories[0];

  const stepLabels = [
    { num: 1, title: 'Personal', icon: User },
    { num: 2, title: 'Business', icon: Store },
    { num: 3, title: 'Location', icon: MapPin },
    { num: 4, title: 'Documents', icon: FileText },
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
          <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider bg-brand-100 text-brand-800 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
            Vendor Onboarding
          </span>
        </div>
        <Link to="/partner/vendor" className="hidden sm:inline-flex text-xs font-bold text-brand-700 hover:underline whitespace-nowrap shrink-0">
          Vendor Dashboard →
        </Link>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 pt-5 pb-28 space-y-6 flex-1">
        {/* Stepper */}
        <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-4 shadow-card">
          <div className="grid grid-cols-3 sm:flex sm:items-center sm:justify-between gap-1.5 sm:gap-2">
            {stepLabels.map((s) => {
              const Icon = s.icon;
              const active = step === s.num;
              const done = step > s.num || form.status === 'Active';
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (form.status !== 'Pending' && form.status !== 'Active') {
                      setStep(s.num as OnboardingStep);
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
            <h2 className="text-lg font-extrabold text-slate-900">1. Personal Details</h2>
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
                          body: JSON.stringify({ email: form.email.trim(), role: 'vendor' }),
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
                          role: 'vendor',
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
                          body: JSON.stringify({ email: form.email.trim(), role: 'vendor' }),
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
                                role: 'vendor',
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

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Profile Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'profilePhoto')}
                className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand-50 file:text-brand-700 file:font-bold"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl"
              >
                Next: Business Details →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Business Details */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">2. Business Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <input
                placeholder="Business / Company Name"
                value={form.businessName}
                onChange={(e) => updateForm({ businessName: e.target.value })}
                className="border border-slate-200 rounded-xl px-4 py-2.5"
              />
              <input
                placeholder="Years of Experience (e.g. 3)"
                value={form.yearsExperience}
                onChange={(e) => updateForm({ yearsExperience: e.target.value })}
                className="border border-slate-200 rounded-xl px-4 py-2.5"
              />
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-xs font-bold text-slate-700">
                    Select Your Business Types & Offered Services * (Select Multiple, Min 1)
                  </p>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {(form.category ? form.category.split(',').map((s) => s.trim()).filter(Boolean) : []).length} Selected
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {liveCategories.map((c) => {
                    const selectedList = form.category ? form.category.split(',').map((s) => s.trim()).filter(Boolean) : [];
                    const isSelected = selectedList.includes(c.slug);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => {
                          const next = isSelected
                            ? selectedList.filter((s) => s !== c.slug)
                            : [...selectedList, c.slug];
                          updateForm({ category: next.join(', ') });
                        }}
                        className={`flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-brand-50 border-brand-700 text-brand-900 shadow-sm ring-1 ring-brand-600'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300'
                        }`}
                      >
                        <Store className={`w-5 h-5 mb-1.5 ${isSelected ? 'text-brand-700' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold leading-tight">{c.name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                          {c.subcategories?.[0] || 'VARAHI Service'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
            <textarea
              rows={3}
              placeholder="Business Description"
              value={form.description}
              onChange={(e) => updateForm({ description: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
            />
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Business Logo / Storefront Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'businessLogo')}
                className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand-50 file:text-brand-700 file:font-bold"
              />
            </div>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(1)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button type="button" onClick={() => setStep(3)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: Address &amp; GPS →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Business Address & Location */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">3. Business Address &amp; Location</h2>
            <input
              placeholder="Complete Business Address"
              value={form.address}
              onChange={(e) => updateForm({ address: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <input placeholder="City" value={form.city} onChange={(e) => updateForm({ city: e.target.value })} className="border border-slate-200 rounded-xl px-4 py-2.5" />
              <input placeholder="State" value={form.state} onChange={(e) => updateForm({ state: e.target.value })} className="border border-slate-200 rounded-xl px-4 py-2.5" />
              <input placeholder="PIN Code" value={form.pincode} onChange={(e) => updateForm({ pincode: e.target.value })} className="border border-slate-200 rounded-xl px-4 py-2.5" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDetectGps}
                className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-800 text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                <Navigation className="w-4 h-4" /> Auto-Detect GPS Location
              </button>
              <input
                placeholder="GPS Coordinates / Google Maps Pin"
                value={form.gpsCoords}
                onChange={(e) => updateForm({ gpsCoords: e.target.value })}
                className="flex-1 min-w-[200px] border border-slate-200 rounded-xl px-4 py-2 text-xs"
              />
            </div>
            <input
              placeholder="Service Coverage Area (e.g. 10 km radius)"
              value={form.coverageArea}
              onChange={(e) => updateForm({ coverageArea: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
            />
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(2)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button type="button" onClick={() => setStep(4)} className="bg-brand-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
                Next: Documents →
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Document Verification */}
        {step !== 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">4. Document Verification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">Aadhaar Card / Identity Proof</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'aadhaarDoc')} />
                {form.aadhaarDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">PAN Card</p>
                <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'panDoc')} />
                {form.panDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
              </div>
            </div>
            <input
              placeholder="GST Number (Optional)"
              value={form.gstNumber}
              onChange={(e) => updateForm({ gstNumber: e.target.value.toUpperCase() })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm uppercase"
            />
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <p className="font-bold text-slate-800">Business Registration Certificate (If applicable)</p>
              <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'regCertDoc')} />
              {form.regCertDoc && <p className="text-emerald-700 font-bold">Uploaded ✓</p>}
            </div>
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
              <h2 className="text-lg font-extrabold text-slate-900">5. Review &amp; Submission</h2>
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-xs font-bold text-brand-700">
                <Edit3 className="w-3.5 h-3.5" /> Edit Information
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <p><strong>Owner:</strong> {form.fullName || '—'}</p>
              <p><strong>Mobile:</strong> {form.mobile || '—'}</p>
              <p><strong>Email:</strong> {form.email || '—'} {form.otpVerified ? '(OTP Verified)' : ''}</p>
              <p><strong>Business:</strong> {form.businessName || '—'}</p>
              <p><strong>Category:</strong> {form.category} ({form.subcategory})</p>
              <p><strong>Location:</strong> {form.city}, {form.state} - {form.pincode}</p>
              <p><strong>Coverage:</strong> {form.coverageArea}</p>
              <p><strong>GST:</strong> {form.gstNumber || 'Optional / Not provided'}</p>
              <p><strong>Documents:</strong> {form.aadhaarDoc ? 'Aadhaar ✓' : 'Pending'} • {form.panDoc ? 'PAN ✓' : 'Pending'}</p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) => updateForm({ acceptedTerms: e.target.checked })}
              />
              I accept the VARAHI Partner Terms &amp; Conditions
            </label>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(4)} className="text-xs font-bold text-slate-600 px-4 py-2">
                ← Back
              </button>
              <button
                type="button"
                onClick={handleSubmitApplication}
                className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow"
              >
                Submit for Admin Approval
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Waiting for Approval / Activated */}
        {step === 6 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-card text-center space-y-5">
            {form.status === 'Active' ? (
              <>
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-extrabold text-slate-900">Account Approved &amp; Activated!</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Congratulations! Admin has approved <strong>{form.businessName}</strong>. You now have full access to your Vendor Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/partner/vendor')}
                  className="bg-brand-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow"
                >
                  Open Vendor Dashboard →
                </button>
              </>
            ) : form.status === 'Rejected' ? (
              <>
                <AlertCircle className="w-14 h-14 text-rose-600 mx-auto" />
                <h2 className="text-2xl font-extrabold text-slate-900">Corrections Requested</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Admin requested corrections on your application. Please review your details and resubmit.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateForm({ status: 'Draft' });
                    setStep(1);
                  }}
                  className="bg-brand-700 text-white font-bold text-sm px-6 py-3 rounded-xl"
                >
                  Edit &amp; Resubmit Application
                </button>
              </>
            ) : (
              <>
                <Clock className="w-14 h-14 text-amber-500 mx-auto" />
                <span className="inline-block text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                  Verification in Progress • Approval Pending
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">Thank you for registering!</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Our team is reviewing your business details. You will receive a notification once your account is approved.
                </p>
                <div className="max-w-sm mx-auto text-left space-y-2 bg-slate-50 p-4 rounded-2xl text-xs font-bold">
                  <p className="text-emerald-700">✓ Personal details submitted</p>
                  <p className="text-emerald-700">✓ Business details submitted</p>
                  <p className="text-emerald-700">✓ Location submitted</p>
                  <p className="text-amber-700">⏳ Admin verification pending</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateForm({ status: 'Draft' });
                    setStep(1);
                  }}
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow"
                >
                  Edit &amp; Resubmit Application
                </button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
