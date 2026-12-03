import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { MiniBarChart, exportToCsv } from '../components/AdminUI';

const REPORT_TYPES = [
  'Sales Report',
  'Revenue Report',
  'Order Report',
  'Customer Report',
  'Vendor Report',
  'Rider Report',
  'Commission Report',
  'Payment Report',
  'Refund Report',
  'Recharge Report',
  'Payout Report',
] as const;

type ReportType = (typeof REPORT_TYPES)[number];

export const AdminReportsPage: React.FC = () => {
  const {
    orders,
    customers,
    vendors,
    riders,
    transactions,
    refunds,
    rechargeTxs,
    payouts,
    notify,
  } = useAdmin();

  const [reportType, setReportType] = useState<ReportType>('Sales Report');
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-12-03');
  const [vendorFilter, setVendorFilter] = useState('All');

  const rows = useMemo<Record<string, string | number>[]>(() => {
    switch (reportType) {
      case 'Customer Report':
        return customers.map((c) => ({
          ID: c.id,
          Name: c.name,
          City: c.city,
          Orders: c.totalOrders,
          Spent: c.totalSpent,
          Status: c.status,
        }));
      case 'Vendor Report':
      case 'Commission Report':
        return vendors.map((v) => ({
          ID: v.id,
          Vendor: v.businessName,
          Category: v.category,
          Sales: v.totalSales,
          CommissionPct: `${v.commissionRate}%`,
          NetEarnings: v.netEarnings,
        }));
      case 'Rider Report':
        return riders.map((r) => ({
          ID: r.id,
          Rider: r.name,
          City: r.city,
          Completed: r.completedDeliveries,
          Earnings: r.earnings,
          Incentives: r.incentives,
        }));
      case 'Payment Report':
        return transactions.map((t) => ({
          TxID: t.id,
          OrderID: t.orderId,
          Customer: t.customerName,
          Method: t.method,
          Amount: t.amount,
          Status: t.status,
        }));
      case 'Refund Report':
        return refunds.map((r) => ({
          RefundID: r.id,
          OrderID: r.orderId,
          Customer: r.customerName,
          Amount: r.amount,
          Reason: r.reason,
          Status: r.status,
        }));
      case 'Recharge Report':
        return rechargeTxs.map((r) => ({
          TxID: r.id,
          Customer: r.customerName,
          Service: r.service,
          Operator: r.operatorName,
          Amount: r.amount,
          Status: r.status,
        }));
      case 'Payout Report':
        return payouts.map((p) => ({
          PayoutID: p.id,
          Type: p.partnerType,
          Partner: p.partnerName,
          NetPayable: p.netPayable,
          Reference: p.reference,
          Status: p.status,
        }));
      default:
        return orders
          .filter((o) => vendorFilter === 'All' || o.vendorName === vendorFilter)
          .map((o) => ({
            OrderID: o.id,
            Customer: o.customerName,
            Vendor: o.vendorName,
            Amount: o.amount,
            Payment: o.paymentMethod,
            Status: o.status,
          }));
    }
  }, [reportType, customers, vendors, riders, transactions, refunds, rechargeTxs, payouts, orders, vendorFilter]);

  const handleExport = () => {
    exportToCsv(`varahi-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`, rows);
    notify(`Exported ${reportType} (${rows.length} rows) as CSV`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Reports &amp; Analytics</h1>
          <p className="text-sm text-slate-500">
            Generate downloadable CSV reports across sales, orders, partners, commissions, refunds &amp; recharges
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Report Type Pills */}
      <div className="flex flex-wrap gap-2">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt}
            type="button"
            onClick={() => setReportType(rt)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              reportType === rt
                ? 'bg-brand-700 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'
            }`}
          >
            {rt}
          </button>
        ))}
      </div>

      {/* Filters + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900">Report Filters</h2>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">From Date</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">To Date</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Filter by Vendor</label>
            <select value={vendorFilter} onChange={(e) => setVendorFilter(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50">
              <option value="All">All Vendors</option>
              {vendors.map((v) => <option key={v.id} value={v.businessName}>{v.businessName}</option>)}
            </select>
          </div>
        </div>

        <div className="lg:col-span-8">
          <MiniBarChart
            title={`${reportType} — Trend Summary`}
            subtitle={`Period: ${dateFrom} to ${dateTo}`}
            items={[
              { label: 'Electronics', value: 1485, display: '₹14.8L' },
              { label: 'Grocery', value: 892, display: '₹8.9L' },
              { label: 'Food', value: 742, display: '₹7.4L' },
              { label: 'Auto', value: 678, display: '₹6.8L' },
              { label: 'Recharge', value: 315, display: '₹3.1L' },
            ]}
          />
        </div>
      </div>

      {/* Report Data Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-x-auto">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No rows available for selected filter.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {Object.keys(rows[0]).map((col) => (
                  <th key={col} className="px-4 py-3 text-[11px] font-extrabold uppercase text-slate-500">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-brand-50/20">
                  {Object.values(r).map((val, j) => (
                    <td key={j} className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                      {typeof val === 'number' ? val.toLocaleString('en-IN') : val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
