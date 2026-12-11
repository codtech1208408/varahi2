import React, { useState } from 'react';
import { Plus, ShieldCheck, Save } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { SubTabBar, ModalDialog } from '../components/AdminUI';

const ALL_MODULES = [
  'Dashboard',
  'Customers',
  'Vendors & Riders',
  'Catalog',
  'Orders',
  'Finance',
  'Promotions',
  'Recharge',
  'Reports',
  'CMS',
  'Settings',
];

export const AdminSettingsPage: React.FC = () => {
  const { settings, setSettings, roles, setRoles, notify } = useAdmin();
  const [tab, setTab] = useState<'general' | 'payments' | 'profile' | 'roles'>('general');
  const [roleModal, setRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [resetEmail, setResetEmail] = useState('rampower070@gmail.com');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] = useState<string[]>(['Dashboard', 'Orders']);

  const togglePermission = (roleId: string, perm: string) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const has = r.permissions.includes(perm);
        return {
          ...r,
          permissions: has ? r.permissions.filter((p) => p !== perm) : [...r.permissions, perm],
        };
      })
    );
    notify('Role permissions updated', 'info');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Settings &amp; Access Control</h1>
        <p className="text-sm text-slate-500">
          Configure platform branding, payment gateways, delivery charges, admin credentials, and RBAC roles
        </p>
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'general', label: 'General & Branding' },
          { id: 'payments', label: 'Payments & Delivery' },
          { id: 'profile', label: 'Admin Profile' },
          { id: 'roles', label: 'Roles & Permissions', count: roles.length },
        ]}
      />

      {tab === 'general' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            notify('General website settings saved!');
          }}
          className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card max-w-2xl space-y-4"
        >
          <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
            <img src="/varahi-logo.png" alt="Logo" className="h-14 w-auto object-contain" />
            <div className="text-xs text-slate-500">
              <p className="font-bold text-slate-800">Active Logo &amp; Favicon</p>
              <p>/varahi-logo.png</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Website Name</label>
              <input value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Support Email</label>
              <input value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Support Phone</label>
              <input value={settings.supportPhone} onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Office Address</label>
              <input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            </div>
          </div>
          <button type="submit" className="inline-flex items-center gap-1.5 bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl">
            <Save className="w-4 h-4" /> Save General Settings
          </button>
        </form>
      )}

      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Payment Gateway &amp; Methods</h2>
            <input defaultValue="rzp_live_varahi_9810293" placeholder="Razorpay / Gateway Key ID" className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono" />
            <div className="space-y-2.5">
              {(
                [
                  ['upi', 'UPI (GPay, PhonePe, Paytm)'],
                  ['cards', 'Debit / Credit Cards'],
                  ['netBanking', 'Net Banking'],
                  ['wallet', 'VARAHI Wallet'],
                  ['cod', 'Cash on Delivery (COD)'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800">{label}</span>
                  <input
                    type="checkbox"
                    checked={settings.paymentMethods[key]}
                    onChange={() =>
                      setSettings({
                        ...settings,
                        paymentMethods: {
                          ...settings.paymentMethods,
                          [key]: !settings.paymentMethods[key],
                        },
                      })
                    }
                    className="w-4 h-4 accent-brand-700"
                  />
                </label>
              ))}
            </div>
            <button type="button" onClick={() => notify('Payment gateway methods updated!')} className="bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl">
              Save Payment Settings
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Delivery Configuration</h2>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Standard Delivery Fee (₹)</label>
              <input type="number" value={settings.baseDeliveryCharge} onChange={(e) => setSettings({ ...settings, baseDeliveryCharge: Number(e.target.value) })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Free Delivery Above (₹)</label>
              <input type="number" value={settings.freeDeliveryAbove} onChange={(e) => setSettings({ ...settings, freeDeliveryAbove: Number(e.target.value) })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold" />
            </div>
            <button type="button" onClick={() => notify('Delivery configuration saved!')} className="bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl">
              Save Delivery Settings
            </button>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              notify('Admin profile & security settings updated!');
            }}
            className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-900">Admin Profile &amp; Password</h2>
            <input value={settings.adminName} onChange={(e) => setSettings({ ...settings, adminName: e.target.value })} placeholder="Admin Name" className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold" />
            <input type="email" value={settings.adminEmail} onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })} placeholder="Admin Email" className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            <input type="password" placeholder="New Password (leave blank to keep current)" className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            <button type="submit" className="bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl">
              Update Admin Profile
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Forgot / Reset Password (Email OTP)</h2>
            <p className="text-xs text-slate-500">
              Send a 6-digit verification OTP to your admin email via SMTP to reset your password.
            </p>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Admin Email (e.g. rampower070@gmail.com)"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            {!resetOtpSent ? (
              <button
                type="button"
                disabled={resetLoading}
                onClick={async () => {
                  setResetLoading(true);
                  try {
                    const res = await fetch('/api/v1/admin/forgot-password', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: resetEmail }),
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) {
                      setResetOtpSent(true);
                      notify(data.message || `OTP sent to ${resetEmail}`);
                    } else {
                      notify(data.error || 'Failed to send OTP', 'error');
                    }
                  } catch {
                    notify('Network error sending OTP', 'error');
                  } finally {
                    setResetLoading(false);
                  }
                }}
                className="bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
              >
                {resetLoading ? 'Sending OTP...' : 'Send Reset OTP to Email'}
              </button>
            ) : (
              <div className="space-y-3">
                <input
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP from email"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold tracking-widest"
                />
                <input
                  type="password"
                  value={resetNewPass}
                  onChange={(e) => setResetNewPass(e.target.value)}
                  placeholder="Enter New Password (min 6 chars)"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={resetLoading}
                    onClick={async () => {
                      setResetLoading(true);
                      try {
                        const res = await fetch('/api/v1/admin/reset-password', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: resetEmail, otp: resetOtp, newPassword: resetNewPass }),
                        });
                        const data = await res.json();
                        if (res.ok && data.ok) {
                          notify('Admin password reset successfully!');
                          setResetOtpSent(false);
                          setResetOtp('');
                          setResetNewPass('');
                        } else {
                          notify(data.error || 'Invalid OTP', 'error');
                        }
                      } catch {
                        notify('Network error resetting password', 'error');
                      } finally {
                        setResetLoading(false);
                      }
                    }}
                    className="bg-emerald-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
                  >
                    Verify OTP &amp; Reset Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetOtpSent(false)}
                    className="text-xs font-bold text-slate-600 px-3 py-2"
                  >
                    Resend
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => setRoleModal(true)} className="inline-flex items-center gap-1.5 bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl">
              <Plus className="w-4 h-4" /> Create Admin Role
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {roles.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-brand-700" />
                    <h3 className="font-extrabold text-slate-900">{r.name}</h3>
                    <span className="text-[11px] font-bold bg-brand-50 text-brand-800 px-2.5 py-0.5 rounded-full">
                      {r.membersCount} members
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{r.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {ALL_MODULES.map((mod) => {
                    const checked = r.permissions.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => togglePermission(r.id, mod)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                          checked
                            ? 'bg-brand-700 text-white border-brand-700'
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {checked ? '✓ ' : ''}{mod}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ModalDialog open={roleModal} onClose={() => setRoleModal(false)} title="Create Admin Role">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setRoles((prev) => [
              ...prev,
              {
                id: `ROLE-${Date.now()}`,
                name: newRoleName,
                description: newRoleDesc,
                membersCount: 1,
                permissions: newRolePerms,
              },
            ]);
            notify(`Created role "${newRoleName}"`);
            setRoleModal(false);
            setNewRoleName('');
            setNewRoleDesc('');
          }}
          className="space-y-3 text-sm"
        >
          <input required placeholder="Role Name (e.g. Catalog Editor)" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3.5 py-2" />
          <input required placeholder="Role Description" value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3.5 py-2" />
          <div className="flex flex-wrap gap-1.5">
            {ALL_MODULES.map((m) => {
              const active = newRolePerms.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    setNewRolePerms((prev) => (active ? prev.filter((x) => x !== m) : [...prev, m]))
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                    active ? 'bg-brand-700 text-white border-brand-700' : 'bg-slate-50 text-slate-600'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">Create Role</button>
        </form>
      </ModalDialog>
    </div>
  );
};
