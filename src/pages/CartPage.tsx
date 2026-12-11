import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Store,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getLiveCoupons } from '../data/vendors';
import { SmartImage } from '../components/common/SmartImage';
import { CartItem } from '../types';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    couponDiscount,
    deliveryCharge,
    platformFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Group cart items by vendor
  const vendorGroups = cart.reduce<Record<string, { vendorName: string; items: CartItem[] }>>(
    (acc, item) => {
      if (!acc[item.vendorId]) {
        acc[item.vendorId] = { vendorName: item.vendorName, items: [] };
      }
      acc[item.vendorId].items.push(item);
      return acc;
    },
    {}
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-card max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Your Shopping Cart is Empty</h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Add electronics, fresh groceries, auto gear, or delicious restaurant meals from multiple
            vendors in one cart.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link
              to="/"
              className="bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-6 py-3 rounded-xl"
            >
              Start Shopping
            </Link>
            <Link
              to="/category/food"
              className="bg-brand-50 hover:bg-brand-100 text-brand-800 text-sm font-bold px-6 py-3 rounded-xl"
            >
              Order Food
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-sm text-slate-500">
            Items grouped across {Object.keys(vendorGroups).length} verified{' '}
            {Object.keys(vendorGroups).length === 1 ? 'vendor' : 'vendors'}
          </p>
        </div>
        <Link to="/" className="text-sm font-bold text-brand-700 hover:underline">
          + Add More Items
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Multi-Vendor Cart Items */}
        <div className="lg:col-span-8 space-y-5">
          {Object.entries(vendorGroups).map(([vendorId, group]) => (
            <div
              key={vendorId}
              className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-brand-50/70 border-b border-brand-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-brand-700" />
                  <span className="text-sm font-extrabold text-slate-900">{group.vendorName}</span>
                  <span className="text-[11px] font-bold bg-white text-brand-700 px-2 py-0.5 rounded-full border border-brand-200">
                    Verified Partner
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {group.items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 rounded-2xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">{item.name}</h3>
                      {item.variantLabel && (
                        <p className="text-xs text-slate-500 mt-0.5">Option: {item.variantLabel}</p>
                      )}
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="font-extrabold text-slate-900 text-base tabular-nums">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className="p-2 hover:bg-slate-200/70 rounded-l-xl"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-extrabold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className="p-2 hover:bg-slate-200/70 rounded-r-xl"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[80px]">
                        <p className="font-extrabold text-slate-900 text-sm tabular-nums">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove product"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Coupon & Price Summary */}
        <aside className="lg:col-span-4 space-y-5 sticky top-28">
          {/* Coupon Box */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-card space-y-3">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Tag className="w-4 h-4 text-brand-700" />
              Apply Coupon Code
            </h2>

            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
                <div>
                  <p className="text-xs font-extrabold text-emerald-800">{appliedCoupon.code} Applied</p>
                  <p className="text-[11px] text-emerald-700">
                    You save ₹{couponDiscount.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100"
                  aria-label="Remove coupon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. VARAHI50)"
                  className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold uppercase outline-none focus:border-brand-600"
                />
                <button
                  type="submit"
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 rounded-xl"
                >
                  Apply
                </button>
              </form>
            )}

            {couponFeedback && !appliedCoupon && (
              <p className={`text-xs font-medium ${couponFeedback.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
                {couponFeedback.message}
              </p>
            )}

            <div className="pt-1 flex flex-wrap gap-1.5">
              {getLiveCoupons().map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    const res = applyCoupon(c.code);
                    setCouponFeedback(res);
                  }}
                  className="text-[11px] font-bold bg-brand-50 hover:bg-brand-100 text-brand-800 px-2.5 py-1 rounded-lg border border-brand-100"
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Bill Details */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="font-extrabold text-slate-900 text-base">Order Summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Item Subtotal</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  ₹{cartSubtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className="font-bold tabular-nums">
                  {deliveryCharge === 0 ? (
                    <span className="text-emerald-600">FREE</span>
                  ) : (
                    `₹${deliveryCharge}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform &amp; Packaging Fee</span>
                <span className="font-bold text-slate-900 tabular-nums">₹{platformFee}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-base font-extrabold text-slate-900">Grand Total</span>
              <span className="text-xl font-extrabold text-brand-800 tabular-nums">
                ₹{cartTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Safe &amp; Secure Multi-Vendor Checkout
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
