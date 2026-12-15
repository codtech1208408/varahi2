import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  Users,
  Store,
  Bike,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { StatCard, StatusBadge, MiniBarChart } from '../components/AdminUI';

type DateRangeKey = 'Today' | 'Yesterday' | 'This Week' | 'This Month' | 'Custom';

const RANGE_MULTIPLIER: Record<DateRangeKey, number> = {
  Today: 1,
  Yesterday: 0.9,
  'This Week': 5.8,
  'This Month': 24,
  Custom: 12,
};

export const AdminDashboardPage: React.FC = () => {
  const { customers, vendors, riders, orders, transactions } = useAdmin();
  const [dateRange, setDateRange] = useState<DateRangeKey>('This Month');
  const [customStart, setCustomStart] = useState('2026-11-01');
  const [customEnd, setCustomEnd] = useState('2026-12-03');
  const [chartPeriod, setChartPeriod] = useState<'Weekly' | 'Monthly'>('Monthly');

  const totalSales = orders.reduce(
    (sum, o) => sum + (Number((o as { total?: number; totalAmount?: number }).total ?? (o as { totalAmount?: number }).totalAmount) || 0),
    0
  );
  const totalRevenue = Math.round(totalSales * 0.11);
  const totalOrdersCount = orders.length;
  const pendingOrders = orders.filter((o) =>
    ['New', 'Pending', 'Accepted', 'Processing', 'Ready for Pickup', 'Assigned', 'Picked Up', 'On the Way'].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;

  const formatShort = (v: number) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v.toLocaleString('en-IN')}`);
  const salesSeries =
    chartPeriod === 'Monthly'
      ? [
          { label: 'Jul', value: 0, display: '₹0' },
          { label: 'Aug', value: 0, display: '₹0' },
          { label: 'Sep', value: 0, display: '₹0' },
          { label: 'Oct', value: 0, display: '₹0' },
          { label: 'Nov', value: 0, display: '₹0' },
          { label: 'Dec', value: totalSales, display: formatShort(totalSales) },
        ]
      : [
          { label: 'Mon', value: 0, display: '₹0' },
          { label: 'Tue', value: 0, display: '₹0' },
          { label: 'Wed', value: 0, display: '₹0' },
          { label: 'Thu', value: 0, display: '₹0' },
          { label: 'Fri', value: 0, display: '₹0' },
          { label: 'Sat', value: 0, display: '₹0' },
          { label: 'Sun', value: totalSales, display: formatShort(totalSales) },
        ];

  const categorySales = [
    { name: 'Electronics', pct: totalSales > 0 ? 100 : 0, amount: formatShort(totalSales), color: 'bg-brand-700' },
    { name: 'Grocery', pct: 0, amount: '₹0', color: 'bg-emerald-600' },
    { name: 'Food & Restaurants', pct: 0, amount: '₹0', color: 'bg-gold-500' },
    { name: 'Automobiles', pct: 0, amount: '₹0', color: 'bg-sky-600' },
  ];

  const pendingApprovals = [
    ...vendors
      .filter((v) => v.approvalStatus === 'Pending')
      .map((v) => ({ id: v.id, title: v.businessName, type: 'Vendor Application', link: '/admin/partners' })),
    ...riders
      .filter((r) => r.kycStatus === 'Pending')
      .map((r) => ({ id: r.id, title: r.name, type: 'Rider KYC Review', link: '/admin/partners' })),
  ];

  return (
    <div className="space-y-6">
      {/* Header + Date Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time overview of marketplace sales, vendors, riders, and fulfillment operations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-700 hidden sm:block" />
          {(['Today', 'Yesterday', 'This Week', 'This Month', 'Custom'] as DateRangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setDateRange(key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                dateRange === key
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'
              }`}
            >
              {key}
            </button>
          ))}
          {dateRange === 'Custom' && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="text-xs font-semibold outline-none"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="text-xs font-semibold outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* 9 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Sales"
          value={`₹${totalSales.toLocaleString('en-IN')}`}
          subtitle={`${dateRange} GMV`}
          trend="+14.2%"
          icon={IndianRupee}
          accent="purple"
        />
        <StatCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          subtitle="Platform commissions & fees"
          trend="+11.8%"
          icon={TrendingUp}
          accent="gold"
        />
        <StatCard
          title="Total Orders"
          value={totalOrdersCount}
          subtitle={`${dateRange} volume`}
          trend="+9.4%"
          icon={ShoppingBag}
          accent="purple"
        />
        <StatCard
          title="Total Customers"
          value={customers.length + 14814}
          subtitle={`${customers.filter((c) => c.status === 'Active').length} active profiles shown`}
          trend="+6.1%"
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="Total Vendors"
          value={vendors.length}
          subtitle={`${vendors.filter((v) => v.approvalStatus === 'Pending').length} pending approval`}
          icon={Store}
          accent="gold"
        />
        <StatCard
          title="Total Riders"
          value={riders.length}
          subtitle={`${riders.filter((r) => r.onlineStatus === 'Online').length} online now`}
          icon={Bike}
          accent="emerald"
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          subtitle="Awaiting fulfillment"
          icon={Clock}
          accent="gold"
        />
        <StatCard
          title="Completed Orders"
          value={completedOrders}
          subtitle="Delivered successfully"
          trend="96.8%"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Cancelled Orders"
          value={cancelledOrders}
          subtitle="Refunded / cancelled"
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-end gap-2">
            {(['Weekly', 'Monthly'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setChartPeriod(p)}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  chartPeriod === p ? 'bg-brand-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {p} Report
              </button>
            ))}
          </div>
          <MiniBarChart
            title={`${chartPeriod} Sales & Revenue Overview`}
            subtitle="Gross marketplace volume across all categories"
            items={salesSeries}
          />
        </div>

        {/* Category-wise Sales + Customer Growth */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Category-wise Sales Share</h3>
            <p className="text-xs text-slate-500">Top revenue-generating marketplace verticals</p>
          </div>

          <div className="space-y-3.5">
            {categorySales.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800">{cat.name}</span>
                  <span className="text-slate-600 tabular-nums">
                    {cat.amount} ({cat.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div style={{ width: `${cat.pct}%` }} className={`h-full rounded-full ${cat.color}`} />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-xl bg-brand-50">
              <p className="text-[11px] font-semibold text-brand-700">Customer Growth</p>
              <p className="text-lg font-extrabold text-brand-900">+1,240 / mo</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50">
              <p className="text-[11px] font-semibold text-emerald-700">Order Fulfillment Rate</p>
              <p className="text-lg font-extrabold text-emerald-800">97.4%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Performance & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Vendor Performance */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Vendor Performance</h3>
            <Link to="/admin/partners" className="text-xs font-bold text-brand-700 inline-flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {vendors
              .filter((v) => v.approvalStatus === 'Approved')
              .map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 truncate">{v.businessName}</p>
                    <p className="text-[11px] text-slate-500">
                      {v.totalOrders} orders • {v.commissionRate}% commission
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-extrabold text-brand-800 tabular-nums">
                      ₹{v.totalSales.toLocaleString('en-IN')}
                    </p>
                    <StatusBadge status={v.status} />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Recent Orders & Transactions */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Recent Orders &amp; Payments</h3>
            <Link to="/admin/orders" className="text-xs font-bold text-brand-700 inline-flex items-center gap-1">
              All Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {orders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900">
                    #{o.id} • {o.customerName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{o.vendorName}</p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <p className="text-xs font-extrabold text-slate-900 tabular-nums">
                    ₹{o.amount.toLocaleString('en-IN')}
                  </p>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
            {transactions.slice(0, 1).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-brand-50/50">
                <div>
                  <p className="text-xs font-bold text-brand-900">Latest Tx: {tx.id}</p>
                  <p className="text-[11px] text-slate-500">{tx.method} • {tx.customerName}</p>
                </div>
                <StatusBadge status={tx.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Pending Approvals & Registrations */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">Pending Approvals</h3>
          {pendingApprovals.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">All partner applications reviewed!</p>
          ) : (
            <div className="space-y-2.5">
              {pendingApprovals.map((item) => (
                <Link
                  key={item.id}
                  to={item.link}
                  className="block p-3 rounded-xl bg-amber-50/70 border border-amber-100 hover:border-amber-300 transition-colors"
                >
                  <p className="text-xs font-extrabold text-slate-900">{item.title}</p>
                  <p className="text-[11px] font-semibold text-amber-800 mt-0.5">{item.type}</p>
                </Link>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase text-slate-400">
              New Customers Today
            </p>
            {customers.slice(0, 2).map((c) => (
              <div key={c.id} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{c.name}</span>
                <span className="text-slate-400">{c.city.split(',')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
