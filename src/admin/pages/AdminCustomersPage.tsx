import React, { useEffect, useState } from 'react';
import { Eye, Edit3, Ban, CheckCircle2, Trash2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminCustomer } from '../types';
import { DataTable, StatusBadge, ModalDialog, ColumnDef } from '../components/AdminUI';

export const AdminCustomersPage: React.FC = () => {
  const { customers, setCustomers, orders, transactions, askConfirm, notify } = useAdmin();

  useEffect(() => {
    fetch('/api/v1/admin/customers')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.customers) && res.customers.length > 0) {
          setCustomers((prev) => {
            const existingEmails = new Set(prev.map((c) => c.email.toLowerCase()));
            const added = res.customers
              .filter((u: { email: string }) => u.email && !existingEmails.has(u.email.toLowerCase()))
              .map((u: { id: number; name: string; email: string; status: string; created_at: string }) => ({
                id: `CUST-${1000 + u.id}`,
                name: u.name || u.email.split('@')[0],
                email: u.email,
                phone: '—',
                city: 'Registered User',
                joinedAt: u.created_at ? new Date(u.created_at).toLocaleDateString('en-IN') : 'Today',
                totalOrders: 0,
                totalSpent: 0,
                walletBalance: 0,
                status: (u.status === 'Blocked' ? 'Blocked' : 'Active') as 'Active' | 'Blocked',
              }));
            return added.length > 0 ? [...added, ...prev] : prev;
          });
        }
      })
      .catch(() => {});
  }, [setCustomers]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Blocked'>('All');
  const [viewingCustomer, setViewingCustomer] = useState<AdminCustomer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<AdminCustomer | null>(null);

  const filtered = customers.filter((c) => statusFilter === 'All' || c.status === statusFilter);

  const toggleBlock = (cust: AdminCustomer) => {
    const nextStatus = cust.status === 'Active' ? 'Blocked' : 'Active';
    askConfirm({
      title: `${nextStatus === 'Blocked' ? 'Block' : 'Unblock'} Customer?`,
      message: `Are you sure you want to set ${cust.name} (${cust.id}) to ${nextStatus}?`,
      tone: nextStatus === 'Blocked' ? 'danger' : 'primary',
      confirmLabel: nextStatus === 'Blocked' ? 'Block Customer' : 'Unblock',
      onConfirm: () => {
        setCustomers((prev) =>
          prev.map((c) => (c.id === cust.id ? { ...c, status: nextStatus } : c))
        );
        notify(`Customer ${cust.name} is now ${nextStatus}`);
      },
    });
  };

  const columns: ColumnDef<AdminCustomer>[] = [
    {
      key: 'id',
      header: 'Customer ID',
      sortValue: (c) => c.id,
      render: (c) => <span className="font-extrabold text-brand-800">{c.id}</span>,
    },
    {
      key: 'name',
      header: 'Customer',
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900">{c.name}</p>
          <p className="text-[11px] text-slate-400">{c.city}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Email & Mobile',
      render: (c) => (
        <div className="text-xs">
          <p className="text-slate-800 font-medium">{c.email}</p>
          <p className="text-slate-500">{c.phone}</p>
        </div>
      ),
    },
    {
      key: 'registeredDate',
      header: 'Registered',
      render: (c) => <span className="text-xs text-slate-600">{c.registeredDate}</span>,
    },
    {
      key: 'totalOrders',
      header: 'Orders & Spend',
      sortValue: (c) => c.totalOrders,
      render: (c) => (
        <div className="text-xs tabular-nums">
          <p className="font-bold text-slate-900">{c.totalOrders} orders</p>
          <p className="text-slate-500">₹{c.totalSpent.toLocaleString('en-IN')}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewingCustomer(c)}
            className="p-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
            title="View details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditingCustomer({ ...c })}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
            title="Edit customer"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleBlock(c)}
            className={`p-1.5 rounded-lg ${
              c.status === 'Active'
                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
            title={c.status === 'Active' ? 'Block customer' : 'Unblock customer'}
          >
            {c.status === 'Active' ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() =>
              askConfirm({
                title: `Delete customer ${c.name}?`,
                message: 'This customer account will be permanently removed.',
                tone: 'danger',
                onConfirm: () => {
                  setCustomers((prev) => prev.filter((x) => x.id !== c.id));
                  notify(`Deleted customer ${c.name}`, 'info');
                },
              })
            }
            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
            title="Delete customer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const customerOrders = viewingCustomer
    ? orders.filter((o) => o.customerId === viewingCustomer.id || o.customerName === viewingCustomer.name)
    : [];
  const customerTxs = viewingCustomer
    ? transactions.filter((t) => t.customerName === viewingCustomer.name)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Customer Management</h1>
        <p className="text-sm text-slate-500">
          Inspect customer profiles, order &amp; payment history, edit records, or block accounts
        </p>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search by name, ID, email, or phone..."
        searchFilter={(c, q) =>
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        }
        toolbarExtra={
          <div className="flex gap-1.5">
            {(['All', 'Active', 'Blocked'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  statusFilter === st
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-brand-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {/* Customer Details Modal */}
      <ModalDialog
        open={Boolean(viewingCustomer)}
        onClose={() => setViewingCustomer(null)}
        title={`Customer Details — ${viewingCustomer?.name || ''}`}
        maxWidth="max-w-2xl"
      >
        {viewingCustomer && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl">
              <div>
                <p className="text-slate-400 font-bold uppercase">ID</p>
                <p className="font-extrabold text-slate-900 mt-0.5">{viewingCustomer.id}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase">Email</p>
                <p className="font-bold text-slate-900 mt-0.5">{viewingCustomer.email}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase">Mobile</p>
                <p className="font-bold text-slate-900 mt-0.5">{viewingCustomer.phone}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase">Registered</p>
                <p className="font-bold text-slate-900 mt-0.5">{viewingCustomer.registeredDate}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase">Total Spent</p>
                <p className="font-extrabold text-brand-800 mt-0.5">
                  ₹{viewingCustomer.totalSpent.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase">Status</p>
                <div className="mt-0.5">
                  <StatusBadge status={viewingCustomer.status} />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-extrabold text-slate-900 text-sm mb-2">
                Order History ({customerOrders.length})
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-slate-500">No recent orders in queue.</p>
              ) : (
                <div className="space-y-2">
                  {customerOrders.map((o) => (
                    <div key={o.id} className="p-3 rounded-xl border border-slate-100 flex justify-between">
                      <div>
                        <p className="font-bold text-slate-900">#{o.id} • {o.vendorName}</p>
                        <p className="text-slate-500">{o.itemsSummary}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold">₹{o.amount.toLocaleString('en-IN')}</p>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-extrabold text-slate-900 text-sm mb-2">
                Transaction History ({customerTxs.length})
              </h4>
              {customerTxs.length === 0 ? (
                <p className="text-slate-500">No payment transactions logged.</p>
              ) : (
                <div className="space-y-2">
                  {customerTxs.map((tx) => (
                    <div key={tx.id} className="p-3 rounded-xl bg-slate-50 flex justify-between">
                      <span>{tx.id} ({tx.method}) • {tx.date}</span>
                      <span className="font-bold">₹{tx.amount.toLocaleString('en-IN')} ({tx.status})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Edit Customer Modal */}
      <ModalDialog
        open={Boolean(editingCustomer)}
        onClose={() => setEditingCustomer(null)}
        title="Edit Customer Information"
      >
        {editingCustomer && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setCustomers((prev) =>
                prev.map((c) => (c.id === editingCustomer.id ? editingCustomer : c))
              );
              notify(`Updated customer ${editingCustomer.name}`);
              setEditingCustomer(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Full Name</label>
              <input
                required
                value={editingCustomer.name}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Email</label>
              <input
                type="email"
                required
                value={editingCustomer.email}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Mobile Number</label>
              <input
                required
                value={editingCustomer.phone}
                onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-brand-600"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
