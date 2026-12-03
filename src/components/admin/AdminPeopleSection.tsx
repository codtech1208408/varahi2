import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Store,
  Bike,
  UserCheck,
  UserX,
  Plus,
} from 'lucide-react';
import {
  AdminCustomer,
  PartnerApplication,
  ProductApprovalItem,
} from '../../data/adminData';
import { CATEGORIES } from '../../data/categories';
import { PRODUCTS } from '../../data/products';

interface AdminUsersSectionProps {
  customers: AdminCustomer[];
  onToggleBlock: (id: string) => void;
  onCreditWallet: (id: string, amount: number) => void;
}

export const AdminUsersSection: React.FC<AdminUsersSectionProps> = ({
  customers,
  onToggleBlock,
  onCreditWallet,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Blocked'>('All');

  const filtered = customers.filter((c) => {
    const matchesQ =
      !query.trim() ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query);
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">User Management</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage registered customers, account status, tiers &amp; wallet credits
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, email..."
              className="border border-slate-200 bg-white rounded-xl pl-9 pr-3 py-2 text-xs font-medium outline-none focus:border-brand-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="border border-slate-200 bg-white rounded-xl px-3 py-2 text-xs font-bold outline-none"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">City</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spent</th>
                <th className="py-3.5 px-4">Wallet</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-extrabold text-slate-900">{c.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {c.phone} • {c.email}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">{c.city}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">{c.ordersCount}</td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900 tabular-nums">
                    ₹{c.totalSpent.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-brand-700 tabular-nums">
                    ₹{c.walletBalance.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        c.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onCreditWallet(c.id, 100)}
                      className="text-[11px] font-bold bg-brand-50 hover:bg-brand-100 text-brand-800 px-2.5 py-1.5 rounded-lg"
                    >
                      +₹100 Bonus
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBlock(c.id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg ${
                        c.status === 'Active'
                          ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {c.status === 'Active' ? (
                        <>
                          <UserX className="w-3.5 h-3.5" /> Block
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" /> Unblock
                        </>
                      )}
                    </button>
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

interface AdminApprovalsSectionProps {
  applications: PartnerApplication[];
  onUpdateApplication: (id: string, status: PartnerApplication['status']) => void;
}

export const AdminApprovalsSection: React.FC<AdminApprovalsSectionProps> = ({
  applications,
  onUpdateApplication,
}) => {
  const [filterType, setFilterType] = useState<'All' | 'Vendor' | 'Rider'>('All');

  const list = applications.filter(
    (a) => filterType === 'All' || a.partnerType === filterType
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Vendor &amp; Rider Approvals</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Verify KYC documents, GST/licenses, and onboard new partners
          </p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
          {(['All', 'Vendor', 'Rider'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                filterType === t ? 'bg-brand-700 text-white' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((app) => (
          <div
            key={app.id}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    app.partnerType === 'Vendor'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  {app.partnerType === 'Vendor' ? (
                    <Store className="w-5 h-5" />
                  ) : (
                    <Bike className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm">{app.name}</h3>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                      {app.partnerType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{app.ownerOrPhone}</p>
                </div>
              </div>

              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                  app.status === 'Approved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : app.status === 'Rejected'
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {app.status}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 text-xs space-y-1 text-slate-600">
              <p>
                <strong>Details:</strong> {app.categoryOrVehicle}
              </p>
              <p>
                <strong>Location:</strong> {app.location} • <strong>Submitted:</strong> {app.submittedAt}
              </p>
              <p className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> Docs: {app.documentsStatus}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onUpdateApplication(app.id, 'Rejected')}
                className="inline-flex items-center gap-1 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 px-3.5 py-2 rounded-xl"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
              <button
                type="button"
                onClick={() => onUpdateApplication(app.id, 'Approved')}
                className="inline-flex items-center gap-1 text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white px-4 py-2 rounded-xl"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface AdminCatalogSectionProps {
  productApprovals: ProductApprovalItem[];
  onUpdateProductApproval: (id: string, status: ProductApprovalItem['status']) => void;
  onAddToast: (msg: string) => void;
}

export const AdminCatalogSection: React.FC<AdminCatalogSectionProps> = ({
  productApprovals,
  onUpdateProductApproval,
  onAddToast,
}) => {
  const [subTab, setSubTab] = useState<'approvals' | 'products' | 'categories'>('approvals');
  const [catState, setCatState] = useState(
    CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, items: c.itemCount, active: true }))
  );
  const [newCatName, setNewCatName] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Categories, Product Approvals &amp; Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Moderate new vendor listings, manage live catalog &amp; configure categories
          </p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
          {[
            { id: 'approvals', label: 'Product Approvals' },
            { id: 'products', label: 'All Products' },
            { id: 'categories', label: 'Categories' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                subTab === t.id ? 'bg-brand-700 text-white' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'approvals' && (
        <div className="space-y-3">
          {productApprovals.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500">
                    {p.vendorName} • {p.category} • Stock: {p.stock} • ₹
                    {p.price.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-slate-400">Submitted {p.submittedAt}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    p.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : p.status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {p.status}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateProductApproval(p.id, 'Rejected')}
                  className="text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2 rounded-xl"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateProductApproval(p.id, 'Approved')}
                  className="text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white px-4 py-2 rounded-xl"
                >
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'products' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase text-slate-500">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {PRODUCTS.slice(0, 10).map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{prod.name}</td>
                    <td className="py-3 px-4 text-slate-600">{prod.vendorName}</td>
                    <td className="py-3 px-4 capitalize text-slate-600">{prod.category}</td>
                    <td className="py-3 px-4 font-extrabold tabular-nums">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700">{prod.stock}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onAddToast(`Edited catalog item "${prod.name}"`)}
                        className="text-xs font-bold text-brand-700 hover:underline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'categories' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCatName.trim()) return;
              setCatState((prev) => [
                ...prev,
                {
                  slug: newCatName.toLowerCase().replace(/\s+/g, '-') as typeof prev[0]['slug'],
                  name: newCatName.trim(),
                  items: '0 Products',
                  active: true,
                },
              ]);
              onAddToast(`Added category "${newCatName.trim()}"`);
              setNewCatName('');
            }}
            className="flex gap-2 max-w-md"
          >
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name (e.g. Pet Supplies)"
              className="flex-1 border border-slate-200 bg-white rounded-xl px-3.5 py-2 text-xs font-medium outline-none focus:border-brand-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-brand-700 text-white text-xs font-bold px-4 rounded-xl"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {catState.map((cat) => (
              <div
                key={cat.slug + cat.name}
                className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex items-center justify-between"
              >
                <div>
                  <p className="font-extrabold text-sm text-slate-900">{cat.name}</p>
                  <p className="text-xs text-slate-500">{cat.items}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCatState((prev) =>
                      prev.map((c) => (c.name === cat.name ? { ...c, active: !c.active } : c))
                    )
                  }
                  className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                    cat.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {cat.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
