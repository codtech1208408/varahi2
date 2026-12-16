import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Bike,
  CheckCircle2,
  MapPin,
  Clock,
  Home,
  Wallet,
  History,
  User,
  Award,
  ClipboardList,
  Store,
  Truck,
  Package,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';
import { requestRiderFcmToken } from '../lib/firebase';
import { MapboxMap } from '../components/MapboxMap';
import { RiderExtraModules } from './rider/RiderModules';

export const PartnerRiderPage: React.FC = () => {
  const { showToast } = useStore();
  const navigate = useNavigate();
  const [online, setOnline] = useState(true);
  const [liveOrders, setLiveOrders] = useState<
    Array<{
      id: string;
      total: number;
      vendorStatus?: string;
      pickupOtp?: string;
      deliveryOtp?: string;
      address?: { fullName?: string; line1?: string; city?: string };
      items?: Array<{ vendorName?: string; name?: string }>;
    }>
  >([]);
  const [otpInputMap, setOtpInputMap] = useState<Record<string, string>>({});
  const [dbRider, setDbRider] = useState<{
    id: string;
    name: string;
    location: string;
    photo?: string;
    email?: string;
    mobile?: string;
    vehicleType?: string;
    vehicleNumber?: string;
    shift?: string;
    upiOrBank?: string;
  } | null>(null);

  React.useEffect(() => {
    fetch('/api/v1/onboarding/applications')
      .then((r) => r.json())
      .then((res) => {
        const apps = Array.isArray(res) ? res : Array.isArray(res?.applications) ? res.applications : [];
        if (apps.length > 0) {
          const email = (localStorage.getItem('varahi_partner_email') || '').toLowerCase();
          const match =
            apps.find(
              (a: { role: string; payload?: { email?: string } }) =>
                a.role === 'rider' && email && (a.payload?.email || '').toLowerCase() === email
            ) || apps.find((a: { role: string }) => a.role === 'rider');
          if (match?.payload) {
            setDbRider({
              id: match.id,
              name: match.payload.name || match.payload.fullName || localStorage.getItem('varahi_partner_name') || 'Delivery Rider',
              location: [match.payload.city, match.payload.state].filter(Boolean).join(', ') || match.payload.city || 'India',
              photo: match.payload.profilePhoto,
              email: match.payload.email,
              mobile: match.payload.phone || match.payload.mobile,
              vehicleType: match.payload.vehicleType,
              vehicleNumber: match.payload.vehicleNumber,
              shift: match.payload.shift,
              upiOrBank: match.payload.upiOrBank,
            });
            return;
          }
        }
        try {
          const raw = localStorage.getItem('varahi_rider_onboarding');
          if (raw) {
            const p = JSON.parse(raw);
            setDbRider({
              id: p.id || 'RID-LIVE',
              name: p.fullName || p.name || localStorage.getItem('varahi_partner_name') || 'Delivery Rider',
              location: p.city || 'India',
              photo: p.profilePhoto,
              email: p.email,
              mobile: p.mobile || p.phone,
              vehicleType: p.vehicleType,
              vehicleNumber: p.vehicleNumber,
              shift: p.shift,
              upiOrBank: p.upiOrBank,
            });
          }
        } catch {}
      })
      .catch(() => {});
    const syncOrders = () => {
      fetch('/api/v1/store/varahi_orders')
        .then((r) => r.json())
        .then((res) => {
          if (res?.ok && Array.isArray(res.value)) {
            setLiveOrders(res.value.filter((o: { id: string }) => !['VH48291', 'VH47904'].includes(o.id)));
          }
        })
        .catch(() => {});
    };
    syncOrders();
    const poll = setInterval(syncOrders, 5000);
    window.addEventListener('focus', syncOrders);
    return () => {
      clearInterval(poll);
      window.removeEventListener('focus', syncOrders);
    };
  }, []);
  const readyCount = liveOrders.filter((o) =>
    ['Packed / Ready', 'Out for Delivery'].includes(o.vendorStatus || '')
  ).length;

  useEffect(() => {
    const unlock = () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') ctx.resume();
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    if (!online || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetch('/api/v1/store/varahi_rider_live_location', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            value: {
              lat: latitude,
              lng: longitude,
              updatedAt: Date.now(),
            },
          }),
        }).catch(() => {});
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [online]);

  useEffect(() => {
    if (!online) return;
    requestRiderFcmToken().then(async (token) => {
      if (!token) return;
      try {
        const res = await fetch('/api/v1/store/varahi_rider_fcm_tokens').then((r) => r.json());
        const existing: string[] = Array.isArray(res?.value) ? res.value : [];
        if (!existing.includes(token)) {
          await fetch('/api/v1/store/varahi_rider_fcm_tokens', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ value: [...existing, token] }),
          });
        }
      } catch {
        // ignore
      }
    });
  }, [online]);

  useEffect(() => {
    if (!online || readyCount === 0) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      [0, 0.22, 0.44].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.16);
      });
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance('Dear Rider, you have received an order');
        utter.rate = 1;
        utter.pitch = 1;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // ignore autoplay restrictions
    }
  }, [readyCount, online]);

  const [countdown, setCountdown] = useState(57);
  const [requestState, setRequestState] = useState<'pending' | 'accepted' | 'rejected' | 'idle'>('idle');
  const [activeTab, setActiveTab] = useState<
    | 'home'
    | 'orders'
    | 'pickup'
    | 'delivery'
    | 'status'
    | 'wallet'
    | 'reports'
    | 'notifications'
    | 'support'
    | 'profile'
  >('home');
  const [earnings, setEarnings] = useState(0);
  const [deliveries, setDeliveries] = useState(0);

  useEffect(() => {
    if (requestState !== 'pending' || !online) return;
    const t = setInterval(() => {
      setCountdown((c) => (c > 1 ? c - 1 : 57));
    }, 1000);
    return () => clearInterval(t);
  }, [requestState, online]);

  const navItems: { id: typeof activeTab; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'orders', label: 'Order Management', icon: ClipboardList },

    { id: 'wallet', label: 'Wallet & Earnings', icon: Wallet },

    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Help & Support', icon: HelpCircle },
    { id: 'profile', label: 'Rider Profile', icon: User },
  ];

  const handleAccept = () => {
    setRequestState('accepted');
    setEarnings((e) => e + 65);
    setDeliveries((d) => d + 1);
    showToast('Delivery #VH48291 accepted! Navigating to Spice Garden Restaurant.');
  };

  const handleReject = () => {
    setRequestState('rejected');
    showToast('Delivery request skipped.', 'info');
  };

  return (
    <div className="flex-1 overflow-hidden bg-[#F8F7FC] flex flex-col">
      {/* Fixed Partner Header */}
      <header className="shrink-0 bg-white border-b border-slate-100 z-30 shadow-header">
        <div className="w-full px-4 sm:px-6 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/partner" className="p-1.5 -ml-1 rounded-xl hover:bg-slate-100 text-slate-700">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <span className="sm:hidden"><VarahiLogo size="sm" /></span>
              <span className="hidden sm:inline-flex"><VarahiLogo size="md" /></span>
              <span className="text-xs sm:text-sm font-bold text-slate-500">Partner</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-800 text-xs font-bold px-3 py-1.5 rounded-full border border-brand-100">
              <Bike className="w-3.5 h-3.5" /> Rider
            </span>
            <button
              type="button"
              onClick={() => showToast('New delivery request nearby!', 'info')}
              className="relative p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Sidebar + Main Content */}
      <div className="flex-1 overflow-hidden flex w-full">
        {/* Fixed Desktop Left Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-100 flex-col justify-between p-4 overflow-y-auto">
          <div className="space-y-5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-brand-50 to-purple-50 border border-brand-100 flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80"
                alt="Rider"
                className="w-10 h-10 rounded-full object-cover border border-white shadow-sm"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">{dbRider?.name || 'RID10456'}</p>
                <p className="text-[11px] text-emerald-700 font-bold">
                  {online ? '● Online' : '● Offline'}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2">
            <Link
              to="/"
              className="block text-center text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 py-2.5 rounded-xl transition-colors"
            >
              ← Back to Customer Store
            </Link>
            <button
              type="button"
              onClick={() => {
                showToast('Logged out of Rider Panel', 'info');
                navigate('/auth?view=partner&role=rider');
              }}
              className="w-full text-center text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 py-2.5 rounded-xl transition-colors"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Independently Scrollable Main Panel */}
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
          {/* Rider Profile + Online Toggle Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 flex items-center gap-3.5">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80"
                alt="Rider"
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-brand-200"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-lg font-extrabold text-slate-900">
                    {dbRider ? `${dbRider.name} (${dbRider.id})` : 'Rider ID: RID10456'}
                  </h1>
                  <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Kerala, Thrissur
                </p>
              </div>
            </div>

            <div
              className={`lg:col-span-5 rounded-2xl px-4 py-3 flex items-center justify-between border transition-colors ${
                online ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    online ? 'bg-emerald-600' : 'bg-slate-400'
                  }`}
                />
                <span
                  className={`text-sm font-extrabold ${
                    online ? 'text-emerald-800' : 'text-slate-600'
                  }`}
                >
                  {online ? 'Online' : 'Offline'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOnline((v) => !v);
                  showToast(
                    !online ? 'You are now Online for deliveries' : 'You are now Offline',
                    'info'
                  );
                }}
                aria-label="Toggle Online Status"
                className={`w-12 h-6 rounded-full p-0.5 transition-colors ${
                  online ? 'bg-emerald-600' : 'bg-slate-400'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    online ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {activeTab === 'home' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
              <div className="xl:col-span-7 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <span className="text-amber-500 font-extrabold text-sm sm:text-base block mb-0.5">
                      ₹
                    </span>
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      ₹{earnings.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10.5px] sm:text-xs text-slate-500 font-medium">
                      Today&apos;s Earnings
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <Bike className="w-4 h-4 sm:w-5 sm:h-5 text-brand-700 mx-auto mb-1" />
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      {deliveries}
                    </p>
                    <p className="text-[10.5px] sm:text-xs text-slate-500 font-medium">Deliveries</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <Award className="w-4 h-4 sm:w-5 sm:h-5 text-brand-700 mx-auto mb-1" />
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      ₹0
                    </p>
                    <p className="text-[10.5px] sm:text-xs text-slate-500 font-medium">Incentives</p>
                  </div>
                </div>

                {online &&
                  liveOrders.filter((o) =>
                    ['Out for Delivery', 'Rider Assigned', 'Picked Up'].includes(o.vendorStatus || '')
                  ).length === 0 && (
                    <div className="bg-white rounded-3xl border border-brand-100 p-6 shadow-card flex items-center gap-4">
                      <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-2xl bg-brand-400 opacity-30" />
                        <Bike className="w-6 h-6 relative" />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">Searching for nearby orders...</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          You are Online. New orders marked Out for Delivery will alert you here automatically.
                        </p>
                      </div>
                    </div>
                  )}

                {online && (
                  <div className="bg-white rounded-3xl border border-slate-100 p-4 shadow-card space-y-2">
                    <p className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-700" /> Live Delivery Zone Map
                    </p>
                    <MapboxMap
                      center={[78.4867, 17.385]}
                      zoom={13}
                      riderPosition={{ lat: 17.385, lng: 78.4867, heading: 0 }}
                      className="w-full h-56 rounded-2xl overflow-hidden border border-slate-200"
                    />
                  </div>
                )}

                {online &&
                  liveOrders
                    .filter((o) =>
                      ['Out for Delivery', 'Rider Assigned', 'Picked Up'].includes(o.vendorStatus || '')
                    )
                    .map((ord) => {
                      const vStatus = ord.vendorStatus || 'Out for Delivery';
                      const storeName = ord.items?.[0]?.vendorName || 'VARAHI Store';
                      const otpVal = otpInputMap[ord.id] || '';
                      const updateOrderStatus = async (nextStatus: string) => {
                        const updated = liveOrders.map((o) =>
                          o.id === ord.id ? { ...o, vendorStatus: nextStatus } : o
                        );
                        setLiveOrders(updated);
                        await fetch('/api/v1/store/varahi_orders', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ value: updated }),
                        }).catch(() => {});
                      };

                      return (
                        <div
                          key={ord.id}
                          className="bg-white rounded-3xl border-2 border-brand-200 p-5 shadow-card space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                              Live Order #{ord.id} • {vStatus}
                            </span>
                            <span className="text-sm font-extrabold text-brand-700">
                              ₹{ord.total.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 space-y-1">
                            <p><strong>Pickup:</strong> {storeName}</p>
                            <p><strong>Drop:</strong> {ord.address?.fullName || 'Customer'} ({ord.address?.city || ''})</p>
                          </div>

                          {vStatus === 'Out for Delivery' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateOrderStatus('Rider Assigned');
                                showToast(`Accepted Order #${ord.id}! Head to ${storeName} for pickup.`, 'success');
                              }}
                              className="w-full bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold py-2.5 rounded-xl"
                            >
                              Accept Delivery Request
                            </button>
                          )}

                          {vStatus === 'Rider Assigned' && (
                            <div className="flex items-center gap-2">
                              <input
                                maxLength={4}
                                placeholder="Enter 4-digit Store Pickup OTP"
                                value={otpVal}
                                onChange={(e) =>
                                  setOtpInputMap((prev) => ({ ...prev, [ord.id]: e.target.value.replace(/\D/g, '') }))
                                }
                                className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (ord.pickupOtp && otpVal !== ord.pickupOtp) {
                                    showToast('Invalid Store Pickup OTP', 'error');
                                    return;
                                  }
                                  setOtpInputMap((prev) => ({ ...prev, [ord.id]: '' }));
                                  await updateOrderStatus('Picked Up');
                                  showToast('Pickup verified! Ride started to customer.', 'success');
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                              >
                                Verify Pickup &amp; Start Ride
                              </button>
                            </div>
                          )}

                          {vStatus === 'Picked Up' && (
                            <div className="flex items-center gap-2">
                              <input
                                maxLength={4}
                                placeholder="Enter 4-digit Customer Delivery OTP"
                                value={otpVal}
                                onChange={(e) =>
                                  setOtpInputMap((prev) => ({ ...prev, [ord.id]: e.target.value.replace(/\D/g, '') }))
                                }
                                className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (ord.deliveryOtp && otpVal !== ord.deliveryOtp) {
                                    showToast('Invalid Customer Delivery OTP', 'error');
                                    return;
                                  }
                                  setOtpInputMap((prev) => ({ ...prev, [ord.id]: '' }));
                                  await updateOrderStatus('Delivered');
                                  showToast(`Order #${ord.id} Delivered!`, 'success');
                                }}
                                className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
                              >
                                Verify &amp; Complete Ride
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                {/* New Delivery Request Card */}
                <div className="hidden bg-white rounded-3xl border border-brand-100 p-4 sm:p-6 shadow-card space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="bg-amber-100 text-amber-900 text-xs font-extrabold px-3 py-1 rounded-full">
                      {requestState === 'accepted'
                        ? 'Active Delivery'
                        : requestState === 'rejected'
                        ? 'Waiting for Next Request'
                        : 'New Delivery Request'}
                    </span>
                    {requestState === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600 tabular-nums">
                        <Clock className="w-3.5 h-3.5" /> {countdown}s
                      </span>
                    )}
                  </div>

                  {requestState === 'rejected' ? (
                    <div className="py-6 text-center space-y-2">
                      <p className="text-xs sm:text-sm text-slate-500">
                        Searching for nearby delivery requests...
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setRequestState('pending');
                          setCountdown(57);
                        }}
                        className="text-xs font-bold text-brand-700 underline"
                      >
                        Simulate New Request
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-12 gap-3 sm:gap-5 items-center">
                        <div className="col-span-7 space-y-3.5">
                          <div className="flex items-start gap-2.5">
                            <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0">
                              ●
                            </span>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">
                                Pickup
                              </p>
                              <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                                Spice Garden Restaurant
                              </p>
                              <p className="text-[10.5px] sm:text-xs text-slate-500">
                                MG Road, Thrissur
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0">
                              ●
                            </span>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Drop</p>
                              <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                                Kumar Residence
                              </p>
                              <p className="text-[10.5px] sm:text-xs text-slate-500">
                                Chembukkavu, Thrissur
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="col-span-5 h-24 sm:h-36 rounded-2xl bg-[#EEF2FF] border border-brand-100 overflow-hidden">
                          <svg viewBox="0 0 140 100" className="w-full h-full">
                            <rect width="140" height="100" fill="#EEF2FF" />
                            <path
                              d="M0 30 H140 M0 70 H140 M45 0 V100 M100 0 V100"
                              stroke="#fff"
                              strokeWidth="6"
                            />
                            <path
                              d="M30 78 C55 72, 65 30, 108 26"
                              fill="none"
                              stroke="#6D28D9"
                              strokeWidth="4"
                              strokeLinecap="round"
                            />
                            <circle cx="30" cy="78" r="6" fill="#10B981" stroke="#fff" strokeWidth="2" />
                            <circle cx="108" cy="26" r="6" fill="#6D28D9" stroke="#fff" strokeWidth="2" />
                          </svg>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-slate-100">
                        <span className="text-slate-500">
                          Order Value <strong className="text-slate-900">₹398</strong>
                        </span>
                        <span className="text-slate-500">
                          Distance <strong className="text-slate-900">3.2 km</strong>
                        </span>
                      </div>

                      {requestState === 'pending' ? (
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={handleReject}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm py-2.5 sm:py-3 rounded-xl"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={handleAccept}
                            className="bg-gradient-to-r from-brand-800 to-brand-700 hover:from-brand-900 hover:to-brand-800 text-white font-bold text-xs sm:text-sm py-2.5 sm:py-3 rounded-xl shadow"
                          >
                            Accept
                          </button>
                        </div>
                      ) : (
                        <Link
                          to="/track-order/VH48291"
                          className="block text-center bg-emerald-600 text-white font-bold text-xs sm:text-sm py-3 rounded-xl"
                        >
                          Open Navigation &amp; Drop Details
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Right 5 Cols: Today's Activity */}
              <div className="xl:col-span-5 bg-white lg:rounded-3xl lg:border lg:border-slate-100 lg:p-6 lg:shadow-card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Today&apos;s Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="text-xs font-bold text-brand-700"
                  >
                    View All &gt;
                  </button>
                </div>

                <div className="space-y-3">
                  {liveOrders.filter((o) => o.vendorStatus === 'Delivered').length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No completed deliveries yet today.</p>
                  ) : (
                    liveOrders
                      .filter((o) => o.vendorStatus === 'Delivered')
                      .slice(0, 5)
                      .map((o) => ({
                        title: `Delivered #${o.id} • ${o.items?.[0]?.vendorName || 'Store'}`,
                        meta: `${o.address?.city || 'Local'} • Completed`,
                        payout: '+₹50',
                      }))
                      .map((item, idx) => (
                    <div
                      key={item.title}
                      className={`bg-white lg:bg-slate-50/70 rounded-2xl border border-slate-100 p-3.5 shadow-card lg:shadow-none flex items-center justify-between ${
                        idx > 0 ? 'hidden lg:flex' : ''
                      }`}
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500">{item.meta}</p>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                        {item.payout}
                      </span>
                    </div>
                  )))}
                </div>
              </div>
            </div>
          )}

          <RiderExtraModules
            section={activeTab}
            orders={liveOrders}
            showToast={showToast}
            riderProfile={{ name: 'Varahi Rider', city: 'Hyderabad', vehicleType: 'Bike' }}
            onUpdateOrderStatus={async (orderId, status) => {
              const updated = liveOrders.map((o) =>
                o.id === orderId ? { ...o, vendorStatus: status } : o
              );
              setLiveOrders(updated);
              await fetch('/api/v1/store/varahi_orders', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ value: updated }),
              }).catch(() => {});
              showToast(`Order #${orderId} updated to ${status}`, 'success');
            }}
          />

          {activeTab === 'wallet' && (
            <div className="space-y-4 max-w-2xl">
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">Rider Earnings &amp; Payouts</h2>
                <p className="text-3xl font-extrabold text-brand-800 tabular-nums">
                  ₹{earnings.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500">
                  Completed {deliveries} deliveries today • Instant UPI payout available
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    if (earnings <= 0) {
                      showToast('No earnings available to withdraw yet.', 'info');
                      return;
                    }
                    const amtStr = window.prompt('Enter amount to withdraw (₹):', String(earnings));
                    const amt = amtStr ? Number(amtStr) : 0;
                    if (!amt || amt <= 0 || amt > earnings) {
                      showToast('Please enter a valid withdrawal amount.', 'error');
                      return;
                    }
                    try {
                      const limRes = await fetch('/api/v1/store/varahi_withdraw_limits').then((r) => r.json());
                      const maxLim = Number(limRes?.value?.riderLimit || 0);
                      if (maxLim > 0 && amt > maxLim) {
                        showToast(`Maximum withdrawal limit is ₹${maxLim}.`, 'error');
                        return;
                      }
                      const reqRes = await fetch('/api/v1/store/varahi_withdraw_requests').then((r) => r.json());
                      const existing = Array.isArray(reqRes?.value) ? reqRes.value : [];
                      const newReq = {
                        id: `WD-${Date.now()}`,
                        role: 'rider',
                        name: 'Rider',
                        amount: amt,
                        status: 'Pending',
                        createdAt: new Date().toISOString(),
                      };
                      await fetch('/api/v1/store/varahi_withdraw_requests', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ value: [newReq, ...existing] }),
                      });
                      setEarnings((e) => Math.max(0, e - amt));
                      showToast(`Withdrawal request of ₹${amt} sent for Admin approval!`, 'success');
                    } catch {
                      showToast('Failed to submit withdrawal request.', 'error');
                    }
                  }}
                  className="mt-3 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Withdraw
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">Payment History</h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {liveOrders.filter((o) => o.vendorStatus === 'Delivered').length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No payment transactions yet.</p>
                  ) : (
                    liveOrders
                      .filter((o) => o.vendorStatus === 'Delivered')
                      .map((o) => ({
                        id: o.id,
                        title: `Delivery #${o.id} Earning`,
                        date: 'Today',
                        amount: '+₹50',
                        status: 'Credited',
                        type: 'credit',
                      }))
                      .map((tx) => (
                    <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">{tx.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {tx.id} • {tx.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-extrabold ${
                            tx.type === 'credit' ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {tx.amount}
                        </p>
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  )))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3 max-w-3xl">
              <h2 className="text-lg font-extrabold text-slate-900">Completed Trip History</h2>
              {liveOrders.filter((o) => o.vendorStatus === 'Delivered').length === 0 ? (<p className="text-slate-500 py-2">No completed trips yet.</p>) : liveOrders.filter((o) => o.vendorStatus === 'Delivered').map((o) => (<div key={o.id} className="p-3 rounded-xl bg-slate-50 font-semibold text-slate-800">Delivered #{o.id}</div>))}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4 max-w-2xl">
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">Rider Profile &amp; Onboarding</h2>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    KYC Approved
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('support')}
                  className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  Help &amp; Support
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <div><strong>Rider ID:</strong> {dbRider?.id || 'RID10456'}</div>
                  <div><strong>Rider Name:</strong> {dbRider?.name || 'Rider'}</div>
                  {dbRider?.email && <div><strong>Email:</strong> {dbRider.email}</div>}
                  {dbRider?.mobile && <div><strong>Mobile:</strong> {dbRider.mobile}</div>}
                  <div><strong>Location / Zone:</strong> {dbRider?.location || 'Thrissur, Kerala'}</div>
                  {dbRider?.shift && <div><strong>Shift:</strong> {dbRider.shift}</div>}
                  {dbRider?.vehicleType && (
                    <div><strong>Vehicle:</strong> {dbRider.vehicleType}{dbRider.vehicleNumber ? ` (${dbRider.vehicleNumber})` : ''}</div>
                  )}
                  {dbRider?.upiOrBank && <div className="sm:col-span-2"><strong>Payout (UPI / Bank):</strong> {dbRider.upiOrBank}</div>}
                </div>
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">Driving Licence</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">Verified</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">Aadhaar / PAN KYC</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">Uploaded &amp; Approved</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">Live GPS Sharing</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">{online ? 'Active' : 'Paused'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Rider Support &amp; Alerts</h3>
                  <p className="text-xs text-slate-500">24/7 delivery helpline &amp; SOS support</p>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Rider support ticket created. Dispatch will call you shortly.', 'info')}
                  className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Contact Dispatch Support
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Fixed Mobile-Only Bottom Nav */}
      <nav className="lg:hidden shrink-0 bg-white border-t border-slate-200 px-3 py-1.5 flex items-center justify-around z-30">
        {navItems
          .filter((tab) => ['home', 'wallet', 'reports', 'profile'].includes(tab.id))
          .map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-4 py-1 text-[11px] font-semibold ${
                active ? 'text-brand-800 font-bold' : 'text-slate-500'
              }`}
            >
              <tab.icon className={`w-5 h-5 ${active ? 'fill-brand-700 text-brand-700' : ''}`} />
              <span>
                {tab.id === 'home'
                  ? 'Home'
                  : tab.id === 'orders'
                  ? 'Orders'
                  : tab.id === 'pickup'
                  ? 'Pickup'
                  : tab.id === 'delivery'
                  ? 'Delivery'
                  : tab.id === 'status'
                  ? 'Status'
                  : tab.id === 'wallet'
                  ? 'Wallet'
                  : tab.id === 'reports'
                  ? 'History'
                  : tab.id === 'notifications'
                  ? 'Alerts'
                  : tab.id === 'support'
                  ? 'Support'
                  : 'Profile'}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
