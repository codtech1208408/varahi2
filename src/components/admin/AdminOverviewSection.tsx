import React, { useState } from 'react';
import {
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  Users,
  Store,
  Bike,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { AdminPermission } from '../../data/adminData';

interface AdminOverviewSectionProps {
  pendingApprovalsCount: number;
  pendingProductCount: number;
  pendingPayoutCount: number;
  openTicketsCount: number;
  totalOrdersCount: number;
  onNavigateTab: (tab: AdminPermission) => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  pendingApprovalsCount,
  pendingProductCount,
  pendingPayoutCount,
  openTicketsCount,
  totalOrdersCount,
  onNavigateTab,
}) => {
  const [timeframe, setTimeframe] = useState<'Today' | '7 Days' | '30 Days'>('30 Days');

  const kpis = {
    Today: {
      sales: '₹1,42,890',
      revenue: '₹17,420',
      orders: String(112 + totalOrdersCount),
      customers: '12,480',
      vendors: '148',
      riders: '94',
    },
    '7 Days': {
      sales: '₹8,64,320',
      revenue: '₹1,02,150',
      orders: String(740 + totalOrdersCount),
      customers: '12,480',
      vendors: '148',
      riders: '94',
    },
    '30 Days': {
      sales: '₹34,82,650',
      revenue: '₹4,18,920',
      orders: String(2840 + totalOrdersCount),
      customers: '12,480',
      vendors: '148',
      riders: '94',
    },
  }[timeframe];

  const categorySplit = [
    { name: 'Electronics', share: 38, amount: '₹13.2L', color: 'bg-brand-700' },
    { name: 'Food & Restaurants', share: 27, amount: '₹9.4L', color: 'bg-amber-500' },
    { name: 'Grocery', share: 19, amount: '₹6.6L', color: 'bg-emerald-600' },
    { name: 'Automobiles', share: 10, amount: '₹3.5L', color: 'bg-sky-600' },
    { name: 'Mobile Recharge', share: 6, amount: '₹2.1L', color: 'bg-rose-500' },
  ];

  const weeklyBars = [
    { day: 'Mon', val: 62, amt: '₹4.1L' },
    { day: 'Tue', val: 74, amt: '₹4.9L' },
    { day: 'Wed', val: 58, amt: '₹3.8L' },
    { day: 'Thu', val: 82, amt: '₹5.4L' },
    { day: 'Fri', val: 91, amt: '₹6.1L' },
    { day: 'Sat', val: 100, amt: '₹6.8L' },
    { day: 'Sun', val: 86, amt: '₹5.7L' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Executive Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time overview of marketplace sales, platform revenue, orders, users, vendors &amp; riders
          </p>
        </div>
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm self-start">
          {(['Today', '7 Days', '30 Days'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                timeframe === tf ? 'bg-brand-700 text-white' : 'text-slate-600 hover:text-brand-800'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Gross Sales', value: kpis.sales, delta: '+14.2%', icon: IndianRupee, bg: 'bg-brand-50 text-brand-700' },
          { label: 'Platform Revenue', value: kpis.revenue, delta: '+11.8%', icon: TrendingUp, bg: 'bg-amber-50 text-amber-700' },
          { label: 'Total Orders', value: kpis.orders, delta: '+9.4%', icon: ShoppingBag, bg: 'bg-emerald-50 text-emerald-700' },
          { label: 'Customers', value: kpis.customers, delta: '+420 wk', icon: Users, bg: 'bg-sky-50 text-sky-700' },
          { label: 'Active Vendors', value: kpis.vendors, delta: '96% SLA', icon: Store, bg: 'bg-purple-50 text-purple-700' },
          { label: 'Active Riders', value: kpis.riders, delta: '68 Online', icon: Bike, bg: 'bg-rose-50 text-rose-700' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {card.delta}
              </span>
            </div>
            <div>
              <p className="text-xl font-extrabold text-slate-900 tabular-nums">{card.value}</p>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Pending Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Sales Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900">Weekly GMV &amp; Order Trend</h2>
              <p className="text-xs text-slate-500">Combined retail, food delivery &amp; recharge volume</p>
            </div>
            <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full">
              Peak: Saturday (₹6.8L)
            </span>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-4 border-b border-slate-100 pb-2">
            {weeklyBars.map((bar) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {bar.amt}
                </span>
                <div className="w-full max-w-[44px] h-36 bg-brand-50 rounded-t-xl flex items-end overflow-hidden">
                  <div
                    style={{ height: `${bar.val}%` }}
                    className="w-full bg-gradient-to-t from-brand-800 to-brand-500 rounded-t-xl transition-all duration-500"
                  />
                </div>
                <span className="text-xs font-bold text-slate-600">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Split by Category */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <h2 className="font-extrabold text-slate-900">Revenue by Category</h2>
          <div className="space-y-3.5">
            {categorySplit.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">{cat.name}</span>
                  <span className="text-slate-900 tabular-nums">
                    {cat.amount} ({cat.share}%)
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div style={{ width: `${cat.share}%` }} className={`h-full rounded-full ${cat.color}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Required Queue */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-500" />
          Pending Admin Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Vendor & Rider Approvals',
              count: pendingApprovalsCount,
              tab: 'approvals' as AdminPermission,
              hint: 'Review KYC & documents',
            },
            {
              title: 'Product Moderation',
              count: pendingProductCount,
              tab: 'catalog' as AdminPermission,
              hint: 'Approve new vendor SKUs',
            },
            {
              title: 'Payout Settlements',
              count: pendingPayoutCount,
              tab: 'finance' as AdminPermission,
              hint: 'Process vendor & rider payouts',
            },
            {
              title: 'Open Support Tickets',
              count: openTicketsCount,
              tab: 'support' as AdminPermission,
              hint: 'Respond to customer issues',
            },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="text-left p-4 rounded-2xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 transition-all flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-bold text-slate-500">{item.title}</p>
                <p className="text-2xl font-extrabold text-brand-800 mt-0.5">{item.count}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{item.hint}</p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-brand-700 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
