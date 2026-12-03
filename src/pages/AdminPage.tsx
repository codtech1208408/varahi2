import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Package,
  Truck,
  Wallet,
  Megaphone,
  Smartphone,
  LifeBuoy,
  Shield,
  Menu,
  X,
  ExternalLink,
  Bell,
  LogOut,
  Lock,
  Mail,
} from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';
import {
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_PARTNER_APPLICATIONS,
  INITIAL_PRODUCT_APPROVALS,
  INITIAL_COMMISSIONS,
  INITIAL_DELIVERY_SETTINGS,
  INITIAL_BANNERS,
  INITIAL_PAYOUTS,
  INITIAL_TRANSACTIONS,
  INITIAL_OPERATORS,
  INITIAL_TICKETS,
  INITIAL_CMS_PAGES,
  INITIAL_ADMIN_ROLES,
  AdminPermission,
  AdminRoleMember,
} from '../data/adminData';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import {
  AdminUsersSection,
  AdminApprovalsSection,
  AdminCatalogSection,
} from '../components/admin/AdminPeopleSection';
import {
  AdminOrdersSection,
  AdminFinanceSection,
  AdminMarketingSection,
} from '../components/admin/AdminOpsFinanceSection';
import {
  AdminRechargeSection,
  AdminSupportCmsSection,
  AdminRbacSection,
} from '../components/admin/AdminServicesRbacSection';

export const AdminPage: React.FC = () => {
  const { orders, advanceOrderStage, rechargeHistory, showToast } = useStore();

  const [activeTab, setActiveTab] = useState<AdminPermission>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [adminSignedIn, setAdminSignedIn] = useState(true);
  const [loginEmail, setLoginEmail] = useState('admin@vaarahi.in');
  const [loginPassword, setLoginPassword] = useState('••••••••');

  // Admin State
  const [customers, setCustomers] = useState(INITIAL_ADMIN_CUSTOMERS);
  const [applications, setApplications] = useState(INITIAL_PARTNER_APPLICATIONS);
  const [productApprovals, setProductApprovals] = useState(INITIAL_PRODUCT_APPROVALS);
  const [commissions, setCommissions] = useState(INITIAL_COMMISSIONS);
  const [deliverySettings, setDeliverySettings] = useState(INITIAL_DELIVERY_SETTINGS);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [operators, setOperators] = useState(INITIAL_OPERATORS);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [cmsPages, setCmsPages] = useState(INITIAL_CMS_PAGES);
  const [rbacMembers, setRbacMembers] = useState(INITIAL_ADMIN_ROLES);
  const [activeAdminId, setActiveAdminId] = useState(INITIAL_ADMIN_ROLES[0].id);

  const currentAdmin = rbacMembers.find((m) => m.id === activeAdminId) || rbacMembers[0];

  const pendingApprovalsCount = applications.filter((a) => a.status === 'Pending').length;
  const pendingProductCount = productApprovals.filter((p) => p.status === 'Pending').length;
  const pendingPayoutCount = payouts.filter((p) => p.status === 'Pending').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;

  const navItems: {
    id: AdminPermission;
    label: string;
    icon: React.ElementType;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'approvals', label: 'Vendor & Rider Approvals', icon: UserCheck, badge: pendingApprovalsCount },
    { id: 'catalog', label: 'Categories & Products', icon: Package, badge: pendingProductCount },
    { id: 'orders', label: 'Live Orders & Riders', icon: Truck },
    { id: 'finance', label: 'Payouts, Refunds & Rates', icon: Wallet, badge: pendingPayoutCount },
    { id: 'marketing', label: 'Coupons, Banners & Alerts', icon: Megaphone },
    { id: 'recharge', label: 'Recharge Management', icon: Smartphone },
    { id: 'support', label: 'Support, Feedback & CMS', icon: LifeBuoy, badge: openTicketsCount },
    { id: 'rbac', label: 'Role-Based Access', icon: Shield },
  ];

  const visibleNavItems = navItems.filter((item) =>
    currentAdmin.permissions.includes(item.id)
  );

  const handleSelectTab = (tab: AdminPermission) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const handleAdminLogout = () => {
    setMobileNavOpen(false);
    setAdminSignedIn(false);
    showToast('Logged out of Admin Panel', 'info');
  };

  if (!adminSignedIn) {
    return (
      <div className="flex-1 overflow-y-auto bg-gradient-to-br from-[#F8F7FC] via-[#F3EEFF] to-[#EDE5FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-md w-full p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <VarahiLogo size="md" />
            </div>
            <span className="inline-block bg-brand-900 text-gold-300 text-[11px] font-extrabold px-3 py-1 rounded-full">
              ADMIN PORTAL
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Sign In</h1>
            <p className="text-xs text-slate-500">
              Sign in with your administrator credentials to access the dashboard
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAdminSignedIn(true);
              setActiveTab('dashboard');
              showToast(`Welcome back, ${currentAdmin.name}!`);
            }}
            className="space-y-3.5"
          >
            <div className="flex items-center gap-2.5 border border-slate-200 focus-within:border-brand-600 rounded-xl px-3.5 py-2.5">
              <Mail className="w-4 h-4 text-brand-700 shrink-0" />
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Admin Email"
                className="flex-1 text-sm outline-none bg-transparent"
              />
            </div>

            <div className="flex items-center gap-2.5 border border-slate-200 focus-within:border-brand-600 rounded-xl px-3.5 py-2.5">
              <Lock className="w-4 h-4 text-brand-700 shrink-0" />
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="flex-1 text-sm outline-none bg-transparent"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3 rounded-xl shadow-md transition-colors"
            >
              Sign In to Admin Dashboard
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Quick Role Sign-In
            </p>
            <div className="grid grid-cols-2 gap-2">
              {rbacMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setActiveAdminId(m.id);
                    setActiveTab(m.permissions[0] || 'dashboard');
                    setAdminSignedIn(true);
                    showToast(`Signed in as ${m.name} (${m.role})`);
                  }}
                  className="text-left p-2.5 rounded-xl bg-brand-50/70 hover:bg-brand-100 border border-brand-100 transition-colors"
                >
                  <p className="text-xs font-extrabold text-brand-900 truncate">{m.role}</p>
                  <p className="text-[10px] text-slate-500 truncate">{m.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-brand-700">
              ← Back to Customer Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-hidden bg-[#F8F7FC] flex flex-col">
      {/* Fixed Admin Header */}
      <header className="shrink-0 bg-white border-b border-slate-100 z-30 shadow-header">
        <div className="w-full px-3 sm:px-6 h-16 sm:h-[76px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-brand-50"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/admin" className="flex items-center gap-2">
              <VarahiLogo size="sm" />
              <span className="hidden xs:inline-block bg-brand-900 text-gold-300 text-[11px] font-extrabold px-2.5 py-1 rounded-full">
                ADMIN PANEL
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Role Switcher to preview RBAC */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <Shield className="w-3.5 h-3.5 text-brand-700" />
              <select
                value={activeAdminId}
                onChange={(e) => {
                  const next = rbacMembers.find((m) => m.id === e.target.value);
                  setActiveAdminId(e.target.value);
                  if (next && !next.permissions.includes(activeTab)) {
                    setActiveTab(next.permissions[0] || 'dashboard');
                  }
                  showToast(`Switched view to ${next?.role}`, 'info');
                }}
                className="bg-transparent text-xs font-bold text-slate-800 outline-none"
              >
                {rbacMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('approvals')}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-brand-50"
              aria-label="Admin Alerts"
            >
              <Bell className="w-5 h-5" />
              {pendingApprovalsCount + pendingProductCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
              )}
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-3 py-2 rounded-xl border border-brand-200"
            >
              <span className="hidden sm:inline">Customer Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold px-3 py-2 rounded-xl border border-rose-200 transition-colors"
              aria-label="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar + Scrollable Content */}
      <div className="flex-1 overflow-hidden flex w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-100 flex-col justify-between p-4 overflow-y-auto">
          <nav className="space-y-1">
            {visibleNavItems.map((item) => {
              const active = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        active ? 'bg-gold-400 text-slate-950' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-2.5 mt-4">
            <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-100 text-xs space-y-1">
              <p className="font-extrabold text-brand-900">{currentAdmin.role}</p>
              <p className="text-[11px] text-slate-500 truncate">{currentAdmin.email}</p>
            </div>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="w-full inline-flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 rounded-xl border border-rose-100 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Scrollable Admin Workspace */}
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'dashboard' && (
            <AdminOverviewSection
              pendingApprovalsCount={pendingApprovalsCount}
              pendingProductCount={pendingProductCount}
              pendingPayoutCount={pendingPayoutCount}
              openTicketsCount={openTicketsCount}
              totalOrdersCount={orders.length}
              onNavigateTab={handleSelectTab}
            />
          )}

          {activeTab === 'users' && (
            <AdminUsersSection
              customers={customers}
              onToggleBlock={(id) => {
                setCustomers((prev) =>
                  prev.map((c) =>
                    c.id === id
                      ? { ...c, status: c.status === 'Active' ? 'Blocked' : 'Active' }
                      : c
                  )
                );
                showToast('Customer status updated');
              }}
              onCreditWallet={(id, amount) => {
                setCustomers((prev) =>
                  prev.map((c) =>
                    c.id === id ? { ...c, walletBalance: c.walletBalance + amount } : c
                  )
                );
                showToast(`Credited ₹${amount} bonus to customer wallet`);
              }}
            />
          )}

          {activeTab === 'approvals' && (
            <AdminApprovalsSection
              applications={applications}
              onUpdateApplication={(id, status) => {
                setApplications((prev) =>
                  prev.map((a) => (a.id === id ? { ...a, status } : a))
                );
                showToast(`Application ${id} marked ${status}`);
              }}
            />
          )}

          {activeTab === 'catalog' && (
            <AdminCatalogSection
              productApprovals={productApprovals}
              onUpdateProductApproval={(id, status) => {
                setProductApprovals((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, status } : p))
                );
                showToast(`Product submission marked ${status}`);
              }}
              onAddToast={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersSection
              orders={orders}
              onAdvanceStage={(orderId) => {
                advanceOrderStage(orderId);
                showToast(`Order #${orderId} advanced to next stage`);
              }}
              onAssignRider={(orderId, riderName) => {
                showToast(`Assigned ${riderName} to Order #${orderId}`);
              }}
            />
          )}

          {activeTab === 'finance' && (
            <AdminFinanceSection
              deliverySettings={deliverySettings}
              onSaveDeliverySettings={(next) => {
                setDeliverySettings(next);
                showToast('Delivery fee configuration saved');
              }}
              commissions={commissions}
              onUpdateCommission={(category, pct) => {
                setCommissions((prev) =>
                  prev.map((r) =>
                    r.category === category ? { ...r, commissionPercent: pct } : r
                  )
                );
                showToast(`Updated ${category} commission to ${pct}%`);
              }}
              payouts={payouts}
              onSettlePayout={(id) => {
                setPayouts((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, status: 'Settled' } : p))
                );
                showToast(`Payout ${id} settled`);
              }}
              transactions={transactions}
              onRefundTransaction={(id) => {
                setTransactions((prev) =>
                  prev.map((t) => (t.id === id ? { ...t, status: 'Refunded' } : t))
                );
                showToast(`Refund ${id} processed`);
              }}
            />
          )}

          {activeTab === 'marketing' && (
            <AdminMarketingSection
              banners={banners}
              onToggleBanner={(id) => {
                setBanners((prev) =>
                  prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b))
                );
                showToast('Homepage banner visibility updated');
              }}
              onAddToast={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'recharge' && (
            <AdminRechargeSection
              operators={operators}
              onToggleOperator={(id) => {
                setOperators((prev) =>
                  prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o))
                );
                showToast('Operator status updated');
              }}
              onUpdateOpCommission={(id, pct) => {
                setOperators((prev) =>
                  prev.map((o) => (o.id === id ? { ...o, commissionPercent: pct } : o))
                );
              }}
              rechargeTransactions={rechargeHistory}
            />
          )}

          {activeTab === 'support' && (
            <AdminSupportCmsSection
              tickets={tickets}
              onUpdateTicketStatus={(id, status) => {
                setTickets((prev) =>
                  prev.map((t) => (t.id === id ? { ...t, status } : t))
                );
                showToast(`Ticket #${id} updated to ${status}`);
              }}
              cmsPages={cmsPages}
              onSaveCmsPage={(slug, content) => {
                setCmsPages((prev) =>
                  prev.map((p) =>
                    p.slug === slug ? { ...p, content, lastUpdated: 'Just now' } : p
                  )
                );
                showToast('CMS page content saved');
              }}
            />
          )}

          {activeTab === 'rbac' && (
            <AdminRbacSection
              members={rbacMembers}
              onTogglePermission={(memberId, perm) => {
                setRbacMembers((prev) =>
                  prev.map((m) => {
                    if (m.id !== memberId) return m;
                    const exists = m.permissions.includes(perm);
                    return {
                      ...m,
                      permissions: exists
                        ? m.permissions.filter((p) => p !== perm)
                        : [...m.permissions, perm],
                    };
                  })
                );
                showToast('Role permissions updated');
              }}
              onAddMember={(name, email, role) => {
                const perms: AdminPermission[] =
                  role === 'Super Admin'
                    ? navItems.map((n) => n.id)
                    : role === 'Finance Lead'
                    ? ['dashboard', 'finance', 'recharge']
                    : ['dashboard', 'orders', 'approvals', 'support'];
                const newMember: AdminRoleMember = {
                  id: `ADM-0${rbacMembers.length + 1}`,
                  name,
                  email,
                  role,
                  active: true,
                  permissions: perms,
                };
                setRbacMembers((prev) => [...prev, newMember]);
                showToast(`Added ${name} (${role})`);
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full p-4 z-10 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-extrabold text-brand-900">VAARAHI Admin</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="space-y-1">
              {visibleNavItems.map((item) => {
                const active = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold ${
                      active ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-brand-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleAdminLogout}
                className="w-full inline-flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 rounded-xl"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
