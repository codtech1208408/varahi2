import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  PackageCheck,
  Store,
  Bike,
  Navigation,
  MapPin,
  Phone,
  MessageSquare,
  Star,
  Clock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MapboxMap } from '../components/MapboxMap';
import { OrderStage } from '../types';

const ORDER_STAGES: { label: OrderStage; subtitle: string; icon: React.ElementType }[] = [
  { label: 'Order Placed', subtitle: 'We have received your order', icon: PackageCheck },
  { label: 'Vendor Accepted', subtitle: 'Partner store is preparing your items', icon: Store },
  { label: 'Rider Assigned', subtitle: 'Delivery partner is heading to pickup', icon: Bike },
  { label: 'Order Picked Up', subtitle: 'Order collected securely by rider', icon: CheckCircle2 },
  { label: 'On the Way', subtitle: 'Rider is en route to your doorstep', icon: Navigation },
  { label: 'Delivered', subtitle: 'Package handed over safely', icon: MapPin },
];

export const OrderTrackingPage: React.FC = () => {
  const [liveRiderPos, setLiveRiderPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    const fetchLoc = () => {
      fetch('/api/v1/store/varahi_rider_live_location')
        .then((r) => r.json())
        .then((res) => {
          if (res?.ok && res.value && typeof res.value.lat === 'number' && typeof res.value.lng === 'number') {
            setLiveRiderPos(res.value);
          }
        })
        .catch(() => {});
    };
    fetchLoc();
    const t = setInterval(fetchLoc, 3000);
    return () => clearInterval(t);
  }, []);
  const { orderId } = useParams<{ orderId?: string }>();
  const { orders, advanceOrderStage, showToast } = useStore();

  const order = orders.find((o) => o.id === orderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-card">
          <h1 className="text-2xl font-extrabold text-slate-900">No Active Orders</h1>
          <Link to="/" className="inline-block mt-4 bg-brand-700 text-white px-6 py-3 rounded-xl font-bold text-sm">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const stageProgressPct = Math.round((order.currentStageIndex / (ORDER_STAGES.length - 1)) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-6">
      {/* Header + Order Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
        <div>
          <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-brand-700">
            Live Order Tracking
          </span>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-0.5">
            Order #{order.id}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Placed on {order.createdAt} • {order.items.length} items • ₹
            {order.total.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {orders.slice(0, 3).map((o) => (
            <Link
              key={o.id}
              to={`/track-order/${o.id}`}
              className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors ${
                o.id === order.id
                  ? 'bg-brand-700 text-white border-brand-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
              }`}
            >
              #{o.id}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Status Timeline */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 p-4 sm:p-6 shadow-card space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] sm:text-xs font-bold uppercase text-slate-400">Current Status</p>
              <h2 className="text-sm sm:text-lg font-extrabold text-brand-800">
                {ORDER_STAGES[order.currentStageIndex]?.label}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] sm:text-xs font-extrabold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shrink-0">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              {order.estimatedDelivery}
            </span>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {ORDER_STAGES.map((stage, idx) => {
              const completed = idx <= order.currentStageIndex;
              const isCurrent = idx === order.currentStageIndex;
              const Icon = stage.icon;

              return (
                <div key={stage.label} className="flex gap-3 sm:gap-3.5 items-start">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-brand-700 text-white ring-4 ring-brand-100'
                          : completed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    {idx < ORDER_STAGES.length - 1 && (
                      <div
                        className={`w-0.5 h-5 sm:h-7 mt-1 ${
                          idx < order.currentStageIndex ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pt-0.5 sm:pt-1">
                    <p
                      className={`text-xs sm:text-sm font-extrabold ${
                        completed ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {stage.label}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500">{stage.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Stage Preview Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-400">Simulate live progress:</span>
            <button
              type="button"
              onClick={() =>
                advanceOrderStage(order.id, (order.currentStageIndex + 1) % ORDER_STAGES.length)
              }
              className="text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-xl"
            >
              Advance Stage →
            </button>
          </div>
        </div>

        {/* Right: Stylized Interactive Map + Rider Info */}
        <div className="lg:col-span-7 space-y-6">
          {/* Delivery Map Card */}
          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-card">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-brand-700" />
                <span className="font-extrabold text-sm text-slate-900">Live Delivery Route Map</span>
              </div>
              <span className="text-xs font-bold text-brand-700">{stageProgressPct}% Completed</span>
            </div>

            {/* Vector Map Visualization */}
            <div className="relative h-72 sm:h-80 bg-[#ECE9F9] overflow-hidden">
              <svg viewBox="0 0 800 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                {/* City Blocks */}
                <rect width="800" height="360" fill="#EEF2FF" />
                <path d="M0 90 H800 M0 190 H800 M0 280 H800" stroke="#FFFFFF" strokeWidth="14" />
                <path d="M130 0 V360 M320 0 V360 M540 0 V360 M690 0 V360" stroke="#FFFFFF" strokeWidth="14" />
                <rect x="150" y="110" width="150" height="65" rx="12" fill="#E0E7FF" />
                <rect x="345" y="205" width="175" height="60" rx="12" fill="#DDD6FE" />
                <rect x="560" y="105" width="110" height="70" rx="12" fill="#D1FAE5" />

                {/* Route Path */}
                <path
                  d="M 145 250 C 240 245, 290 140, 410 155 C 510 165, 565 110, 655 115"
                  fill="none"
                  stroke="#C4B5FD"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="10 8"
                />
                <path
                  d="M 145 250 C 240 245, 290 140, 410 155 C 510 165, 565 110, 655 115"
                  fill="none"
                  stroke="#6D28D9"
                  strokeWidth="6"
                  strokeLinecap="round"
                />

                {/* Vendor Pickup Pin */}
                <g transform="translate(145, 250)">
                  <circle r="16" fill="#F59E0B" />
                  <circle r="7" fill="#FFFFFF" />
                </g>

                {/* Moving Rider Marker */}
                <g
                  transform={`translate(${
                    145 + Math.round(((655 - 145) * stageProgressPct) / 100)
                  }, ${250 - Math.round(((250 - 115) * stageProgressPct) / 100)})`}
                >
                  <circle r="22" fill="#6D28D9" opacity="0.22" />
                  <circle r="14" fill="#5B21B6" stroke="#FFFFFF" strokeWidth="3" />
                </g>

                {/* Customer Drop Pin */}
                <g transform="translate(655, 115)">
                  <circle r="16" fill="#10B981" />
                  <circle r="7" fill="#FFFFFF" />
                </g>
              </svg>

              {liveRiderPos && (
                <div className="absolute inset-0 z-10">
                  <MapboxMap
                    center={[liveRiderPos.lng, liveRiderPos.lat]}
                    zoom={14}
                    riderPosition={{ lat: liveRiderPos.lat, lng: liveRiderPos.lng }}
                    className="w-full h-full"
                  />
                </div>
              )}

              {/* Map Legend Pills */}
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Pickup: {order.items[0]?.vendorName}
                </div>
                <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Drop: {order.address.city} ({order.address.pincode})
                </div>
              </div>
            </div>
          </div>

          {/* Rider Info & Delivery Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {order.rider && order.rider.id && order.rider.id !== 'RID10456' ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Delivery Partner
                  </span>
                  <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                    Verified Rider
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <img
                    src={order.rider.avatar}
                    alt={order.rider.name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-brand-100"
                  />
                  <div>
                    <h3 className="font-extrabold text-slate-900">{order.rider.name}</h3>
                    <p className="text-xs text-slate-500">{order.rider.vehicle}</p>
                    <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 mt-1">
                      <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                      {order.rider.rating} • ID: {order.rider.id}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => showToast(`Calling ${order.rider?.name} (${order.rider?.phone})...`, 'info')}
                    className="inline-flex items-center justify-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold py-2.5 rounded-xl"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Rider
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast(`Opened quick chat with ${order.rider?.name}`, 'info')}
                    className="inline-flex items-center justify-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold py-2.5 rounded-xl"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-card space-y-2.5 flex flex-col justify-center">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Delivery Partner
                </span>
                <p className="font-extrabold text-slate-900 text-sm">Assigning Delivery Partner</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  A verified rider will be assigned as soon as your order is ready for pickup.
                </p>
              </div>
            )}

            <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-card space-y-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Delivery Location
              </span>
              <p className="font-extrabold text-slate-900 text-sm">{order.address.fullName}</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city},{' '}
                {order.address.state} - {order.address.pincode}
              </p>
              <p className="text-xs font-semibold text-slate-500 pt-1">
                Payment: {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
