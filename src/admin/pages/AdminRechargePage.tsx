import React, { useState } from 'react';
import { Plus, Smartphone, TrendingUp } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminRechargeTx, RechargeOperator } from '../types';
import { DataTable, StatusBadge, SubTabBar, StatCard, ModalDialog, ColumnDef } from '../components/AdminUI';

export const AdminRechargePage: React.FC = () => {
  const { rechargeTxs: rawRechargeTxs, operators, setOperators, settings, setSettings, notify } = useAdmin();
  const rechargeTxs = rawRechargeTxs.filter(
    (t) => !['TXN982341', 'TXN982330', 'TXN982315', 'TXN982290'].includes(t.id)
  );
  const [tab, setTab] = useState<'transactions' | 'operators' | 'commissions'>('transactions');
  const [statusFilter, setStatusFilter] = useState('All');
  const [opModal, setOpModal] = useState(false);
  const [opForm, setOpForm] = useState<Omit<RechargeOperator, 'id'>>({
    name: '',
    service: 'Mobile Prepaid',
    commissionPercent: 2.5,
    enabled: true,
  });

  const filteredTxs = rechargeTxs.filter((t) => statusFilter === 'All' || t.status === statusFilter);
  const totalVolume = rechargeTxs.reduce((s, t) => s + t.amount, 0);
  const totalComm = rechargeTxs.reduce((s, t) => s + t.commissionEarned, 0);

  const txCols: ColumnDef<AdminRechargeTx>[] = [
    { key: 'id', header: 'Tx ID', render: (t) => <span className="font-extrabold text-brand-800">{t.id}</span> },
    { key: 'cust', header: 'Customer & Service', render: (t) => <div><p className="font-bold">{t.customerName}</p><p className="text-[11px] text-slate-500">{t.service}</p></div> },
    { key: 'num', header: 'Number / Consumer ID', render: (t) => <span className="font-semibold text-xs">{t.consumerNumber}</span> },
    { key: 'op', header: 'Operator', render: (t) => <span className="text-xs font-bold">{t.operatorName}</span> },
    { key: 'amt', header: 'Amount', render: (t) => <span className="font-extrabold tabular-nums">₹{t.amount}</span> },
    { key: 'comm', header: 'Earned', render: (t) => <span className="text-xs font-bold text-emerald-700 tabular-nums">₹{t.commissionEarned.toFixed(2)}</span> },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Recharge &amp; Bill Management</h1>
          <p className="text-sm text-slate-500">
            Manage telecom &amp; utility operators, monitor recharge transactions, and configure commission margins
          </p>
        </div>
        {tab === 'operators' && (
          <button
            type="button"
            onClick={() => setOpModal(true)}
            className="inline-flex items-center gap-1.5 bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow"
          >
            <Plus className="w-4 h-4" /> Add Operator
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Recharge Volume" value={`₹${totalVolume.toLocaleString('en-IN')}`} icon={Smartphone} accent="purple" />
        <StatCard title="Recharge Commission Earned" value={`₹${totalComm.toFixed(2)}`} icon={TrendingUp} accent="emerald" />
        <StatCard title="Active Operators" value={operators.filter((o) => o.enabled).length} subtitle={`${operators.length} configured`} icon={Smartphone} accent="gold" />
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'transactions', label: 'Recharge Transactions', count: rechargeTxs.length },
          { id: 'operators', label: 'Operators', count: operators.length },
          { id: 'commissions', label: 'Commission & Margin' },
        ]}
      />

      {tab === 'transactions' && (
        <DataTable
          data={filteredTxs}
          columns={txCols}
          searchPlaceholder="Search Tx ID, customer, mobile number, or operator..."
          searchFilter={(t, q) =>
            t.id.toLowerCase().includes(q) ||
            t.customerName.toLowerCase().includes(q) ||
            t.consumerNumber.includes(q) ||
            t.operatorName.toLowerCase().includes(q)
          }
          toolbarExtra={
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50"
            >
              <option value="All">All Status</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          }
        />
      )}

      {tab === 'operators' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {operators.map((op) => (
            <div key={op.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full">
                  {op.service}
                </span>
                <StatusBadge status={op.enabled ? 'Enabled' : 'Disabled'} />
              </div>
              <h3 className="font-extrabold text-slate-900">{op.name}</h3>
              <p className="text-xs text-slate-500">Operator Margin: <strong>{op.commissionPercent}%</strong></p>
              <button
                type="button"
                onClick={() => {
                  setOperators((prev) => prev.map((x) => (x.id === op.id ? { ...x, enabled: !x.enabled } : x)));
                  notify(`${op.name} ${op.enabled ? 'disabled' : 'enabled'}`);
                }}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-brand-50 text-xs font-bold text-slate-800"
              >
                {op.enabled ? 'Disable Operator' : 'Enable Operator'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'commissions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Platform Recharge Margin</h2>
            <input
              type="number"
              step="0.1"
              value={settings.rechargeMarginPercent}
              onChange={(e) => setSettings({ ...settings, rechargeMarginPercent: Number(e.target.value) })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold"
            />
            <button
              type="button"
              onClick={() => notify('Recharge commission settings saved!')}
              className="w-full bg-brand-700 text-white font-bold text-xs py-3 rounded-xl"
            >
              Save Platform Margin
            </button>
          </div>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Operator-Wise Commission (%)</h2>
            {operators.map((op) => (
              <div key={op.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{op.name}</span>
                <input
                  type="number"
                  step="0.1"
                  value={op.commissionPercent}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setOperators((prev) =>
                      prev.map((x) => (x.id === op.id ? { ...x, commissionPercent: val } : x))
                    );
                  }}
                  className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-center bg-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <ModalDialog open={opModal} onClose={() => setOpModal(false)} title="Add Telecom / Utility Operator">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setOperators((prev) => [...prev, { ...opForm, id: `OP-${Date.now()}` }]);
            notify(`Added operator "${opForm.name}"`);
            setOpModal(false);
          }}
          className="space-y-3 text-sm"
        >
          <input required placeholder="Operator Name" value={opForm.name} onChange={(e) => setOpForm({ ...opForm, name: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2" />
          <select value={opForm.service} onChange={(e) => setOpForm({ ...opForm, service: e.target.value as RechargeOperator['service'] })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50">
            <option value="Mobile Prepaid">Mobile Prepaid</option>
            <option value="Mobile Postpaid">Mobile Postpaid</option>
            <option value="DTH">DTH</option>
            <option value="Electricity">Electricity</option>
            <option value="Utility">Other Utility</option>
          </select>
          <input type="number" step="0.1" placeholder="Commission %" value={opForm.commissionPercent} onChange={(e) => setOpForm({ ...opForm, commissionPercent: Number(e.target.value) })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2" />
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">Add Operator</button>
        </form>
      </ModalDialog>
    </div>
  );
};
