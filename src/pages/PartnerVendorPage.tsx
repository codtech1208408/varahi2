import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Store,
  ChevronRight,
  ChevronDown,
  ShoppingCart,
  Package,
  TrendingUp,
  Wallet,
  Box,
  Tag,
  BarChart3,
  Home,
  ClipboardList,
  User,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { VarahiLogo } from '../components/common/VarahiLogo';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { VendorExtraModules } from './vendor/VendorModules';

type VendorTab =
  | 'home'
  | 'profile'
  | 'products'
  | 'orders'
  | 'inventory'
  | 'delivery'
  | 'finance'
  | 'customers'
  | 'marketing'
  | 'support'
  | 'reports'
  | 'settings';

export const PartnerVendorPage: React.FC = () => {
  const { orders: allOrders, user, showToast } = useStore();
  const [dbOrders, setDbOrders] = useState<typeof allOrders>([]);
  const ordersSource = dbOrders.length > 0 ? dbOrders : allOrders;
  const orders = ordersSource.filter((ord) => !['VH95258', 'VH48291', 'VH47904'].includes(ord.id));
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<VendorTab>('home');
  const [period, setPeriod] = useState<'Today' | 'This Week' | 'This Month'>('Today');
  const [walletBal, setWalletBal] = useState(0);

  const metrics = {
    Today: { sales: '₹0', orders: '0', earnings: '₹0' },
    'This Week': { sales: '₹3,12,400', orders: '198', earnings: '₹54,280' },
    'This Month': { sales: '₹12,84,900', orders: '814', earnings: '₹2,18,500' },
  }[period];

  const [dbVendor, setDbVendor] = useState<{
    id: string;
    businessName: string;
    category: string;
    location: string;
    logo?: string;
    fullName?: string;
    email?: string;
    mobile?: string;
    address?: string;
    pincode?: string;
    yearsExperience?: string;
    description?: string;
    gst?: string;
    pan?: string;
    aadhaar?: string;
  } | null>(null);

  const activeVendor = dbVendor || {
    id: '',
    businessName: user?.name || 'My Store',
    ownerName: user?.name || '',
    category: '',
    location: '',
  };

  const [vendorProducts, setVendorProducts] = useState<typeof PRODUCTS>([]);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'grocery',
    price: 999,
    originalPrice: 1299,
    stock: 20,
    deliveryFee: 0, gstFee: 0, image: '',
    isTrending: false as boolean | undefined,
    variants: [] as { label: string; price: number; originalPrice: number; stock: number }[],
    specs: [{ key: '', value: '' }] as { key: string; value: string }[],
  });

  const [allAdminCategories, setAllAdminCategories] = useState<{ slug: string; name: string }[]>([]);
  const [approvedExtraCats, setApprovedExtraCats] = useState<string[]>([]);
  const [foodBanner, setFoodBanner] = useState<string>('');
  const [selectedReqCats, setSelectedReqCats] = useState<string[]>([]);

  const vendorAllowedCategories = (() => {
    try {
      const catStr = (dbVendor as { category?: string } | null)?.category || '';
      const base = catStr
        ? String(catStr).split(',').map((s: string) => s.trim()).filter(Boolean)
        : [];
      const combined = Array.from(new Set([...base, ...approvedExtraCats]));
      if (allAdminCategories.length === 0) return [];
      return combined.filter((cat) =>
        allAdminCategories.some(
          (ac) =>
            ac.slug.toLowerCase() === cat.toLowerCase() ||
            ac.name.toLowerCase() === cat.toLowerCase()
        )
      );
    } catch {
      return [];
    }
  })();

  const myVendorProducts = vendorProducts.filter((p) => p.vendorId === activeVendor.id);

  useEffect(() => {
    const syncProducts = () => {
      fetch('/api/v1/store/varahi_vendor_products')
        .then((r) => r.json())
        .then((res) => {
          if (res?.ok && Array.isArray(res.value)) {
            setVendorProducts(res.value);
          }
        })
        .catch(() => {});
    };
    syncProducts();
    window.addEventListener('focus', syncProducts);
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setAllAdminCategories(res.value.filter((c: { enabled?: boolean }) => c.enabled !== false));
        }
      })
      .catch(() => {});
    return () => window.removeEventListener('focus', syncProducts);
  }, []);

  useEffect(() => {
    if (!activeVendor.id) return;
    Promise.all([
      fetch(`/api/v1/store/varahi_vendor_approved_categories_${activeVendor.id}`).then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_category_requests').then((r) => r.json()).catch(() => null),
    ]).then(([approvedRes, reqsRes]) => {
      const direct = approvedRes?.ok && Array.isArray(approvedRes.value) ? approvedRes.value : [];
      const reqApproved: string[] = [];
      if (reqsRes?.ok && Array.isArray(reqsRes.value)) {
        reqsRes.value.forEach((req: { vendorId?: string; vendorName?: string; status?: string; categories?: string[] }) => {
          if (
            req?.status === 'Approved' &&
            Array.isArray(req.categories) &&
            (req.vendorId === activeVendor.id ||
              (activeVendor.businessName &&
                (req.vendorName || '').toLowerCase() === activeVendor.businessName.toLowerCase()))
          ) {
            reqApproved.push(...req.categories);
          }
        });
      }
      setApprovedExtraCats(Array.from(new Set([...direct, ...reqApproved])));
    });
    fetch(`/api/v1/store/varahi_vendor_food_banner_${activeVendor.id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && typeof res.value === 'string') {
          setFoodBanner(res.value);
        } else {
          setFoodBanner('');
        }
      })
      .catch(() => {});
  }, [activeVendor.id]);

  useEffect(() => {
    fetch('/api/v1/onboarding/applications')
      .then((r) => r.json())
      .then((res) => {
        const apps = Array.isArray(res) ? res : Array.isArray(res?.applications) ? res.applications : [];
        if (apps.length > 0) {
          const email = (user?.email || localStorage.getItem('varahi_partner_email') || '').toLowerCase();
          const pName = (user?.name || localStorage.getItem('varahi_partner_name') || '').toLowerCase();
          const match =
            apps.find(
              (a: { role: string; payload?: { email?: string; businessName?: string; ownerName?: string; fullName?: string } }) =>
                a.role === 'vendor' &&
                ((email && (a.payload?.email || '').toLowerCase() === email) ||
                  (pName &&
                    ((a.payload?.businessName || '').toLowerCase() === pName ||
                      (a.payload?.ownerName || '').toLowerCase() === pName ||
                      (a.payload?.fullName || '').toLowerCase() === pName)))
            );
          if (match?.payload) {
            setDbVendor({
              id: match.id,
              businessName: match.payload.businessName || match.payload.fullName || user?.name || 'Vendor Store',
              category: match.payload.category || 'Grocery',
              location: [match.payload.city, match.payload.state].filter(Boolean).join(', ') || match.payload.location || 'India',
              logo: match.payload.businessLogo || match.payload.profilePhoto,
              fullName: match.payload.ownerName || match.payload.fullName,
              email: match.payload.email,
              mobile: match.payload.phone || match.payload.mobile,
              address: match.payload.address,
              pincode: match.payload.pincode,
              yearsExperience: match.payload.yearsExperience,
              description: match.payload.description,
              gst: match.payload.gst,
              pan: match.payload.pan,
              aadhaar: match.payload.aadhaar,
            });
          } else {
            fetch('/api/v1/store/varahi_admin_vendors')
              .then((r) => r.json())
              .then((vRes) => {
                if (vRes?.ok && Array.isArray(vRes.value)) {
                  const vMatch = vRes.value.find(
                    (v: { email?: string; businessName?: string; ownerName?: string }) =>
                      (email && (v.email || '').toLowerCase() === email) ||
                      (pName &&
                        ((v.businessName || '').toLowerCase() === pName ||
                          (v.ownerName || '').toLowerCase() === pName))
                  );
                  if (vMatch) {
                    setDbVendor({
                      id: vMatch.id || 'VND-LIVE',
                      businessName: vMatch.businessName || vMatch.ownerName || 'Vendor Store',
                      fullName: vMatch.ownerName,
                      category: vMatch.category || 'Grocery',
                      location: vMatch.location || 'India',
                      email: vMatch.email,
                      mobile: vMatch.mobile,
                    });
                    return;
                  }
                }
                if (localStorage.getItem('varahi_partner_name')) {
                  setDbVendor({
                    id: 'VND-LIVE',
                    businessName: localStorage.getItem('varahi_partner_name') || 'Vendor Store',
                    category: 'Grocery',
                    location: 'India',
                  });
                }
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, [user?.email, user?.name]);

  useEffect(() => {
    const syncOrders = () => {
      fetch('/api/v1/store/varahi_orders')
        .then((r) => r.json())
        .then((res) => {
          if (res?.ok && Array.isArray(res.value)) {
            setDbOrders(res.value);
          }
        })
        .catch(() => {});
    };
    syncOrders();
    window.addEventListener('focus', syncOrders);
    return () => window.removeEventListener('focus', syncOrders);
  }, []);

  const syncProductCache = (list: typeof PRODUCTS) => {
    try {
      const serialized = JSON.stringify(list);
      sessionStorage.setItem('varahi_products_cache', serialized);
      localStorage.setItem('varahi_products_cache', serialized);
    } catch {
      // ignore
    }
  };

  const upsertSingleProduct = async (product: (typeof PRODUCTS)[number], nextList: typeof PRODUCTS) => {
    setVendorProducts(nextList);
    syncProductCache(nextList);
    try {
      const r1 = await fetch('/api/v1/vendor/products/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product }),
      });
      if (!r1.ok) {
        showToast(`Failed to save product to DB (${r1.status})`, 'error');
      }
    } catch {
      showToast('Network error saving product to DB', 'error');
    }
  };

  const deleteSingleProduct = async (id: string, nextList: typeof PRODUCTS) => {
    setVendorProducts(nextList);
    syncProductCache(nextList);
    try {
      const r1 = await fetch(`/api/v1/vendor/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!r1.ok) {
        showToast(`Failed to delete product (${r1.status})`, 'error');
      }
    } catch {
      showToast('Network error deleting product', 'error');
    }
  };

  const navItems: { id: VendorTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'profile', label: 'My Business', icon: User },
    { id: 'products', label: 'Catalog Management', icon: Box },
    { id: 'orders', label: 'Orders & Bookings', icon: ClipboardList, badge: orders.length > 0 ? String(orders.length) : undefined },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'finance', label: 'Finance & Wallet', icon: Wallet },
  ];

  const handleWithdraw = () => {
    if (walletBal < 1000) {
      showToast('Minimum withdrawal amount is ₹1,000', 'info');
      return;
    }
    setWalletBal((b) => b - 5000);
    showToast('₹5,000 payout initiated to HDFC Bank •••• 4821');
  };

  return (
    <div className="flex-1 overflow-hidden bg-[#F8F7FC] flex flex-col">
      {/* Fixed Partner Header */}
      <header className="shrink-0 bg-white border-b border-slate-100 z-30 shadow-header">
        <div className="w-full px-4 sm:px-6 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/partner" className="p-1.5 -ml-1 rounded-xl hover:bg-slate-100 text-slate-700">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <VarahiLogo size="sm" />
              <span className="text-xs sm:text-sm font-bold text-slate-500">Partner</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-800 text-xs font-bold px-3 py-1.5 rounded-full border border-brand-100">
              <Store className="w-3.5 h-3.5" /> Vendor
            </span>
            <button
              type="button"
              onClick={() => showToast('5 new vendor order alerts', 'info')}
              className="relative p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Sidebar + Main Content */}
      <div className="flex-1 overflow-hidden flex w-full">
        {/* Fixed Desktop Left Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-100 flex-col justify-between p-4 overflow-y-auto">
          <div className="space-y-5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-brand-50 to-purple-50 border border-brand-100 flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=160&q=80"
                alt="Varahi Electronics"
                className="w-10 h-10 rounded-full object-cover border border-white shadow-sm"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">{activeVendor.businessName}</p>
                <p className="text-[11px] text-slate-500 truncate">ID: {activeVendor.id}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </span>
                    {item.badge && (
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
          </div>

          <div className="space-y-2">
            <Link
              to="/"
              className="block text-center text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 py-2.5 rounded-xl transition-colors"
            >
              ← Back to Customer Store
            </Link>
            <button
              type="button"
              onClick={() => {
                showToast('Logged out of Vendor Panel', 'info');
                navigate('/auth?view=partner&role=vendor');
              }}
              className="w-full text-center text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 py-2.5 rounded-xl transition-colors"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Independently Scrollable Main Panel */}
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
          {/* Store Banner + Period Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="bg-white rounded-2xl border border-slate-100 p-3.5 sm:px-5 sm:py-4 shadow-card flex items-center justify-between sm:min-w-[340px]">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=160&q=80"
                  alt="Varahi Electronics"
                  className="w-11 h-11 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm sm:text-base font-extrabold text-slate-900">
                      {activeVendor.businessName}
                    </h1>
                    <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500 capitalize">{vendorAllowedCategories.map((c) => c.replace(/-/g, ' ')).join(', ') || 'No active categories'} | ID: {activeVendor.id}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>

            <div className="inline-flex items-center relative self-start sm:self-center">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as typeof period)}
                className="appearance-none bg-white border border-slate-200 rounded-full pl-4 pr-9 py-2 text-xs font-bold text-slate-700 outline-none shadow-sm"
              >
                <option>Today</option>
                <option>This Week</option>
                <option>This Month</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-3 pointer-events-none" />
            </div>
          </div>

          {activeTab === 'home' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
              {/* Left 7 Cols: KPIs + Wallet + Quick Actions */}
              <div className="xl:col-span-7 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500 mx-auto mb-1.5" />
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      {metrics.sales}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Sales</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <Package className="w-5 h-5 sm:w-6 sm:h-6 text-brand-700 mx-auto mb-1.5" />
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      {metrics.orders}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Orders</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card text-center">
                    <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500 mx-auto mb-1.5" />
                    <p className="text-base sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                      {metrics.earnings}
                    </p>
                    <p className="text-[10.5px] sm:text-xs text-slate-500 font-medium leading-tight">
                      Earnings (Net)
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-r from-[#EFEAFF] to-[#F6F3FF] border border-brand-100 p-4 sm:p-6 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                      <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Wallet Balance</p>
                      <p className="text-xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                        ₹{walletBal.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleWithdraw}
                    className="bg-white hover:bg-brand-700 hover:text-white text-brand-800 font-bold text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-full border border-brand-200 shadow-sm transition-colors"
                  >
                    Withdraw
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="relative bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card text-center hover:border-brand-200 transition-colors"
                  >
                    <span className="absolute top-2.5 right-3 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                      5
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                      New Orders
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card text-center hover:border-brand-200 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-2">
                      <Box className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                      Manage Products
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => showToast('Active vendor promo: VARAHI50', 'info')}
                    className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card text-center hover:border-brand-200 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-2">
                      <Tag className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                      Offers &amp; Discounts
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => showToast('Sales report exported for ' + period, 'info')}
                    className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card text-center hover:border-brand-200 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800">Reports</span>
                  </button>
                </div>
              </div>

              {/* Right 5 Cols: Recent Orders */}
              <div className="xl:col-span-5 bg-white lg:rounded-3xl lg:border lg:border-slate-100 lg:p-6 lg:shadow-card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-brand-700"
                  >
                    View All &gt;
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: 'VH48291',
                      meta: '2 items • ₹1,999',
                      time: 'Just now',
                      status: 'New Order',
                      statusClass: 'bg-emerald-50 text-emerald-700',
                      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=120&q=80',
                    },
                    {
                      id: 'VH48284',
                      meta: '1 item • ₹18,999',
                      time: '18 mins ago',
                      status: 'Packed',
                      statusClass: 'bg-brand-50 text-brand-700',
                      img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=120&q=80',
                    },
                    {
                      id: 'VH48270',
                      meta: '1 item • ₹2,799',
                      time: '1 hr ago',
                      status: 'Dispatched',
                      statusClass: 'bg-amber-50 text-amber-700',
                      img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=120&q=80',
                    },
                  ].map((o, idx) => (
                    <div
                      key={o.id}
                      className={`bg-white lg:bg-slate-50/70 rounded-2xl border border-slate-100 p-3.5 shadow-card lg:shadow-none flex items-center justify-between gap-3 ${
                        idx > 0 ? 'hidden lg:flex' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={o.img}
                          alt={o.id}
                          className="w-11 h-11 rounded-xl object-cover bg-slate-100"
                        />
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                            Order #{o.id}
                          </p>
                          <p className="text-[11px] text-slate-500">{o.meta}</p>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-[10px] text-slate-400">{o.time}</p>
                        <span
                          className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${o.statusClass}`}
                        >
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Manage Store Products ({myVendorProducts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProdId(null);
                    setProdForm({
                      name: '',
                      category: vendorAllowedCategories[0] || 'groceries',
                      price: 999,
                      originalPrice: 1299,
                      stock: 20,
                      deliveryFee: 0, gstFee: 0, image: '',
                      isTrending: false,
                      variants: [],
                      specs: [{ key: '', value: '' }],
                    });
                    setProdModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myVendorProducts.map((p) => (
                  <div
                    key={p.id}
                    className="border border-slate-100 rounded-2xl p-4 flex items-center gap-3"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs font-bold text-brand-700 mt-0.5">
                        ₹{p.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        Stock: {p.stock} units
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProdId(p.id);
                            setProdForm({
                              name: p.name,
                              category: p.category || vendorAllowedCategories[0] || 'groceries',
                              price: p.price,
                              originalPrice: p.originalPrice || p.price,
                              stock: p.stock,
                              deliveryFee: p.deliveryFee || 0, gstFee: p.gstFee || 0, image: p.images[0] || '',
                              isTrending: Boolean((p as { isTrending?: boolean }).isTrending),
                              variants: (p.variants || []).map((v) => ({
                                label: v.label,
                                price: v.price,
                                originalPrice: v.originalPrice || v.price,
                                stock: v.stock,
                              })),
                              specs: (() => {
                                const sp = (p as { specs?: Record<string, string> }).specs;
                                return sp && Object.keys(sp).length > 0
                                  ? Object.entries(sp).map(([key, value]) => ({ key, value: String(value) }))
                                  : [{ key: '', value: '' }];
                              })(),
                            });
                            setProdModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-brand-700 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteSingleProduct(p.id, vendorProducts.filter((x) => x.id !== p.id));
                            showToast(`Removed "${p.name}"`, 'info');
                          }}
                          className="text-[11px] font-bold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {prodModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const img =
                        prodForm.image ||
                        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80';
                      if (editingProdId) {
                        const existing = vendorProducts.find((x) => x.id === editingProdId);
                        if (existing) {
                          const updatedProd = {
                            ...existing,
                            name: prodForm.name,
                            vendorName: activeVendor.businessName,
                            vendorId: activeVendor.id,
                            category: (prodForm.category || existing.category).toLowerCase().replace('groceries', 'grocery') as typeof existing.category,
                            price: prodForm.price,
                            originalPrice: Math.max(prodForm.originalPrice || existing.originalPrice, prodForm.price),
                            stock: prodForm.stock,
                            deliveryFee: prodForm.deliveryFee || 0,
                            gstFee: prodForm.gstFee || 0,
                            isTrending: Boolean((prodForm as { isTrending?: boolean }).isTrending),
                            images: [img],
                            variants: undefined,
                            specs: Object.fromEntries(
                              prodForm.specs
                                .filter((s) => s.key.trim())
                                .map((s) => [s.key.trim(), s.value.trim()])
                            ),
                          };
                          upsertSingleProduct(
                            updatedProd,
                            vendorProducts.map((x) => (x.id === editingProdId ? updatedProd : x))
                          );
                        }
                        showToast(`Updated "${prodForm.name}"`, 'success');
                      } else {
                        const base = vendorProducts[0] || PRODUCTS[0] || {
                          id: '',
                          name: '',
                          category: 'grocery',
                          subcategory: 'General',
                          brand: activeVendor.businessName,
                          vendorId: activeVendor.id,
                          vendorName: activeVendor.businessName,
                          price: 0,
                          originalPrice: 0,
                          rating: 4.7,
                          reviewCount: 0,
                          images: [],
                          description: '',
                          highlights: ['Verified Seller', 'Fast Delivery'],
                          stock: 20,
                          isPopular: true,
                          deliveryEta: 'Same Day Delivery',
                          tags: [],
                          reviews: [],
                        };
                        const newProd = {
                          ...base,
                          id: `vnd-prod-${Date.now()}`,
                          name: prodForm.name,
                          vendorName: activeVendor.businessName,
                          vendorId: activeVendor.id,
                          category: (prodForm.category || 'grocery').toLowerCase().replace('groceries', 'grocery') as typeof base.category,
                          price: prodForm.price,
                          originalPrice: Math.max(prodForm.originalPrice || prodForm.price, prodForm.price),
                          stock: prodForm.stock,
                          deliveryFee: prodForm.deliveryFee || 0,
                          gstFee: prodForm.gstFee || 0,
                          isTrending: Boolean((prodForm as { isTrending?: boolean }).isTrending),
                          images: [img],
                          variants: undefined,
                          specs: Object.fromEntries(
                            prodForm.specs
                              .filter((s) => s.key.trim())
                              .map((s) => [s.key.trim(), s.value.trim()])
                          ),
                        };
                        upsertSingleProduct(newProd, [newProd, ...vendorProducts]);
                        showToast(`Added "${prodForm.name}"`, 'success');
                      }
                      setProdModalOpen(false);
                    }}
                    className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-3.5 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-slate-900">
                        {editingProdId ? 'Edit Product' : 'Add New Product'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setProdModalOpen(false)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Close
                      </button>
                    </div>
                    <input
                      required
                      placeholder="Product Name *"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
                    />
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Category *</label>
                      <select
                        value={
                          vendorAllowedCategories.find(
                            (c) => c.toLowerCase() === (prodForm.category || '').toLowerCase()
                          ) || prodForm.category
                        }
                        onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50"
                      >
                        {vendorAllowedCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">MRP Price (₹) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          placeholder="MRP"
                          value={prodForm.originalPrice}
                          onChange={(e) => setProdForm({ ...prodForm, originalPrice: Number(e.target.value) })}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">Discount Price (₹) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          placeholder="Selling Price"
                          value={prodForm.price}
                          onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">Stock Qty *</label>
                        <input
                          type="number"
                          required
                          min={0}
                          placeholder="Stock"
                          value={prodForm.stock}
                          onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">Delivery Fee (₹, optional)</label>
                        <input
                          type="number"
                          min={0}
                          placeholder="0 (Free if empty)"
                          value={prodForm.deliveryFee || ''}
                          onChange={(e) => setProdForm({ ...prodForm, deliveryFee: Number(e.target.value) || 0 })}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">GST (₹, optional)</label>
                        <input
                          type="number"
                          min={0}
                          placeholder="0 (No GST if empty)"
                          value={prodForm.gstFee || ''}
                          onChange={(e) => setProdForm({ ...prodForm, gstFee: Number(e.target.value) || 0 })}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    {/* Quantity / Weight / Volume Variants */}
                    <div className="border border-slate-200 rounded-2xl p-3 space-y-2 bg-slate-50/60">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Quantity / Pack Variants (e.g. 1 kg, 2 kg, 500 ml, 1 Liter)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProdForm((prev) => ({
                              ...prev,
                              variants: [...prev.variants, { label: '', price: 0, originalPrice: 0, stock: prev.stock }],
                            }))
                          }
                          className="text-xs font-bold text-brand-700 hover:underline"
                        >
                          + Add Variant
                        </button>
                      </div>
                      {prodForm.variants.map((v, idx) => (
                        <div key={idx} className="grid grid-cols-4 gap-2 items-center">
                          <input
                            placeholder="e.g. 1 kg / 500 ml"
                            value={v.label}
                            onChange={(e) => {
                              const next = [...prodForm.variants];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setProdForm({ ...prodForm, variants: next });
                            }}
                            className="col-span-2 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                          />
                          <input
                            type="number"
                            placeholder="MRP ₹"
                            value={v.originalPrice || ''}
                            onChange={(e) => {
                              const next = [...prodForm.variants];
                              next[idx] = { ...next[idx], originalPrice: Number(e.target.value) };
                              setProdForm({ ...prodForm, variants: next });
                            }}
                            className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              placeholder="Price ₹"
                              value={v.price || ''}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = { ...next[idx], price: Number(e.target.value) };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProdForm({
                                  ...prodForm,
                                  variants: prodForm.variants.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-rose-500 font-bold text-xs px-1"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Mandatory Product Specifications */}
                    <div className="border border-slate-200 rounded-2xl p-3 space-y-2 bg-slate-50/60">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Product Specifications * (Mandatory, Min 1)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProdForm((prev) => ({
                              ...prev,
                              specs: [...prev.specs, { key: '', value: '' }],
                            }))
                          }
                          className="text-xs font-bold text-brand-700 hover:underline"
                        >
                          + Add Spec
                        </button>
                      </div>
                      {prodForm.specs.map((s, idx) => (
                        <div key={idx} className="grid grid-cols-2 gap-2 items-center">
                          <input
                            required
                            placeholder="Spec Name (e.g. RAM, Brand)"
                            value={s.key}
                            onChange={(e) => {
                              const next = [...prodForm.specs];
                              next[idx] = { ...next[idx], key: e.target.value };
                              setProdForm({ ...prodForm, specs: next });
                            }}
                            className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              required
                              placeholder="Value (e.g. 8GB, Tata)"
                              value={s.value}
                              onChange={(e) => {
                                const next = [...prodForm.specs];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setProdForm({ ...prodForm, specs: next });
                              }}
                              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                            />
                            {prodForm.specs.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setProdForm({
                                    ...prodForm,
                                    specs: prodForm.specs.filter((_, i) => i !== idx),
                                  })
                                }
                                className="text-rose-500 font-bold text-xs px-1"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Product Description</label>
                      <textarea
                        rows={3}
                        placeholder="Describe your product (features, usage, ingredients, warranty...)"
                        value={(prodForm as { description?: string }).description || ''}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value } as typeof prodForm)}
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs bg-white outline-none focus:border-brand-600"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-brand-200 bg-brand-50/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean((prodForm as { isTrending?: boolean }).isTrending)}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, isTrending: e.target.checked } as typeof prodForm)
                        }
                        className="w-4 h-4 accent-brand-700 rounded"
                      />
                      <span className="text-xs font-extrabold text-brand-900">
                        Show in Home Page Best Sellers
                      </span>
                    </label>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Product Image</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result !== 'string') return;
                            const imgEl = new Image();
                            imgEl.onload = () => {
                              const maxW = 600;
                              const scale = Math.min(1, maxW / imgEl.width);
                              const canvas = document.createElement('canvas');
                              canvas.width = Math.round(imgEl.width * scale);
                              canvas.height = Math.round(imgEl.height * scale);
                              const ctx = canvas.getContext('2d');
                              if (ctx) {
                                ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);
                                setProdForm((prev) => ({
                                  ...prev,
                                  image: canvas.toDataURL('image/jpeg', 0.72),
                                }));
                              } else {
                                setProdForm((prev) => ({ ...prev, image: reader.result as string }));
                              }
                            };
                            imgEl.src = reader.result;
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-50 file:text-brand-700 file:font-bold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl"
                    >
                      {editingProdId ? 'Save Changes' : 'Create Product'}
                    </button>
                  </form>
                </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Vendor Orders Queue</h2>
              {orders.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm font-semibold">
                  No orders yet. New customer orders will appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const extOrd = ord as typeof ord & {
                      vendorStatus?: string;
                      pickupOtp?: string;
                      deliveryOtp?: string;
                    };
                    const vStatus = extOrd.vendorStatus || 'Placed';
                    const workflowSteps = [
                      { key: 'Placed', label: 'New Order Received' },
                      { key: 'Accepted', label: 'Vendor Accepts Order' },
                      { key: 'Processing', label: 'Processing' },
                      { key: 'Packed / Ready', label: 'Packed / Ready' },
                      { key: 'Out for Delivery', label: 'Dispatched' },
                      { key: 'Delivered', label: 'Delivered / Completed' },
                    ];
                    const currentIdx = Math.max(
                      0,
                      workflowSteps.findIndex((s) =>
                        s.key === vStatus ||
                        (vStatus === 'Confirmed' && s.key === 'Accepted') ||
                        (vStatus === 'Preparing' && s.key === 'Processing') ||
                        (vStatus === 'Rider Assigned' && s.key === 'Out for Delivery') ||
                        (vStatus === 'Picked Up' && s.key === 'Out for Delivery')
                      )
                    );
                    const nextStatus =
                      vStatus === 'Placed'
                        ? 'Accepted'
                        : vStatus === 'Accepted' || vStatus === 'Confirmed'
                        ? 'Processing'
                        : vStatus === 'Processing' || vStatus === 'Preparing'
                        ? 'Packed / Ready'
                        : vStatus === 'Packed / Ready'
                        ? 'Out for Delivery'
                        : null;
                    const nextLabel =
                      nextStatus === 'Accepted'
                        ? 'Accept Order'
                        : nextStatus === 'Processing'
                        ? 'Start Processing'
                        : nextStatus === 'Packed / Ready'
                        ? 'Mark Packed / Ready'
                        : nextStatus === 'Out for Delivery'
                        ? 'Dispatch (Alert Riders)'
                        : vStatus === 'Delivered'
                        ? 'Delivered / Completed'
                        : vStatus;

                    const handleAdvanceStatus = async () => {
                      if (!nextStatus) return;
                      const updated = ordersSource.map((o) =>
                        o.id === ord.id ? { ...o, vendorStatus: nextStatus } : o
                      );
                      setDbOrders(updated);
                      await fetch('/api/v1/store/varahi_orders', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ value: updated }),
                      }).catch(() => {});
                      showToast(
                        nextStatus === 'Out for Delivery'
                          ? `Order #${ord.id} Dispatched — nearest riders alerted!`
                          : `Order #${ord.id} marked as ${nextStatus}`,
                        'success'
                      );
                    };

                    return (
                      <div
                        key={ord.id}
                        className="border border-slate-100 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-extrabold text-slate-900">Order #{ord.id}</p>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                                {vStatus}
                              </span>
                              {extOrd.pickupOtp && (
                                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                  Pickup OTP: {extOrd.pickupOtp}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              Customer: {user?.name || ord.address?.fullName || 'Customer'} • {ord.address?.city || ''} • ₹{ord.total.toLocaleString('en-IN')} ({ord.paymentMethod})
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {vStatus === 'Packed / Ready' && (
                              <button
                                type="button"
                                onClick={handleAdvanceStatus}
                                className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl shadow-sm transition-colors"
                              >
                                Send Order to Rider
                              </button>
                            )}
                            <select
                              value={vStatus}
                            onChange={async (e) => {
                              const chosen = e.target.value;
                              const updated = ordersSource.map((o) =>
                                o.id === ord.id ? { ...o, vendorStatus: chosen } : o
                              );
                              setDbOrders(updated);
                              await fetch('/api/v1/store/varahi_orders', {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ value: updated }),
                              }).catch(() => {});
                              showToast(
                                chosen === 'Out for Delivery'
                                  ? `Order #${ord.id} Dispatched — nearest riders alerted!`
                                  : `Order #${ord.id} updated to ${chosen}`,
                                'success'
                              );
                            }}
                            className="border border-brand-200 bg-brand-50 text-brand-900 text-xs font-bold px-3.5 py-2 rounded-xl outline-none"
                          >
                            {workflowSteps.map((st, idx) => (
                              <option key={st.key} value={st.key} disabled={idx <= currentIdx}>
                                {idx <= currentIdx ? `✓ ${st.label}` : st.label}
                              </option>
                            ))}
                          </select>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="space-y-3">
                {([] as string[]).map((oid, idx) => (
                  <div
                    key={oid}
                    className="p-4 rounded-2xl border border-slate-100 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-extrabold text-sm text-slate-900">Order #{oid}</p>
                      <p className="text-xs text-slate-500">
                        Customer: Arjun Menon • Thrissur
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast(`Order #${oid} marked Ready for Pickup`)}
                      className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
                    >
                      {idx === 0 ? 'Accept Order' : 'Mark Ready'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {false && activeTab === ('wallet' as VendorTab) && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4 max-w-2xl">
              <h2 className="text-lg font-extrabold text-slate-900">Vendor Payout Wallet</h2>
              <div className="rounded-2xl bg-gradient-to-r from-[#EFEAFF] to-[#F6F3FF] border border-brand-100 p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600">Available Settlement Balance</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    ₹{walletBal.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleWithdraw}
                  className="bg-brand-700 text-white font-bold text-xs px-5 py-2.5 rounded-full"
                >
                  Withdraw ₹5,000
                </button>
              </div>
            </div>
          )}

          <VendorExtraModules
            section={activeTab}
            products={vendorProducts}
            orders={orders}
            walletBal={walletBal}
            onWithdraw={handleWithdraw}
            showToast={showToast}
            onUpdateStock={(id, stock) => {
              const target = vendorProducts.find((p) => p.id === id);
              if (target) {
                upsertSingleProduct(
                  { ...target, stock },
                  vendorProducts.map((p) => (p.id === id ? { ...p, stock } : p))
                );
              }
            }}
            onEditProduct={(p) => {
              setEditingProdId(p.id);
              setProdForm({
                name: p.name,
                category: p.category,
                price: p.price,
                originalPrice: p.originalPrice,
                stock: p.stock,
                deliveryFee: p.deliveryFee || 0, gstFee: p.gstFee || 0, image: p.images[0] || '',
                isTrending: Boolean((p as { isTrending?: boolean }).isTrending),
                variants: (p.variants || []).map((v) => ({
                  label: v.label,
                  price: v.price,
                  originalPrice: v.originalPrice,
                  stock: v.stock,
                })),
                specs:
                  p.specs && Object.keys(p.specs).length > 0
                    ? Object.entries(p.specs).map(([key, value]) => ({ key, value: String(value) }))
                    : [{ key: '', value: '' }],
              });
              setProdModalOpen(true);
            }}
            onDeleteProduct={(id) => {
              deleteSingleProduct(id, vendorProducts.filter((x) => x.id !== id));
              showToast('Product deleted', 'info');
            }}
            onAddProduct={() => {
              setEditingProdId(null);
              setProdForm({
                name: '',
                category: vendorAllowedCategories[0] || 'grocery',
                price: 999,
                originalPrice: 1299,
                stock: 20,
                deliveryFee: 0, gstFee: 0, image: '',
                isTrending: false,
                variants: [],
                specs: [{ key: '', value: '' }],
              });
              setProdModalOpen(true);
            }}
          />

          {activeTab === 'profile' && (
            <div className="space-y-4 max-w-2xl">
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">Store Profile &amp; Onboarding</h2>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Admin Approved
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <div><strong>Store Name:</strong> {activeVendor.businessName}</div>
                  <div><strong>Vendor ID:</strong> {activeVendor.id}</div>
                  <div>
                    <strong>Owner Name:</strong>{' '}
                    {dbVendor?.fullName || (activeVendor as { ownerName?: string }).ownerName || '—'}
                  </div>
                  {dbVendor?.email && <div><strong>Email:</strong> {dbVendor.email}</div>}
                  {dbVendor?.mobile && <div><strong>Mobile:</strong> {dbVendor.mobile}</div>}
                  {dbVendor?.yearsExperience && <div><strong>Experience:</strong> {dbVendor.yearsExperience} yrs</div>}
                  <div className="sm:col-span-2">
                    <strong>Location:</strong> {dbVendor?.address ? `${dbVendor.address}, ` : ''}{activeVendor.location}{dbVendor?.pincode ? ` - ${dbVendor.pincode}` : ''}
                  </div>
                  {dbVendor?.description && (
                    <div className="sm:col-span-2"><strong>About Store:</strong> {dbVendor.description}</div>
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Approved Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {vendorAllowedCategories.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-800 border border-brand-200 capitalize"
                      >
                        {cat.replace(/-/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">GST Certificate</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">
                      {dbVendor?.gst ? `Verified • ${dbVendor.gst}` : 'Verified'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">Trade / FSSAI Licence</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">Uploaded &amp; Approved</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-800">Owner ID Proof</p>
                    <p className="text-emerald-700 font-semibold mt-0.5">Verified</p>
                  </div>
                </div>
              </div>

              {vendorAllowedCategories.some((c) => /food|restaurant/i.test(c)) && (
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Food / Restaurant Cover Photo</h3>
                      <p className="text-xs text-slate-500">
                        Displayed on your restaurant card in the Food section (separate from your general Store Logo).
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {foodBanner && (
                      <img
                        src={foodBanner}
                        alt="Food Cover"
                        className="w-36 h-24 rounded-2xl object-cover border border-slate-200"
                      />
                    )}
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold shadow">
                      {foodBanner ? 'Change Food Cover Photo' : 'Upload Food Cover Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file || !activeVendor.id) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const dataUrl = String(reader.result || '');
                            setFoodBanner(dataUrl);
                            fetch(`/api/v1/store/varahi_vendor_food_banner_${activeVendor.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ value: dataUrl }),
                            })
                              .then(() => showToast('Food cover photo saved!'))
                              .catch(() => {});
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
                <h3 className="text-base font-extrabold text-slate-900">Request Additional Categories</h3>
                <p className="text-xs text-slate-500">
                  Select new categories created by Admin to add to your store. Once Admin approves, they will appear in your Add Product dropdown.
                </p>
                <div className="flex flex-wrap gap-2">
                  {allAdminCategories.map((c) => {
                    const already = vendorAllowedCategories.some((x) => x.toLowerCase() === c.slug.toLowerCase() || x.toLowerCase() === c.name.toLowerCase());
                    const selected = selectedReqCats.includes(c.slug);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        disabled={already}
                        onClick={() =>
                          setSelectedReqCats((prev) =>
                            selected ? prev.filter((x) => x !== c.slug) : [...prev, c.slug]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                          already
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
                            : selected
                            ? 'bg-brand-700 text-white border-brand-700'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-400'
                        }`}
                      >
                        {already ? `✓ ${c.name} (Active)` : selected ? `✓ ${c.name}` : `+ ${c.name}`}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (selectedReqCats.length === 0) {
                      showToast('Select at least 1 new category to request', 'error');
                      return;
                    }
                    try {
                      const existingRes = await fetch('/api/v1/store/varahi_category_requests').then((r) => r.json());
                      const existing = Array.isArray(existingRes?.value) ? existingRes.value : [];
                      const next = [
                        {
                          id: `CREQ-${Date.now()}`,
                          vendorId: activeVendor.id,
                          vendorName: activeVendor.businessName,
                          categories: selectedReqCats,
                          status: 'Pending',
                          requestedAt: new Date().toLocaleString('en-IN'),
                        },
                        ...existing,
                      ];
                      await fetch('/api/v1/store/varahi_category_requests', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ value: next }),
                      });
                      setSelectedReqCats([]);
                      showToast('Category request sent to Admin for approval!', 'success');
                    } catch {
                      showToast('Failed to send category request', 'error');
                    }
                  }}
                  className="bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
                >
                  Request Admin Approval
                </button>
              </div>
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Offers, Reports &amp; Support</h3>
                  <p className="text-xs text-slate-500">Manage store discounts, sales reports, and partner helpdesk</p>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Partner support ticket opened. Team will respond in 15 mins.', 'info')}
                  className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Contact Partner Support
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Fixed Mobile-Only Bottom Nav */}
      <nav className="lg:hidden shrink-0 bg-white border-t border-slate-200 px-3 py-1.5 flex items-center justify-around z-30">
        {navItems.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold ${
                active ? 'text-brand-800 font-bold' : 'text-slate-500'
              }`}
            >
              <tab.icon className={`w-5 h-5 ${active ? 'fill-brand-700 text-brand-700' : ''}`} />
              <span>{tab.id === 'home' ? 'Home' : tab.id === 'profile' ? 'Profile' : tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
