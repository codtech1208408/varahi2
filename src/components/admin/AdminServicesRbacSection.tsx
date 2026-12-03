import React, { useState } from 'react';
import {
  Smartphone,
  LifeBuoy,
  FileText,
  Shield,
  CheckCircle2,
  Star,
  Plus,
} from 'lucide-react';
import {
  OperatorConfig,
  SupportTicket,
  CmsPageItem,
  AdminRoleMember,
  AdminPermission,
} from '../../data/adminData';
import { RechargeTransaction } from '../../types';

interface AdminRechargeSectionProps {
  operators: OperatorConfig[];
  onToggleOperator: (id: string) => void;
  onUpdateOpCommission: (id: string, pct: number) => void;
  rechargeTransactions: RechargeTransaction[];
}

export const AdminRechargeSection: React.FC<AdminRechargeSectionProps> = ({
  operators,
  onToggleOperator,
  onUpdateOpCommission,
  rechargeTransactions,
}) => {
  const mobileTx = rechargeTransactions.filter(
    (t) => t.type === 'Mobile Prepaid' || t.type === 'Mobile Postpaid'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Recharge Operators, Commissions &amp; Transactions
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Control active mobile telecom operators, commission margins &amp; monitor recharge logs
        </p>
      </div>

      {/* Operators & Commission Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {operators.map((op) => (
          <div
            key={op.id}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-brand-700" />
                <h3 className="font-extrabold text-sm text-slate-900">{op.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => onToggleOperator(op.id)}
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  op.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {op.active ? 'Active' : 'Disabled'}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Daily Volume: <strong className="text-slate-800">₹{op.dailyVolume.toLocaleString('en-IN')}</strong>
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-600">Commission %</span>
              <input
                type="number"
                step="0.1"
                value={op.commissionPercent}
                onChange={(e) => onUpdateOpCommission(op.id, Number(e.target.value))}
                className="w-16 border border-slate-200 rounded-lg px-2 py-1 text-xs font-extrabold text-center"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Recharge Transaction Log */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-extrabold text-slate-900 text-sm">Mobile Recharge Transactions</h2>
          <span className="text-xs font-bold text-brand-700">{mobileTx.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase text-slate-500">
                <th className="py-3 px-4">TXN ID</th>
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Number</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {mobileTx.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{tx.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{tx.operator}</td>
                  <td className="py-3 px-4 text-slate-600">{tx.identifier}</td>
                  <td className="py-3 px-4 text-slate-500">{tx.planSummary}</td>
                  <td className="py-3 px-4 font-extrabold tabular-nums">₹{tx.amount}</td>
                  <td className="py-3 px-4">
                    <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface AdminSupportCmsSectionProps {
  tickets: SupportTicket[];
  onUpdateTicketStatus: (id: string, status: SupportTicket['status']) => void;
  cmsPages: CmsPageItem[];
  onSaveCmsPage: (slug: string, content: string) => void;
}

export const AdminSupportCmsSection: React.FC<AdminSupportCmsSectionProps> = ({
  tickets,
  onUpdateTicketStatus,
  cmsPages,
  onSaveCmsPage,
}) => {
  const [tab, setTab] = useState<'tickets' | 'cms'>('tickets');
  const [selectedSlug, setSelectedSlug] = useState(cmsPages[0].slug);
  const currentCms = cmsPages.find((c) => c.slug === selectedSlug) || cmsPages[0];
  const [cmsDraft, setCmsDraft] = useState(currentCms.content);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Support Tickets, Customer Feedback &amp; CMS
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Resolve support tickets, review customer ratings &amp; edit policy/content pages
          </p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab('tickets')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
              tab === 'tickets' ? 'bg-brand-700 text-white' : 'text-slate-600'
            }`}
          >
            Tickets &amp; Feedback
          </button>
          <button
            type="button"
            onClick={() => setTab('cms')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
              tab === 'cms' ? 'bg-brand-700 text-white' : 'text-slate-600'
            }`}
          >
            CMS Pages
          </button>
        </div>
      </div>

      {tab === 'tickets' ? (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <LifeBuoy className="w-4 h-4 text-brand-700" />
                  <span className="font-extrabold text-sm text-slate-900">
                    #{t.id} • {t.subject}
                  </span>
                  <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded-full">
                    {t.category}
                  </span>
                  {t.rating && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700">
                      <Star className="w-3 h-3 fill-gold-400 text-gold-400" /> {t.rating}/5
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  <strong>{t.customerName}:</strong> {t.lastMessage}
                </p>
                <p className="text-[11px] text-slate-400">
                  Priority: {t.priority} • {t.createdAt}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={t.status}
                  onChange={(e) =>
                    onUpdateTicketStatus(t.id, e.target.value as SupportTicket['status'])
                  }
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50 outline-none"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <div className="flex flex-wrap gap-2">
            {cmsPages.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(p.slug);
                  setCmsDraft(p.content);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
                  selectedSlug === p.slug
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> {p.title}
              </button>
            ))}
          </div>

          <textarea
            rows={5}
            value={cmsDraft}
            onChange={(e) => setCmsDraft(e.target.value)}
            className="w-full border border-slate-200 rounded-2xl p-4 text-sm outline-none focus:border-brand-600"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Last updated: {currentCms.lastUpdated}</span>
            <button
              type="button"
              onClick={() => onSaveCmsPage(currentCms.slug, cmsDraft)}
              className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4" /> Save CMS Content
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface AdminRbacSectionProps {
  members: AdminRoleMember[];
  onTogglePermission: (memberId: string, perm: AdminPermission) => void;
  onAddMember: (name: string, email: string, role: AdminRoleMember['role']) => void;
}

const ALL_PERMISSIONS: { id: AdminPermission; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'users', label: 'Users' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'catalog', label: 'Catalog' },
  { id: 'orders', label: 'Orders' },
  { id: 'finance', label: 'Finance' },
  { id: 'marketing', label: 'Offers' },
  { id: 'recharge', label: 'Recharge' },
  { id: 'support', label: 'Support/CMS' },
  { id: 'rbac', label: 'RBAC' },
];

export const AdminRbacSection: React.FC<AdminRbacSectionProps> = ({
  members,
  onTogglePermission,
  onAddMember,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRoleMember['role']>('Operations Manager');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Role-Based Access Control (RBAC)</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Assign granular module permissions across Admin, Operations, Finance &amp; Support staff
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !email.trim()) return;
          onAddMember(name.trim(), email.trim(), role);
          setName('');
          setEmail('');
        }}
        className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex flex-wrap gap-2.5 items-center"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Staff Name"
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium outline-none"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium outline-none"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as AdminRoleMember['role'])}
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50"
        >
          <option>Operations Manager</option>
          <option>Finance Lead</option>
          <option>Catalog Moderator</option>
          <option>Support Lead</option>
          <option>Super Admin</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1 bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </form>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase text-slate-500">
                <th className="py-3 px-4">Admin Staff</th>
                {ALL_PERMISSIONS.map((p) => (
                  <th key={p.id} className="py-3 px-2 text-center">
                    {p.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-brand-700 shrink-0" />
                      <div>
                        <p className="font-extrabold text-slate-900">{m.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {m.role} • {m.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  {ALL_PERMISSIONS.map((p) => {
                    const checked = m.permissions.includes(p.id);
                    return (
                      <td key={p.id} className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onTogglePermission(m.id, p.id)}
                          aria-label={`${m.name} ${p.label}`}
                          className="w-4 h-4 accent-brand-700 cursor-pointer"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
