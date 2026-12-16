import React, { useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminTransaction, AdminPayout, AdminRefund } from '../types';
import { DataTable, StatusBadge, SubTabBar, ColumnDef } from '../components/AdminUI';

export const AdminFinancePage: React.FC = () => {
  const {
    transactions,
    payouts,
    setPayouts,
    refunds,
    setRefunds,
    vendors,
    setVendors,
    settings,
    setSettings,
    askConfirm,
    notify,
  } = useAdmin();

  const [tab, setTab] = useState<'transactions' | 'vendor-payouts' | 'rider-payouts' | 'refunds' | 'commissions'>('transactions');
  const [riderRate, setRiderRate] = useState<{ baseKm: string; baseAmount: string; extraPerKm: string }>({
    baseKm: '',
    baseAmount: '',
    extraPerKm: '',
  });
  const [withdrawLimits, setWithdrawLimits] = useState<{ vendorLimit: string; riderLimit: string }>({
    vendorLimit: '',
    riderLimit: '',
  });
  const [withdrawRequests, setWithdrawRequests] = useState<Array<{ id: string; role: 'vendor' | 'rider'; name: string; amount: number; status: 'Pending' | 'Approved' | 'Rejected'; createdAt: string }>>([]);

  React.useEffect(() => {
    fetch('/api/v1/store/varahi_withdraw_limits')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && res.value && typeof res.value === 'object') {
          setWithdrawLimits({
            vendorLimit: res.value.vendorLimit ? String(res.value.vendorLimit) : '',
            riderLimit: res.value.riderLimit ? String(res.value.riderLimit) : '',
          });
        }
      })
      .catch(() => {});

    fetch('/api/v1/store/varahi_withdraw_requests')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) setWithdrawRequests(res.value);
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    fetch('/api/v1/store/varahi_rider_rate_config')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && res.value && typeof res.value === 'object') {
          setRiderRate({
            baseKm: res.value.baseKm !== undefined && res.value.baseKm !== '' ? String(res.value.baseKm) : '',
            baseAmount: res.value.baseAmount !== undefined && res.value.baseAmount !== '' ? String(res.value.baseAmount) : '',
            extraPerKm: res.value.extraPerKm !== undefined && res.value.extraPerKm !== '' ? String(res.value.extraPerKm) : '',
          });
        }
      })
      .catch(() => {});
  }, []);
  const [txMethodFilter, setTxMethodFilter] = useState('All');

  const filteredTxs = transactions.filter((t) => txMethodFilter === 'All' || t.method === txMethodFilter);
  const vendorPayouts = payouts.filter((p) => p.partnerType === 'Vendor');
  const riderPayouts = payouts.filter((p) => p.partnerType === 'Rider');

  const updatePayoutStatus = (po: AdminPayout, next: AdminPayout['status']) => {
    askConfirm({
      title: `${next} Payout ${po.id}?`,
      message: `Confirm marking ${po.partnerName}'s payout of ₹${po.netPayable.toLocaleString('en-IN')} as ${next}?`,
      tone: next === 'Rejected' ? 'danger' : 'primary',
      onConfirm: () => {
        setPayouts((prev) => prev.map((x) => (x.id === po.id ? { ...x, status: next } : x)));
        notify(`Payout ${po.id} marked as ${next}`);
      },
    });
  };

  const updateRefundStatus = (ref: AdminRefund, next: AdminRefund['status']) => {
    askConfirm({
      title: `${next} Refund ${ref.id}?`,
      message: `Confirm ${next.toLowerCase()} refund of ₹${ref.amount.toLocaleString('en-IN')} to ${ref.customerName}?`,
      tone: next === 'Rejected' ? 'danger' : 'primary',
      onConfirm: () => {
        setRefunds((prev) => prev.map((x) => (x.id === ref.id ? { ...x, status: next } : x)));
        notify(`Refund ${ref.id} marked as ${next}`);
      },
    });
  };

  const txColumns: ColumnDef<AdminTransaction>[] = [
    { key: 'id', header: 'Tx ID', render: (t) => <span className="font-extrabold text-brand-800">{t.id}</span> },
    { key: 'order', header: 'Order & Customer', render: (t) => <div><p className="font-bold">#{t.orderId}</p><p className="text-[11px] text-slate-500">{t.customerName}</p></div> },
    { key: 'method', header: 'Method', render: (t) => <span className="font-semibold text-xs">{t.method}</span> },
    { key: 'amount', header: 'Amount', sortValue: (t) => t.amount, render: (t) => <span className="font-extrabold tabular-nums">₹{t.amount.toLocaleString('en-IN')}</span> },
    { key: 'date', header: 'Date', render: (t) => <span className="text-xs text-slate-500">{t.date}</span> },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
  ];

  const payoutColumns: ColumnDef<AdminPayout>[] = [
    { key: 'id', header: 'Payout ID', render: (p) => <span className="font-extrabold text-brand-800">{p.id}</span> },
    { key: 'partner', header: 'Partner', render: (p) => <div><p className="font-bold">{p.partnerName}</p><p className="text-[11px] text-slate-500">{p.partnerId} • {p.reference}</p></div> },
    { key: 'gross', header: 'Gross / Commission', render: (p) => <div className="text-xs tabular-nums"><p>₹{p.grossAmount.toLocaleString('en-IN')}</p><p className="text-slate-400">-₹{p.commissionDeducted.toLocaleString('en-IN')} comm.</p></div> },
    { key: 'net', header: 'Net Payable', sortValue: (p) => p.netPayable, render: (p) => <span className="font-extrabold text-emerald-700 tabular-nums">₹{p.netPayable.toLocaleString('en-IN')}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) =>
        p.status === 'Pending' ? (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => updatePayoutStatus(p, 'Completed')} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700" title="Approve & Pay"><Check className="w-4 h-4" /></button>
            <button type="button" onClick={() => updatePayoutStatus(p, 'Rejected')} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" title="Reject"><X className="w-4 h-4" /></button>
          <button type="button" onClick={() => setPayouts((prev) => prev.filter((x) => x.id !== p.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Settled</span>
        ),
    },
  ];

  const refundColumns: ColumnDef<AdminRefund>[] = [
    { key: 'id', header: 'Refund ID', render: (r) => <span className="font-extrabold text-brand-800">{r.id}</span> },
    { key: 'customer', header: 'Customer & Order', render: (r) => <div><p className="font-bold">{r.customerName}</p><p className="text-[11px] text-slate-500">Order #{r.orderId}</p></div> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs text-slate-600">{r.reason}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <span className="font-extrabold tabular-nums">₹{r.amount.toLocaleString('en-IN')}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.status === 'Pending' ? (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => updateRefundStatus(r, 'Approved')} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700"><Check className="w-4 h-4" /></button>
            <button type="button" onClick={() => updateRefundStatus(r, 'Rejected')} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Closed</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Finance, Payouts &amp; Commissions</h1>
        <p className="text-sm text-slate-500">
          Reconcile payment transactions, vendor/rider settlements, refunds, and platform commission rules
        </p>
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'transactions', label: 'Transactions', count: transactions.length },
          { id: 'vendor-payouts', label: 'Vendor Payouts', count: vendorPayouts.length },
          { id: 'rider-payouts', label: 'Rider Payouts', count: riderPayouts.length },
          { id: 'refunds', label: 'Refunds', count: refunds.length },
          { id: 'commissions', label: 'Commissions & Charges' },
        ]}
      />

      {tab === 'transactions' && (
        <DataTable
          data={filteredTxs}
          columns={txColumns}
          searchPlaceholder="Search Tx ID, Order ID, or customer..."
          searchFilter={(t, q) =>
            t.id.toLowerCase().includes(q) ||
            t.orderId.toLowerCase().includes(q) ||
            t.customerName.toLowerCase().includes(q)
          }
          toolbarExtra={
            <select
              value={txMethodFilter}
              onChange={(e) => setTxMethodFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="NetBanking">NetBanking</option>
              <option value="COD">COD</option>
            </select>
          }
        />
      )}

      {tab === 'vendor-payouts' && (
        <DataTable
          data={vendorPayouts}
          columns={payoutColumns}
          searchPlaceholder="Search vendor payout ID or name..."
          searchFilter={(p, q) => p.partnerName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)}
        />
      )}

      {tab === 'rider-payouts' && (
        <DataTable
          data={riderPayouts}
          columns={payoutColumns}
          searchPlaceholder="Search rider payout ID or name..."
          searchFilter={(p, q) => p.partnerName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)}
        />
      )}

      {tab === 'refunds' && (
        <DataTable
          data={refunds}
          columns={refundColumns}
          searchPlaceholder="Search refund ID or customer..."
          searchFilter={(r, q) => r.customerName.toLowerCase().includes(q) || r.orderId.toLowerCase().includes(q)}
        />
      )}

      {tab === 'commissions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              notify('Platform commission & delivery charges saved!');
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-900">Global Commission &amp; Delivery Settings</h2>
            <div className="p-3.5 rounded-2xl bg-brand-50/70 border border-brand-100 space-y-3">
              <p className="text-xs font-extrabold text-brand-900 uppercase tracking-wider">Rider Distance Payout Rules</p>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Base KM</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="e.g. 10"
                    value={riderRate.baseKm}
                    onChange={(e) => setRiderRate({ ...riderRate, baseKm: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Base Amount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 300"
                    value={riderRate.baseAmount}
                    onChange={(e) => setRiderRate({ ...riderRate, baseAmount: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Extra / KM (₹)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 20"
                    value={riderRate.extraPerKm}
                    onChange={(e) => setRiderRate({ ...riderRate, extraPerKm: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch('/api/v1/store/varahi_rider_rate_config', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: riderRate }),
                  });
                  notify('Rider per-KM payout rules saved!');
                }}
                className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Save Rider KM Rules
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Withdrawal Limits</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Vendor Max Limit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 10000"
                    value={withdrawLimits.vendorLimit}
                    onChange={(e) => setWithdrawLimits({ ...withdrawLimits, vendorLimit: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Rider Max Limit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 5000"
                    value={withdrawLimits.riderLimit}
                    onChange={(e) => setWithdrawLimits({ ...withdrawLimits, riderLimit: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch('/api/v1/store/varahi_withdraw_limits', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: withdrawLimits }),
                  });
                  notify('Withdrawal limits saved!');
                }}
                className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Save Withdrawal Limits
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Default Platform Commission (%)</label>
              <input
                type="number"
                value={settings.defaultCommissionPercent}
                onChange={(e) => setSettings({ ...settings, defaultCommissionPercent: Number(e.target.value) })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Base Delivery Charge (₹)</label>
              <input
                type="number"
                value={settings.baseDeliveryCharge}
                onChange={(e) => setSettings({ ...settings, baseDeliveryCharge: Number(e.target.value) })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Free Delivery Threshold (₹)</label>
              <input
                type="number"
                value={settings.freeDeliveryAbove}
                onChange={(e) => setSettings({ ...settings, freeDeliveryAbove: Number(e.target.value) })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold"
              />
            </div>
            <button type="submit" className="w-full bg-brand-700 text-white font-bold text-xs py-3 rounded-xl">
              Save Commission Rules
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Vendor-Wise Commission Rates</h2>
            <div className="space-y-2.5">
              {vendors.filter((v) => v.approvalStatus === 'Approved').map((v) => (
                <div key={v.id} className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{v.businessName}</p>
                    <p className="text-[11px] text-slate-500 capitalize">{v.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={v.commissionRate}
                      onChange={(e) => {
                        const rate = Number(e.target.value);
                        setVendors((prev) =>
                          prev.map((x) => (x.id === v.id ? { ...x, commissionRate: rate } : x))
                        );
                      }}
                      className="w-16 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-center bg-white"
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
