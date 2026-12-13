import React, { useEffect, useState } from 'react';
import { Eye, Edit3, Check, X, Ban, CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminVendor, AdminRider } from '../types';
import { DataTable, StatusBadge, SubTabBar, ModalDialog, ColumnDef } from '../components/AdminUI';

export const AdminPartnersPage: React.FC = () => {
  const {
    vendors,
    setVendors,
    riders,
    setRiders,
    products,
    orders,
    payouts,
    askConfirm,
    notify,
  } = useAdmin();

  const [tab, setTab] = useState<'vendors' | 'vendor-apps' | 'riders' | 'rider-kyc'>('vendors');
  const [viewingVendor, setViewingVendor] = useState<AdminVendor | null>(null);
  const [editingVendor, setEditingVendor] = useState<AdminVendor | null>(null);
  const [viewingRider, setViewingRider] = useState<AdminRider | null>(null);
  const [catRequests, setCatRequests] = useState<
    { id: string; vendorId: string; vendorName: string; categories: string[]; status: string; requestedAt: string }[]
  >([]);

  useEffect(() => {
    fetch('/api/v1/store/varahi_category_requests')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setCatRequests(res.value);
        }
      })
      .catch(() => {});
  }, []);

  const pendingVendors = vendors.filter((v) => v.approvalStatus === 'Pending');
  const approvedVendors = vendors.filter((v) => v.approvalStatus !== 'Pending');
  const pendingRiders = riders.filter((r) => r.kycStatus === 'Pending');

  const handleVendorApproval = (vendor: AdminVendor, decision: 'Approved' | 'Rejected') => {
    askConfirm({
      title: `${decision === 'Approved' ? 'Approve' : 'Reject'} Vendor Application?`,
      message: `${vendor.businessName} (GST: ${vendor.gstNumber}) will be marked as ${decision}.`,
      tone: decision === 'Rejected' ? 'danger' : 'primary',
      confirmLabel: decision === 'Approved' ? 'Approve Vendor' : 'Reject Application',
      onConfirm: () => {
        setVendors((prev) =>
          prev.map((v) =>
            v.id === vendor.id
              ? { ...v, approvalStatus: decision, status: decision === 'Approved' ? 'Active' : 'Inactive' }
              : v
          )
        );
        fetch(`/api/v1/onboarding/${vendor.id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: decision }),
        }).catch(() => {});
        if (vendor.email) {
          fetch('/api/v1/auth/partner-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: vendor.email,
              role: 'vendor',
              status: decision === 'Approved' ? 'Active' : 'Rejected',
            }),
          }).catch(() => {});
        }
        notify(`${vendor.businessName} ${decision.toLowerCase()}`);
      },
    });
  };

  const handleRiderKyc = (rider: AdminRider, decision: 'Verified' | 'Rejected') => {
    askConfirm({
      title: `${decision === 'Verified' ? 'Approve' : 'Reject'} Rider KYC?`,
      message: `Confirm KYC ${decision.toLowerCase()} for ${rider.name} (${rider.id}).`,
      tone: decision === 'Rejected' ? 'danger' : 'primary',
      onConfirm: () => {
        setRiders((prev) =>
          prev.map((r) =>
            r.id === rider.id
              ? { ...r, kycStatus: decision, status: decision === 'Verified' ? 'Active' : 'Inactive' }
              : r
          )
        );
        fetch(`/api/v1/onboarding/${rider.id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: decision }),
        }).catch(() => {});
        if (rider.email) {
          fetch('/api/v1/auth/partner-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: rider.email,
              role: 'rider',
              status: decision === 'Verified' ? 'Verified' : 'Rejected',
            }),
          }).catch(() => {});
        }
        notify(`Rider ${rider.name} KYC ${decision.toLowerCase()}`);
      },
    });
  };

  const vendorColumns: ColumnDef<AdminVendor>[] = [
    {
      key: 'id',
      header: 'Vendor ID',
      render: (v) => <span className="font-extrabold text-brand-800">{v.id}</span>,
    },
    {
      key: 'name',
      header: 'Business & Owner',
      sortValue: (v) => v.businessName,
      render: (v) => (
        <div>
          <p className="font-bold text-slate-900">{v.businessName}</p>
          <p className="text-[11px] text-slate-500">
            {v.ownerName} • {v.category}
          </p>
        </div>
      ),
    },
    {
      key: 'sales',
      header: 'Sales & Commission',
      sortValue: (v) => v.totalSales,
      render: (v) => (
        <div className="text-xs tabular-nums">
          <p className="font-bold text-slate-900">₹{v.totalSales.toLocaleString('en-IN')}</p>
          <p className="text-slate-500">{v.commissionRate}% rate • Net ₹{v.netEarnings.toLocaleString('en-IN')}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (v) => <StatusBadge status={v.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (v) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewingVendor(v)}
            className="p-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
            title="View vendor profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Delete Vendor"
            onClick={() => {
              askConfirm({
                title: 'Delete Vendor?',
                message: `Permanently delete ${v.businessName} (${v.id}) from database?`,
                tone: 'danger',
                confirmLabel: 'Delete',
                onConfirm: () => {
                  setVendors((prev) => prev.filter((x) => x.id !== v.id));
                  fetch(`/api/v1/onboarding/${v.id}`, { method: 'DELETE' }).catch(() => {});
                  notify(`${v.businessName} deleted`);
                },
              });
            }}
            className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditingVendor({ ...v })}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
            title="Edit vendor"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = v.status === 'Active' ? 'Blocked' : 'Active';
              setVendors((prev) => prev.map((x) => (x.id === v.id ? { ...x, status: next } : x)));
              fetch(`/api/v1/onboarding/${v.id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: next === 'Blocked' ? 'Blocked' : 'Approved' }),
              }).catch(() => {});
              notify(`${v.businessName} is now ${next}`);
            }}
            className={`p-1.5 rounded-lg ${
              v.status === 'Active' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
            }`}
            title="Toggle Active / Blocked"
          >
            {v.status === 'Active' ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          </button>
        </div>
      ),
    },
  ];

  const riderColumns: ColumnDef<AdminRider>[] = [
    {
      key: 'id',
      header: 'Rider ID',
      render: (r) => <span className="font-extrabold text-brand-800">{r.id}</span>,
    },
    {
      key: 'name',
      header: 'Rider & Vehicle',
      sortValue: (r) => r.name,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.vehicle}</p>
        </div>
      ),
    },
    {
      key: 'online',
      header: 'Availability',
      render: (r) => <StatusBadge status={r.onlineStatus} />,
    },
    {
      key: 'deliveries',
      header: 'Deliveries',
      sortValue: (r) => r.completedDeliveries,
      render: (r) => (
        <div className="text-xs">
          <p className="font-bold text-slate-900">{r.completedDeliveries} completed</p>
          <p className="text-slate-500">{r.assignedDeliveries} assigned • {r.pendingDeliveries} pending</p>
        </div>
      ),
    },
    {
      key: 'earnings',
      header: 'Earnings & Incentives',
      render: (r) => (
        <div className="text-xs tabular-nums">
          <p className="font-bold text-slate-900">₹{r.earnings.toLocaleString('en-IN')}</p>
          <p className="text-emerald-700 font-semibold">+₹{r.incentives.toLocaleString('en-IN')} bonus</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Account',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewingRider(r)}
            className="p-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
            title="View rider profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Delete Rider"
            onClick={() => {
              askConfirm({
                title: 'Delete Rider?',
                message: `Permanently delete ${r.name} (${r.id}) from database?`,
                tone: 'danger',
                confirmLabel: 'Delete',
                onConfirm: () => {
                  setRiders((prev) => prev.filter((x) => x.id !== r.id));
                  fetch(`/api/v1/onboarding/${r.id}`, { method: 'DELETE' }).catch(() => {});
                  notify(`${r.name} deleted`);
                },
              });
            }}
            className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = r.status === 'Active' ? 'Inactive' : 'Active';
              setRiders((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
              notify(`Rider ${r.name} set to ${next}`);
            }}
            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-700"
          >
            {r.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Vendors &amp; Rider Management</h1>
          <p className="text-sm text-slate-500">
            Onboard and approve vendors &amp; delivery riders, review KYC documents, and monitor earnings
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event('focus'));
            notify('Synced latest applications from database');
          }}
          className="bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-4 py-2 rounded-xl border border-brand-200"
        >
          Refresh Applications
        </button>
      </div>

      {catRequests.filter((r) => r.status === 'Pending').length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-amber-900">
            Vendor Category Expansion Requests ({catRequests.filter((r) => r.status === 'Pending').length})
          </h2>
          <div className="space-y-2">
            {catRequests
              .filter((r) => r.status === 'Pending')
              .map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-xl border border-amber-100 p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {req.vendorName} <span className="text-xs text-slate-500">({req.vendorId})</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Requested Categories: <strong className="text-brand-700">{req.categories.join(', ')}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = catRequests.map((x) =>
                          x.id === req.id ? { ...x, status: 'Approved' } : x
                        );
                        setCatRequests(updated);
                        await fetch('/api/v1/store/varahi_category_requests', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ value: updated }),
                        });
                        const curRes = await fetch('/api/v1/store/varahi_vendor_approved_categories').then((r) => r.json());
                        const cur = Array.isArray(curRes?.value) ? curRes.value : [];
                        const merged = Array.from(new Set([...cur, ...req.categories]));
                        await fetch('/api/v1/store/varahi_vendor_approved_categories', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ value: merged }),
                        });
                        notify(`Approved categories (${req.categories.join(', ')}) for ${req.vendorName}`);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = catRequests.map((x) =>
                          x.id === req.id ? { ...x, status: 'Rejected' } : x
                        );
                        setCatRequests(updated);
                        await fetch('/api/v1/store/varahi_category_requests', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ value: updated }),
                        });
                        notify(`Rejected category request for ${req.vendorName}`);
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'vendors', label: 'All Vendors', count: approvedVendors.length },
          { id: 'vendor-apps', label: 'Vendor Applications', count: pendingVendors.length },
          { id: 'riders', label: 'Riders', count: riders.length },
          { id: 'rider-kyc', label: 'Rider KYC Approvals', count: pendingRiders.length },
        ]}
      />

      {tab === 'vendors' && (
        <DataTable
          data={approvedVendors}
          columns={vendorColumns}
          searchPlaceholder="Search vendors by name, ID, or category..."
          searchFilter={(v, q) =>
            v.businessName.toLowerCase().includes(q) ||
            v.ownerName.toLowerCase().includes(q) ||
            v.id.toLowerCase().includes(q)
          }
        />
      )}

      {tab === 'vendor-apps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingVendors.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-2xl p-10 text-center border border-slate-100">
              <p className="font-bold text-slate-800">No pending vendor applications.</p>
            </div>
          ) : (
            pendingVendors.map((v) => (
              <div key={v.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900">{v.businessName}</h3>
                    <p className="text-xs text-slate-500">
                      Owner: {v.ownerName} • {v.category}
                    </p>
                  </div>
                  <StatusBadge status={v.approvalStatus} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                  <p><strong>Mobile:</strong> {v.phone}</p>
                  <p><strong>Email:</strong> {v.email}</p>
                  <p className="col-span-2"><strong>Address:</strong> {v.address}</p>
                  <p className="col-span-2"><strong>GSTIN:</strong> {v.gstNumber}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-800 px-2.5 py-1 rounded-lg">
                    <FileText className="w-3.5 h-3.5" /> {v.licenseDoc}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-800 px-2.5 py-1 rounded-lg">
                    <FileText className="w-3.5 h-3.5" /> {v.idProofDoc}
                  </span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setViewingVendor(v)}
                    className="inline-flex items-center justify-center gap-1 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-3 py-2.5 rounded-xl"
                  >
                    <Eye className="w-4 h-4" /> View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVendorApproval(v, 'Approved')}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl"
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVendorApproval(v, 'Rejected')}
                    className="flex-1 inline-flex items-center justify-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 rounded-xl"
                  >
                    <X className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'riders' && (
        <DataTable
          data={riders}
          columns={riderColumns}
          searchPlaceholder="Search riders by ID, name, or city..."
          searchFilter={(r, q) =>
            r.name.toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q) ||
            r.city.toLowerCase().includes(q)
          }
        />
      )}

      {tab === 'rider-kyc' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingRiders.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-2xl p-10 text-center border border-slate-100">
              <p className="font-bold text-slate-800">All rider KYC verifications are up to date.</p>
            </div>
          ) : (
            pendingRiders.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900">{r.name}</h3>
                    <p className="text-xs text-slate-500">{r.id} • {r.city}</p>
                  </div>
                  <StatusBadge status={r.kycStatus} />
                </div>
                <p className="text-xs text-slate-600">{r.vehicle} • {r.phone}</p>
                <div className="p-3 rounded-xl bg-brand-50 text-xs font-semibold text-brand-900 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> KYC Bundle: {r.kycDocs}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingRider(r)}
                    className="inline-flex items-center justify-center gap-1 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-3 py-2.5 rounded-xl"
                  >
                    <Eye className="w-4 h-4" /> View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRiderKyc(r, 'Verified')}
                    className="flex-1 bg-emerald-600 text-white text-xs font-bold py-2.5 rounded-xl"
                  >
                    Approve KYC
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRiderKyc(r, 'Rejected')}
                    className="flex-1 bg-rose-50 text-rose-700 text-xs font-bold py-2.5 rounded-xl"
                  >
                    Reject KYC
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Vendor Profile Modal */}
      <ModalDialog
        open={Boolean(viewingVendor)}
        onClose={() => setViewingVendor(null)}
        title={`Vendor Profile — ${viewingVendor?.businessName || ''}`}
        maxWidth="max-w-2xl"
      >
        {viewingVendor && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl">
              <div><p className="text-slate-400 font-bold">Owner</p><p className="font-bold text-slate-900">{viewingVendor.ownerName}</p></div>
              <div><p className="text-slate-400 font-bold">GSTIN</p><p className="font-bold text-slate-900">{viewingVendor.gstNumber}</p></div>
              <div><p className="text-slate-400 font-bold">Commission</p><p className="font-bold text-brand-800">{viewingVendor.commissionRate}%</p></div>
              <div><p className="text-slate-400 font-bold">Total Sales</p><p className="font-extrabold">₹{viewingVendor.totalSales.toLocaleString('en-IN')}</p></div>
              <div><p className="text-slate-400 font-bold">Net Earnings</p><p className="font-extrabold text-emerald-700">₹{viewingVendor.netEarnings.toLocaleString('en-IN')}</p></div>
              <div><p className="text-slate-400 font-bold">Joined</p><p className="font-bold">{viewingVendor.joinedDate}</p></div>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">
                Vendor Products ({products.filter((p) => p.vendorId === viewingVendor.id).length})
              </h4>
              <div className="space-y-1.5">
                {products.filter((p) => p.vendorId === viewingVendor.id).slice(0, 4).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl border border-slate-100 flex justify-between">
                    <span className="font-semibold">{p.name}</span>
                    <span className="font-bold">₹{p.discountPrice.toLocaleString('en-IN')} ({p.stock} in stock)</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">
                Onboarding Details &amp; Uploaded Documents
              </h4>
              {(() => {
                let details = (viewingVendor as AdminVendor & { onboardingDetails?: Record<string, string> }).onboardingDetails;
                if (!details) {
                  try {
                    const raw = localStorage.getItem('varahi_vendor_onboarding');
                    if (raw) {
                      const parsed = JSON.parse(raw);
                      if (parsed?.id === viewingVendor.id || parsed?.businessName === viewingVendor.businessName) details = parsed;
                    }
                  } catch {
                    // ignore
                  }
                }
                if (!details) {
                  return <p className="text-xs text-slate-500">Standard partner record ({viewingVendor.licenseDoc}, {viewingVendor.idProofDoc}).</p>;
                }
                const docs = [
                  { label: 'Profile Photo', src: details.profilePhoto },
                  { label: 'Business Logo', src: details.businessLogo },
                  { label: 'Aadhaar / ID Proof', src: details.aadhaarDoc },
                  { label: 'PAN Card', src: details.panDoc },
                  { label: 'Registration Cert', src: details.regCertDoc },
                ].filter((d) => Boolean(d.src));

                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                      <p><strong>Subcategory:</strong> {details.subcategory || '—'}</p>
                      <p><strong>Experience:</strong> {details.yearsExperience || '—'} yrs</p>
                      <p><strong>GPS:</strong> {details.gpsCoords || '—'}</p>
                      <p><strong>Coverage:</strong> {details.coverageArea || '—'}</p>
                      {details.description && <p className="col-span-2"><strong>Description:</strong> {details.description}</p>}
                    </div>
                    {docs.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {docs.map((d) => (
                          <div key={d.label} className="border border-slate-200 rounded-xl p-2 space-y-1.5 bg-white">
                            <p className="text-[11px] font-bold text-slate-700">{d.label}</p>
                            {d.src.startsWith('data:image') || d.src.startsWith('http') ? (
                              <img src={d.src} alt={d.label} className="w-full h-24 object-cover rounded-lg bg-slate-100" />
                            ) : (
                              <a href={d.src} target="_blank" rel="noreferrer" className="text-xs font-bold text-brand-700 underline">
                                View Document
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">
                Payout History ({payouts.filter((po) => po.partnerId === viewingVendor.id).length})
              </h4>
              <div className="space-y-1.5">
                {payouts.filter((po) => po.partnerId === viewingVendor.id).map((po) => (
                  <div key={po.id} className="p-2.5 rounded-xl bg-slate-50 flex justify-between">
                    <span>{po.id} • {po.requestDate}</span>
                    <span className="font-bold">₹{po.netPayable.toLocaleString('en-IN')} ({po.status})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Edit Vendor Modal */}
      <ModalDialog
        open={Boolean(editingVendor)}
        onClose={() => setEditingVendor(null)}
        title="Edit Vendor Information"
      >
        {editingVendor && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setVendors((prev) => prev.map((v) => (v.id === editingVendor.id ? editingVendor : v)));
              notify(`Updated ${editingVendor.businessName}`);
              setEditingVendor(null);
            }}
            className="space-y-3"
          >
            <input
              required
              value={editingVendor.businessName}
              onChange={(e) => setEditingVendor({ ...editingVendor, businessName: e.target.value })}
              placeholder="Business Name"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              required
              value={editingVendor.ownerName}
              onChange={(e) => setEditingVendor({ ...editingVendor, ownerName: e.target.value })}
              placeholder="Owner Name"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              value={editingVendor.commissionRate}
              onChange={(e) => setEditingVendor({ ...editingVendor, commissionRate: Number(e.target.value) })}
              placeholder="Commission %"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <button type="submit" className="w-full bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl">
              Save Vendor
            </button>
          </form>
        )}
      </ModalDialog>

      {/* Rider Details Modal */}
      <ModalDialog
        open={Boolean(viewingRider)}
        onClose={() => setViewingRider(null)}
        title={`Rider Profile — ${viewingRider?.name || ''}`}
      >
        {viewingRider && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl grid grid-cols-2 gap-3">
              <div><p className="text-slate-400 font-bold">Rider ID</p><p className="font-bold">{viewingRider.id}</p></div>
              <div><p className="text-slate-400 font-bold">Phone</p><p className="font-bold">{viewingRider.phone}</p></div>
              <div><p className="text-slate-400 font-bold">Vehicle</p><p className="font-bold">{viewingRider.vehicle}</p></div>
              <div><p className="text-slate-400 font-bold">KYC</p><StatusBadge status={viewingRider.kycStatus} /></div>
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">
                Onboarding Details &amp; Uploaded KYC Documents
              </h4>
              {(() => {
                let details = (viewingRider as AdminRider & { onboardingDetails?: Record<string, string> }).onboardingDetails;
                if (!details) {
                  try {
                    const raw = localStorage.getItem('varahi_rider_onboarding');
                    if (raw) {
                      const parsed = JSON.parse(raw);
                      if (parsed?.id === viewingRider.id || parsed?.fullName === viewingRider.name) {
                        details = parsed;
                      }
                    }
                  } catch {
                    // ignore
                  }
                }
                if (!details) {
                  return <p className="text-xs text-slate-500">Standard rider record ({viewingRider.kycDocs || 'KYC Verified'}).</p>;
                }
                const docs = [
                  { label: 'Rider Selfie', src: details.selfiePhoto },
                  { label: 'Driving Licence', src: details.dlDoc },
                  { label: 'Aadhaar Card', src: details.aadhaarDoc },
                  { label: 'PAN Card', src: details.panDoc },
                  { label: 'Vehicle RC Book', src: details.rcDoc },
                ].filter((d) => Boolean(d.src));

                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                      <p><strong>Shift:</strong> {details.shiftType || '—'}</p>
                      <p><strong>Kit Size:</strong> {details.kitSize || '—'}</p>
                      <p><strong>UPI ID:</strong> {details.upiId || '—'}</p>
                      <p><strong>Bank A/C:</strong> {details.accountNumber || '—'}</p>
                    </div>
                    {docs.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {docs.map((d) => (
                          <div key={d.label} className="border border-slate-200 rounded-xl p-2 space-y-1.5 bg-white">
                            <p className="text-[11px] font-bold text-slate-700">{d.label}</p>
                            {d.src.startsWith('data:image') || d.src.startsWith('http') ? (
                              <img src={d.src} alt={d.label} className="w-full h-24 object-cover rounded-lg bg-slate-100" />
                            ) : (
                              <a href={d.src} target="_blank" rel="noreferrer" className="text-xs font-bold text-brand-700 underline">
                                View Document
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">Delivery History</h4>
              {orders.filter((o) => o.riderId === viewingRider.id).map((o) => (
                <div key={o.id} className="p-2.5 rounded-xl border border-slate-100 flex justify-between mb-1.5">
                  <span>#{o.id} • {o.vendorName}</span>
                  <StatusBadge status={o.status} />
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
