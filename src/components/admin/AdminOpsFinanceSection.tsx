import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  Bike,
  Tag,
  Image,
  Bell,
  Wallet,
  Send,
  Plus,
  CheckCircle2,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { Order } from '../../types';
import {
  AVAILABLE_RIDERS,
  CommissionRule,
  DeliverySettings,
  HeroBannerConfig,
  PayoutRequest,
  TransactionRecord,
} from '../../data/adminData';
import { COUPONS } from '../../data/vendors';

const STAGE_LABELS = [
  'Order Placed',
  'Vendor Accepted',
  'Rider Assigned',
  'Order Picked Up',
  'On the Way',
  'Delivered',
];

interface AdminOrdersSectionProps {
  orders: Order[];
  onAdvanceStage: (orderId: string) => void;
  onAssignRider: (orderId: string, riderName: string) => void;
}

export const AdminOrdersSection: React.FC<AdminOrdersSectionProps> = ({
  orders,
  onAdvanceStage,
  onAssignRider,
}) => {
  const [assignedRiders, setAssignedRiders] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Live Order Tracking &amp; Rider Assignment
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Monitor active orders, assign delivery partners, and update fulfillment stages
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const currentRider = assignedRiders[order.id] || order.rider.name;
          return (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-100 p-5 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-extrabold text-slate-900">Order #{order.id}</h2>
                    <span className="text-[11px] font-bold bg-brand-50 text-brand-800 px-2.5 py-0.5 rounded-full">
                      {STAGE_LABELS[order.currentStageIndex] || 'Order Placed'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {order.address.fullName} • {order.address.city} • {order.items.length} items •{' '}
                    <strong>₹{order.total.toLocaleString('en-IN')}</strong> ({order.paymentMethod})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAdvanceStage(order.id)}
                    disabled={order.currentStageIndex >= 5}
                    className="inline-flex items-center gap-1 bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    {order.currentStageIndex >= 5 ? 'Delivered' : 'Advance Stage'}
                  </button>
                  <Link
                    to={`/track-order/${order.id}`}
                    className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl"
                  >
                    Live Map <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Bike className="w-4 h-4 text-brand-700" />
                  <span>
                    Assigned Rider: <strong className="text-slate-900">{currentRider}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Assign Rider:</span>
                  <select
                    value={currentRider}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAssignedRiders((prev) => ({ ...prev, [order.id]: val }));
                      onAssignRider(order.id, val);
                    }}
                    className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold bg-slate-50 outline-none focus:border-brand-600"
                  >
                    {AVAILABLE_RIDERS.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name} ({r.id}) • ★{r.rating}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface AdminFinanceSectionProps {
  deliverySettings: DeliverySettings;
  onSaveDeliverySettings: (next: DeliverySettings) => void;
  commissions: CommissionRule[];
  onUpdateCommission: (category: string, pct: number) => void;
  payouts: PayoutRequest[];
  onSettlePayout: (id: string) => void;
  transactions: TransactionRecord[];
  onRefundTransaction: (id: string) => void;
}

export const AdminFinanceSection: React.FC<AdminFinanceSectionProps> = ({
  deliverySettings,
  onSaveDeliverySettings,
  commissions,
  onUpdateCommission,
  payouts,
  onSettlePayout,
  transactions,
  onRefundTransaction,
}) => {
  const [tab, setTab] = useState<'payouts' | 'transactions' | 'rates'>('payouts');
  const [txFilter, setTxFilter] = useState<'All' | TransactionRecord['type']>('All');
  const [delForm, setDelForm] = useState(deliverySettings);

  const visibleTx = transactions.filter((t) => txFilter === 'All' || t.type === txFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Payouts, Settlements, Commissions &amp; Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage vendor/rider payouts, refund reports, delivery charges &amp; category commissions
          </p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
          {[
            { id: 'payouts', label: 'Payouts' },
            { id: 'transactions', label: 'Transactions & Refunds' },
            { id: 'rates', label: 'Delivery & Commissions' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                tab === t.id ? 'bg-brand-700 text-white' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'payouts' && (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm text-slate-900">{p.recipientName}</h3>
                    <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded-full">
                      {p.recipientType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.accountMask} • Requested {p.requestedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  ₹{p.amount.toLocaleString('en-IN')}
                </span>
                {p.status === 'Settled' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSettlePayout(p.id)}
                    className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
                  >
                    Approve Payout
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Order Payment', 'Refund', 'Vendor Settlement'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTxFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                  txFilter === f
                    ? 'bg-brand-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase text-slate-500">
                    <th className="py-3 px-4">TXN ID</th>
                    <th className="py-3 px-4">Ref / Order</th>
                    <th className="py-3 px-4">Party</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {visibleTx.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">{t.id}</td>
                      <td className="py-3 px-4 text-slate-600">#{t.orderId}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{t.customerName}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {t.type} ({t.method})
                      </td>
                      <td className="py-3 px-4 font-extrabold tabular-nums">
                        ₹{t.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            t.status === 'Refund Pending'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {t.status === 'Refund Pending' ? (
                          <button
                            type="button"
                            onClick={() => onRefundTransaction(t.id)}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg"
                          >
                            Process Refund
                          </button>
                        ) : (
                          <span className="text-slate-400">{t.date}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'rates' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Delivery Charges */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveDeliverySettings(delForm);
            }}
            className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4"
          >
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-brand-700" /> Delivery Charge Configuration
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">Base Delivery Fee (₹)</label>
                <input
                  type="number"
                  value={delForm.baseFee}
                  onChange={(e) => setDelForm({ ...delForm, baseFee: Number(e.target.value) })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Free Delivery Above (₹)</label>
                <input
                  type="number"
                  value={delForm.freeDeliveryAbove}
                  onChange={(e) =>
                    setDelForm({ ...delForm, freeDeliveryAbove: Number(e.target.value) })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Per km Beyond 5km (₹)</label>
                <input
                  type="number"
                  value={delForm.perKmBeyond5Km}
                  onChange={(e) =>
                    setDelForm({ ...delForm, perKmBeyond5Km: Number(e.target.value) })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Platform Packaging Fee (₹)</label>
                <input
                  type="number"
                  value={delForm.platformPackagingFee}
                  onChange={(e) =>
                    setDelForm({ ...delForm, platformPackagingFee: Number(e.target.value) })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              Save Delivery Rules
            </button>
          </form>

          {/* Vendor / Category Commissions */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="font-extrabold text-slate-900">Vendor &amp; Category Commissions (%)</h2>
            <div className="space-y-2.5">
              {commissions.map((rule) => (
                <div
                  key={rule.category}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50"
                >
                  <span className="text-xs font-extrabold text-slate-800">{rule.category}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={rule.commissionPercent}
                      onChange={(e) =>
                        onUpdateCommission(rule.category, Number(e.target.value))
                      }
                      className="w-16 border border-slate-200 bg-white rounded-lg px-2 py-1 text-xs font-extrabold text-center"
                    />
                    <span className="text-xs font-bold text-slate-500">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface AdminMarketingSectionProps {
  banners: HeroBannerConfig[];
  onToggleBanner: (id: string) => void;
  onAddToast: (msg: string) => void;
}

export const AdminMarketingSection: React.FC<AdminMarketingSectionProps> = ({
  banners,
  onToggleBanner,
  onAddToast,
}) => {
  const [couponList, setCouponList] = useState(
    COUPONS.map((c) => ({ ...c, active: true }))
  );
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState('150');

  const [notifTarget, setNotifTarget] = useState('All Customers');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [sentNotifs, setSentNotifs] = useState([
    { id: '1', target: 'All Customers', title: 'Flash Sale Live: Up to 70% OFF', time: 'Today, 10:00 AM' },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Coupons, Banners, Offers &amp; Notifications
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Launch promotional campaigns, homepage hero banners &amp; push alerts
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coupons */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
            <Tag className="w-4 h-4 text-brand-700" /> Coupons &amp; Offers
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCode.trim()) return;
              setCouponList((prev) => [
                {
                  code: newCode.trim().toUpperCase(),
                  title: `Flat ₹${newDiscount} OFF Promo`,
                  description: 'Created from Admin Panel',
                  discountType: 'flat',
                  discountValue: Number(newDiscount) || 100,
                  minOrderValue: 499,
                  categoryLabel: 'All Shopping',
                  expiry: 'Valid 30 days',
                  active: true,
                },
                ...prev,
              ]);
              onAddToast(`Coupon ${newCode.trim().toUpperCase()} published!`);
              setNewCode('');
            }}
            className="flex gap-2"
          >
            <input
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. FESTIVE150)"
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold uppercase outline-none"
            />
            <input
              type="number"
              value={newDiscount}
              onChange={(e) => setNewDiscount(e.target.value)}
              placeholder="₹ OFF"
              className="w-24 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-brand-700 text-white text-xs font-bold px-3.5 rounded-xl"
            >
              <Plus className="w-4 h-4" /> Create
            </button>
          </form>

          <div className="space-y-2.5">
            {couponList.map((c) => (
              <div
                key={c.code}
                className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-extrabold text-brand-800">{c.code}</span>
                  <p className="text-xs text-slate-600">{c.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCouponList((prev) =>
                      prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x))
                    )
                  }
                  className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                    c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Banners & Push Notifications */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Image className="w-4 h-4 text-brand-700" /> Homepage Hero Banners
            </h2>
            {banners.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold text-brand-700">{b.badge}</span>
                  <p className="text-xs font-bold text-slate-900 truncate">{b.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBanner(b.id)}
                  className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${
                    b.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {b.active ? 'Live' : 'Off'}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!notifTitle.trim()) return;
              setSentNotifs((prev) => [
                { id: String(Date.now()), target: notifTarget, title: notifTitle, time: 'Just now' },
                ...prev,
              ]);
              onAddToast(`Push notification sent to ${notifTarget}`);
              setNotifTitle('');
              setNotifBody('');
            }}
            className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3"
          >
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-brand-700" /> Send Push Notification
            </h2>
            <select
              value={notifTarget}
              onChange={(e) => setNotifTarget(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50"
            >
              <option>All Customers</option>
              <option>All Vendors</option>
              <option>All Riders</option>
            </select>
            <input
              required
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="Notification title..."
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
            />
            <textarea
              rows={2}
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="Message body..."
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              <Send className="w-3.5 h-3.5" /> Broadcast Notification
            </button>

            <div className="pt-2 space-y-1.5">
              {sentNotifs.slice(0, 2).map((n) => (
                <p key={n.id} className="text-[11px] text-slate-500">
                  ✓ <strong>{n.target}:</strong> {n.title} ({n.time})
                </p>
              ))}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
