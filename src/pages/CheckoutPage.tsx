import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  Wallet,
  CheckCircle2,
  ShieldCheck,
  Tag,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    couponDiscount,
    deliveryCharge,
    platformFee,
    cartTotal,
    appliedCoupon,
    applyCoupon,
    addresses,
    addAddress,
    selectedLocation,
    user,
    walletBalance,
    placeOrder,
    showToast,
  } = useStore();

  const detectedAddress =
    typeof window !== 'undefined' ? localStorage.getItem('varahi_detected_address') || '' : '';

  const headerAddress =
    detectedAddress || selectedLocation?.city
      ? {
          id: 'header-location',
          label: 'Home' as const,
          fullName: user?.name || 'Customer',
          phone: user?.phone || '',
          line1: detectedAddress || selectedLocation.area,
          line2: '',
          city: selectedLocation.city,
          state: '',
          pincode: (selectedLocation?.area?.match(/\b\d{6}\b/) || [''])[0],
          isDefault: true,
        }
      : null;

  const displayAddresses = addresses.length > 0 ? addresses : headerAddress ? [headerAddress] : [];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedAddressId, setSelectedAddressId] = useState(
    displayAddresses.find((a) => a.isDefault)?.id || displayAddresses[0]?.id || ''
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home' as 'Home' | 'Work' | 'Other',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [locationLink, setLocationLink] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod'] | ''>('');

  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8910');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-3xl border border-slate-100 p-10 shadow-card">
          <h1 className="text-2xl font-extrabold text-slate-900">No Items to Checkout</h1>
          <p className="text-sm text-slate-500 mt-1">Add products or food items to your cart first.</p>
          <Link
            to="/"
            className="inline-block mt-5 bg-brand-700 text-white text-sm font-bold px-6 py-3 rounded-xl"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const selectedAddress = displayAddresses.find((a) => a.id === selectedAddressId) || displayAddresses[0];

  const [isLocating, setIsLocating] = useState(false);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setIsLocating(true);
    showToast('Detecting your current location...', 'info');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const nomData = await res.json();
          const addrObj = nomData?.address || {};
          const detailedParts = [
            addrObj.house_number,
            addrObj.road,
            addrObj.neighbourhood || addrObj.residential,
            addrObj.suburb || addrObj.city_district,
            addrObj.city || addrObj.town || addrObj.village,
            addrObj.state,
            addrObj.postcode,
          ].filter(Boolean);

          const fullAddress =
            detailedParts.length >= 3
              ? detailedParts.join(', ')
              : nomData?.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

          const city = addrObj.city || addrObj.town || addrObj.village || newAddr.city;
          const state = addrObj.state || newAddr.state;
          const pincode = addrObj.postcode || newAddr.pincode;

          const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
          localStorage.setItem('varahi_detected_address', fullAddress);
          localStorage.setItem('varahi_detected_map_link', mapLink);
          setLocationLink(mapLink);
          setNewAddr((prev) => ({
            ...prev,
            line1: fullAddress,
            city,
            state,
            pincode,
          }));
          setShowNewAddress(true);
          showToast(`Location detected: ${fullAddress}`, 'success');
        } catch {
          showToast('Could not fetch address for your location', 'error');
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        showToast('Location permission denied. Please allow GPS access.', 'error');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.fullName || !newAddr.phone || !newAddr.line1 || !newAddr.pincode) {
      showToast('Please fill all required address fields', 'error');
      return;
    }
    const created = addAddress({ ...newAddr, isDefault: true });
    setSelectedAddressId(created.id);
    setShowNewAddress(false);
    setNewAddr({
      label: 'Home',
      fullName: '',
      phone: '',
      line1: '',
      line2: '',
      city: 'Thrissur',
      state: 'Kerala',
      pincode: '',
    });
  };

  const handlePlaceOrder = () => {
    const effectiveMethod = paymentMethod || 'Razorpay';
    if (!selectedAddress) {
      showToast('Please select a delivery address', 'error');
      setStep(1);
      return;
    }
    const finalizeOrder = () => {
      setIsSubmitting(true);
      setTimeout(() => {
        const order = placeOrder({ address: selectedAddress, paymentMethod: effectiveMethod as 'UPI' });
        setIsSubmitting(false);
        navigate(`/order-success/${order.id}`);
      }, 450);
    };

    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    const isOnlineGateway = paymentMethod !== 'COD' && paymentMethod !== 'Wallet';
    const RzpCtor = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;

    if (isOnlineGateway && rzpKey && RzpCtor) {
      const rzp = new RzpCtor({
        key: rzpKey,
        amount: Math.round(cartTotal * 100),
        currency: 'INR',
        name: 'VAARAHI',
        description: `Order Payment (${paymentMethod})`,
        prefill: {
          name: selectedAddress.fullName || '',
          contact: selectedAddress.phone || '',
        },
        theme: { color: '#6D28D9' },
        handler: () => {
          finalizeOrder();
        },
        modal: {
          ondismiss: () => {
            showToast('Payment cancelled', 'info');
          },
        },
      });
      rzp.open();
      return;
    }

    finalizeOrder();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Secure Checkout</h1>
        <p className="text-sm text-slate-500">Complete your order in 3 quick steps</p>
      </div>

      {/* Stepper Indicator */}
      <div className="grid grid-cols-3 gap-3 max-w-2xl">
        {[
          { num: 1, title: 'Delivery Address' },
          { num: 2, title: 'Order Summary' },
          { num: 3, title: 'Payment Method' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num as 1 | 2 | 3)}
            className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all ${
              step === s.num
                ? 'bg-brand-700 border-brand-700 text-white shadow-md'
                : step > s.num
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                step === s.num
                  ? 'bg-gold-400 text-slate-950'
                  : step > s.num
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {step > s.num ? '✓' : s.num}
            </span>
            <span className="text-xs font-bold truncate">{s.title}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Step Content */}
        <div className="lg:col-span-8 space-y-5">
          {/* STEP 1: ADDRESS */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-700" /> 1. Select Delivery Address
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewAddress((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl"
                >
                  Change Address
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {displayAddresses.map((addr) => {
                const selected = addr.id === selectedAddressId;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all ${
                      selected
                        ? 'border-brand-700 bg-brand-50/50'
                        : 'border-slate-100 hover:border-brand-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-extrabold uppercase bg-brand-100 text-brand-800 px-2.5 py-0.5 rounded-full">
                        {addr.label}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-brand-700" />}
                    </div>
                    <p className="font-bold text-sm text-slate-900">{addr.fullName}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ''}
                    </p>
                    <p className="text-xs text-slate-600">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 mt-1.5">{addr.phone}</p>
                  </button>
                );
              })}
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleSaveNewAddress}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 mt-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-800 uppercase">New Delivery Address</p>
                  <button
                    type="button"
                    onClick={handleLocateMe}
                    disabled={isLocating}
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-xl disabled:opacity-60"
                  >
                    <MapPin className="w-3.5 h-3.5" /> {isLocating ? 'Locating...' : 'Locate Me'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number *"
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                  <input
                    type="text"
                    required
                    placeholder="House / Flat / Street *"
                    value={newAddr.line1}
                    onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                    className="sm:col-span-2 border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                  <input
                    type="text"
                    placeholder="Current Location / Google Maps Link"
                    value={locationLink}
                    onChange={(e) => setLocationLink(e.target.value)}
                    className="sm:col-span-2 border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                  <input
                    type="text"
                    placeholder="Landmark / Area"
                    value={newAddr.line2}
                    onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Pincode *"
                    value={newAddr.pincode}
                    onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value.replace(/\D/g, '') })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-brand-600"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewAddress(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-700 text-white text-xs font-bold px-5 py-2 rounded-xl"
                  >
                    Save &amp; Use Address
                  </button>
                </div>
              </form>
            )}

            {step === 1 && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl"
                >
                  Continue to Order Summary
                </button>
              </div>
            )}
          </div>

          {/* STEP 2: ORDER SUMMARY & COUPON */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">2. Review Items &amp; Offers</h2>
            <div className="divide-y divide-slate-100">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.vendorName} • Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900 tabular-nums shrink-0">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder={appliedCoupon ? `Applied: ${appliedCoupon.code}` : 'Apply promo code (VARAHI50)'}
                  className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-bold uppercase outline-none focus:border-brand-600"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = applyCoupon(couponCode);
                  if (!res.ok) showToast(res.message, 'error');
                  else setCouponCode('');
                }}
                className="bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs font-bold px-4 rounded-xl"
              >
                Apply
              </button>
            </div>

            {step === 2 && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl"
                >
                  Continue to Payment
                </button>
              </div>
            )}
          </div>

          {/* STEP 3: PAYMENT METHOD */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">3. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`text-left p-4 rounded-2xl border-2 transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-brand-700 bg-brand-50/70'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">Cash on Delivery</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    COD
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Pay with cash or UPI at your doorstep</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('' as Order['paymentMethod'] | '')}
                className={`text-left p-4 rounded-2xl border-2 transition-all ${
                  paymentMethod !== 'COD'
                    ? 'border-brand-700 bg-brand-50/70'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">Pay Online</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                    Razorpay
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">UPI, Cards, NetBanking &amp; Wallets</p>
              </button>
            </div>
          </div>

        </div>

        {/* Sticky Order Total & Place Order */}
        <aside className="lg:col-span-4 sticky top-28 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Price Breakdown</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-bold text-slate-900 tabular-nums">
                ₹{cartSubtotal.toLocaleString('en-IN')}
              </span>
            </div>
            {cart.reduce((sum, item) => sum + ((item as { deliveryFee?: number }).deliveryFee || 0), 0) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-bold tabular-nums">
                  ₹{cart.reduce((sum, item) => sum + ((item as { deliveryFee?: number }).deliveryFee || 0), 0).toLocaleString('en-IN')}
                </span>
              </div>
            )}
            {cart.reduce((sum, item) => sum + ((item as { gstFee?: number }).gstFee || 0), 0) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>GST</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  ₹{cart.reduce((sum, item) => sum + ((item as { gstFee?: number }).gstFee || 0), 0).toLocaleString('en-IN')}
                </span>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="tabular-nums">-₹{couponDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="font-extrabold text-slate-900">Payable Total</span>
            <span className="text-2xl font-extrabold text-brand-800 tabular-nums">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handlePlaceOrder}
            className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 disabled:opacity-70 text-white font-extrabold text-sm py-4 rounded-2xl shadow-lg transition-all"
          >
            <Lock className="w-4 h-4 text-gold-300" />
            {isSubmitting ? 'Confirming Your Order...' : `Place Order • ₹${cartTotal.toLocaleString('en-IN')}`}
          </button>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            256-bit Encrypted Checkout • Instant Refund Protection
          </p>
        </aside>
      </div>
    </div>
  );
};
