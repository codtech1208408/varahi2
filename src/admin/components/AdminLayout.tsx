import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  Layers,
  ShoppingBag,
  Wallet,
  Megaphone,
  Smartphone,
  BarChart3,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ConfirmModal, AdminToastContainer } from './AdminUI';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/partners', label: 'Vendors & Riders', icon: Store },
  { to: '/admin/catalog', label: 'Catalog & Categories', icon: Layers },
  { to: '/admin/orders', label: 'Orders & Dispatch', icon: ShoppingBag },
  { to: '/admin/finance', label: 'Finance & Payouts', icon: Wallet },
  { to: '/admin/promotions', label: 'Coupons & Banners', icon: Megaphone },
  { to: '/admin/recharge', label: 'Recharge & Bills', icon: Smartphone },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/engagement', label: 'Support, Push & CMS', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings & Access', icon: Settings },
];

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const { settings, vendors, riders, orders, tickets, notify } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const pendingVendors = vendors.filter((v) => v.approvalStatus === 'Pending').length;
  const pendingRiders = riders.filter((r) => r.kycStatus === 'Pending').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const totalAlerts = pendingVendors + pendingRiders + openTickets;

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    const q = quickSearch.toLowerCase();
    if (q.includes('ord') || q.includes('vh')) navigate('/admin/orders');
    else if (q.includes('vend') || q.includes('rid')) navigate('/admin/partners');
    else if (q.includes('cust')) navigate('/admin/customers');
    else if (q.includes('pay') || q.includes('ref')) navigate('/admin/finance');
    else navigate('/admin/catalog');
    notify(`Filtered admin workspace for "${quickSearch}"`, 'info');
  };

  const SidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-100">
      {/* Brand Header */}
      <div className="h-24 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <Link to="/admin" className="flex items-center gap-2 min-w-0">
          <img
            src="/varahi-logo.png"
            alt="VARAHI Admin"
            className="h-[72px] w-auto max-w-[196px] object-contain shrink-0"
          />
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-brand-100 text-brand-800 px-2 py-0.5 rounded-full shrink-0">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav Links (11 Consolidated Tabs) */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === '/admin/partners' && pendingVendors + pendingRiders > 0
              ? pendingVendors + pendingRiders
              : item.to === '/admin/orders'
              ? orders.filter((o) => o.status === 'New' || o.status === 'Ready for Pickup').length
              : undefined;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-800 to-brand-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-gold-400 text-slate-950' : 'bg-brand-100 text-brand-800'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Logout */}
      <div className="p-3 border-t border-slate-100 space-y-1.5 shrink-0">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" /> View Live Storefront
        </Link>
        <button
          type="button"
          onClick={() => {
            notify('Signed out of Admin Console', 'info');
            navigate('/');
          }}
          className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-dvh w-full overflow-hidden flex bg-[#F8F7FC]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-full">{SidebarContent}</aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* Top Admin Header */}
        <header className="h-24 bg-white border-b border-slate-100 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 z-20">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-700 hover:bg-brand-50"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleQuickSearch} className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Quick jump: orders, vendors, riders, products..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-brand-600 focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                aria-label="Admin alerts"
              >
                <Bell className="w-5 h-5" />
                {totalAlerts > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-100 shadow-2xl p-4 z-50 space-y-2.5">
                  <p className="text-xs font-extrabold text-slate-900">Pending Admin Actions</p>
                  <Link
                    to="/admin/partners"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900"
                  >
                    {pendingVendors} vendor applications &amp; {pendingRiders} rider KYCs awaiting approval
                  </Link>
                  <Link
                    to="/admin/engagement"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-xs font-semibold text-brand-900"
                  >
                    {openTickets} support tickets require attention
                  </Link>
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <Link
              to="/admin/settings"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-brand-300 bg-white"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-800 to-brand-600 text-white flex items-center justify-center font-extrabold text-xs">
                <ShieldCheck className="w-4 h-4 text-gold-300" />
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-extrabold text-slate-900">{settings.adminName}</p>
                <p className="text-[10px] font-semibold text-brand-700">Super Admin</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Scrollable Content Workspace */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-7">
          {children}
        </main>
      </div>

      <ConfirmModal />
      <AdminToastContainer />
    </div>
  );
};
