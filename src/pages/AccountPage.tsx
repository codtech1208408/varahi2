import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  User,
  Edit3,
  Package,
  Heart,
  MapPin,
  Wallet,
  Smartphone,
  ReceiptIndianRupee,
  Tag,
  Bell,
  HelpCircle,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { getLiveCoupons } from '../data/vendors';
import { Order } from '../types';

type AccountTab =
  | 'profile'
  | 'edit-profile'
  | 'orders'
  | 'wishlist'
  | 'addresses'
  | 'wallet'
  | 'recharges'
  | 'bills'
  | 'coupons'
  | 'notifications'
  | 'support';

const MENU_ITEMS: { id: AccountTab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'edit-profile', label: 'Edit Profile', icon: Edit3 },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'recharges', label: 'Recharge History', icon: Smartphone },
  { id: 'bills', label: 'Bill Payment History', icon: ReceiptIndianRupee },
  { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
];

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    updateProfile,
    logoutUser,
    orders,
    wishlist,
    toggleWishlist,
    addToCart,
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
    walletBalance,
    walletTransactions,
    addWalletMoney,
    rechargeHistory,
    notifications,
    markAllNotificationsRead,
    showToast,
  } = useStore();

  const initialTab = (searchParams.get('tab') as AccountTab) || 'profile';
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Arjun Menon',
    email: user?.email || 'arjun.menon@varahi.in',
    phone: user?.phone || '+91 98470 55120',
  });

  // Wallet top-up
  const [topUpAmount, setTopUpAmount] = useState('500');

  // New Address state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home' as 'Home' | 'Work' | 'Other',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: 'Thrissur',
    state: 'Kerala',
    pincode: '',
  });

  // Support ticket
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab') as AccountTab;
    if (t && MENU_ITEMS.some((m) => m.id === t)) setActiveTab(t);
  }, [searchParams]);

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center">
        <div className="bg-white rounded-3xl border border-slate-100 p-10 shadow-card space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in to Access Your Account</h1>
          <p className="text-sm text-slate-500">
            View your orders, wallet balance, saved addresses, recharge history, and exclusive coupons.
          </p>
          <Link
            to="/auth"
            className="inline-block bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm px-7 py-3 rounded-xl"
          >
            Login / Register
          </Link>
        </div>
      </div>
    );
  }

  const wishlistedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));
  const mobileRecharges = rechargeHistory.filter(
    (r) => r.type === 'Mobile Prepaid' || r.type === 'Mobile Postpaid' || r.type === 'DTH'
  );
  const utilityBills = rechargeHistory.filter(
    (r) => r.type === 'Electricity' || r.type === 'Broadband' || r.type === 'Water' || r.type === 'Gas' || r.type === 'FASTag'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-3xl border border-slate-100 p-4 shadow-card space-y-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-brand-900 to-brand-700 text-white flex items-center gap-3">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-gold-400"
            />
            <div className="min-w-0">
              <p className="font-extrabold text-sm truncate">{user?.name}</p>
              <p className="text-[11px] text-brand-200 truncate">{user?.phone}</p>
              <span className="inline-block mt-1 text-[10px] font-extrabold bg-gold-400 text-slate-950 px-2 py-0.5 rounded-full">
                {user?.membershipTier}
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  navigate('/');
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-card min-h-[520px]">
          {/* MY PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
                  <p className="text-sm text-slate-500">Customer ID: {user?.id} • Member since {user?.joinedDate}</p>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('edit-profile')}
                  className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-4 py-2.5 rounded-xl"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100">
                  <p className="text-xs font-semibold text-slate-500">Total Orders</p>
                  <p className="text-2xl font-extrabold text-brand-900 mt-1">{orders.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <p className="text-xs font-semibold text-slate-500">VARAHI Wallet</p>
                  <p className="text-2xl font-extrabold text-amber-800 mt-1 tabular-nums">
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100">
                  <p className="text-xs font-semibold text-slate-500">Saved Wishlist</p>
                  <p className="text-2xl font-extrabold text-rose-700 mt-1">{wishlist.length}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Full Name</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{user?.name}</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Email Address</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{user?.email}</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Mobile Number</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{user?.phone}</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Membership Tier</p>
                  <p className="text-sm font-bold text-brand-700 mt-1">{user?.membershipTier}</p>
                </div>
              </div>
            </div>
          )}

          {/* EDIT PROFILE */}
          {activeTab === 'edit-profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile(profileForm);
                switchTab('profile');
              }}
              className="max-w-lg space-y-5"
            >
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Edit Profile</h1>
                <p className="text-sm text-slate-500">Keep your contact details up to date</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm px-6 py-3 rounded-xl"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <h1 className="text-2xl font-extrabold text-slate-900">My Orders ({orders.length})</h1>
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 hover:border-brand-200 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <p className="font-extrabold text-slate-900">Order #{order.id}</p>
                        <p className="text-xs text-slate-500">{order.createdAt}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold bg-brand-50 text-brand-800 px-3 py-1 rounded-full">
                          {order.estimatedDelivery}
                        </span>
                        <span className="font-extrabold text-slate-900 text-sm tabular-nums">
                          ₹{order.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        {order.items.slice(0, 2).map((i) => (
                          <span key={i.id} className="bg-slate-100 px-2.5 py-1 rounded-lg font-medium">
                            {i.name} × {i.quantity}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl"
                        >
                          Order Details
                        </button>
                        <Link
                          to={`/track-order/${order.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-brand-700 text-white px-3.5 py-2 rounded-xl"
                        >
                          <Truck className="w-3.5 h-3.5" /> Track
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-5">
              <h1 className="text-2xl font-extrabold text-slate-900">
                Saved Wishlist ({wishlistedProducts.length})
              </h1>
              {wishlistedProducts.length === 0 ? (
                <p className="text-sm text-slate-500">No items saved in your wishlist yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="border border-slate-200 rounded-2xl p-4 flex items-center gap-4"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <Link to={`/product/${p.id}`} className="font-bold text-sm text-slate-900 line-clamp-1">
                          {p.name}
                        </Link>
                        <p className="text-sm font-extrabold text-brand-800 mt-0.5">
                          ₹{p.price.toLocaleString('en-IN')}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemType: 'product',
                                productId: p.id,
                                name: p.name,
                                image: p.images[0],
                                price: p.price,
                                originalPrice: p.originalPrice,
                                vendorId: p.vendorId,
                                vendorName: p.vendorName,
                                category: p.category,
                              })
                            }
                            className="text-[11px] font-bold bg-brand-700 text-white px-3 py-1 rounded-lg"
                          >
                            Add to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="text-[11px] font-bold text-rose-600 px-2 py-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-900">Saved Addresses</h1>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((v) => !v)}
                  className="inline-flex items-center gap-1 bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
                >
                  <Plus className="w-4 h-4" /> Add Address
                </button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addAddress({ ...addrForm, isDefault: addresses.length === 0 });
                    setShowAddressForm(false);
                  }}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                  <input
                    required
                    placeholder="Address Line 1"
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="sm:col-span-2 border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                  <input
                    required
                    placeholder="Pincode"
                    value={addrForm.pincode}
                    onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl"
                  >
                    Save Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="border border-slate-200 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold bg-brand-50 text-brand-800 px-2.5 py-0.5 rounded-full">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Default
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-sm text-slate-900">{addr.fullName}</p>
                    <p className="text-xs text-slate-600">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-xs font-bold text-brand-700 hover:underline"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MY WALLET */}
          {activeTab === 'wallet' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-gradient-to-r from-brand-900 to-brand-700 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-200">
                    VARAHI Wallet Balance
                  </p>
                  <p className="text-3xl font-extrabold mt-1 tabular-nums">
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addWalletMoney(Number(topUpAmount) || 0);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="number"
                    min={100}
                    max={50000}
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-28 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-gold-400 hover:bg-gold-300 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl"
                  >
                    + Add Money
                  </button>
                </form>
              </div>

              <div>
                <h2 className="font-extrabold text-slate-900 mb-3">Wallet Passbook</h2>
                <div className="divide-y divide-slate-100">
                  {walletTransactions.map((tx) => (
                    <div key={tx.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            tx.type === 'credit'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {tx.type === 'credit' ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{tx.title}</p>
                          <p className="text-xs text-slate-400">
                            {tx.date} • Ref: {tx.reference}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-extrabold text-sm tabular-nums ${
                          tx.type === 'credit' ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* RECHARGE HISTORY */}
          {activeTab === 'recharges' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-900">Recharge History</h1>
                <Link
                  to="/recharge-bills"
                  className="text-xs font-bold bg-brand-700 text-white px-4 py-2 rounded-xl"
                >
                  New Recharge
                </Link>
              </div>
              <div className="space-y-3">
                {mobileRecharges.map((tx) => (
                  <div
                    key={tx.id}
                    className="border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {tx.operator} ({tx.type})
                      </p>
                      <p className="text-xs text-slate-500">
                        {tx.identifier} • {tx.planSummary}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{tx.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-slate-900 tabular-nums">₹{tx.amount}</p>
                      <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BILL PAYMENT HISTORY */}
          {activeTab === 'bills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-900">Bill Payment History</h1>
                <Link
                  to="/recharge-bills"
                  className="text-xs font-bold bg-brand-700 text-white px-4 py-2 rounded-xl"
                >
                  Pay a Bill
                </Link>
              </div>
              <div className="space-y-3">
                {utilityBills.map((tx) => (
                  <div
                    key={tx.id}
                    className="border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {tx.type} • {tx.operator}
                      </p>
                      <p className="text-xs text-slate-500">
                        {tx.identifier} • {tx.planSummary}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{tx.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-slate-900 tabular-nums">₹{tx.amount}</p>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          tx.status === 'Success'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS & OFFERS */}
          {activeTab === 'coupons' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-slate-900">My Coupons &amp; Offers</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {getLiveCoupons().map((c) => (
                  <div key={c.code} className="border-2 border-dashed border-brand-200 rounded-2xl p-4 space-y-2">
                    <span className="text-[11px] font-bold text-brand-700">{c.categoryLabel}</span>
                    <h3 className="font-extrabold text-slate-900">{c.title}</h3>
                    <p className="text-xs text-slate-500">{c.description}</p>
                    <div className="pt-2 flex items-center justify-between">
                      <code className="bg-brand-50 text-brand-800 font-extrabold text-xs px-3 py-1 rounded-lg">
                        {c.code}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code).catch(() => {});
                          showToast(`Copied ${c.code}`);
                        }}
                        className="text-xs font-bold text-brand-700 hover:underline"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs font-bold text-brand-700 hover:underline"
                >
                  Mark all as read
                </button>
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-2xl border ${
                      n.read ? 'border-slate-100 bg-white' : 'border-brand-200 bg-brand-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-slate-900">{n.title}</h3>
                      <span className="text-[11px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HELP & SUPPORT */}
          {activeTab === 'support' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Help &amp; Support</h1>
                <p className="text-sm text-slate-500">24×7 assistance for orders, refunds, and utility bills</p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast('Support ticket #SUP-4092 raised! Our team will respond within 15 mins.');
                  setTicketSubject('');
                  setTicketMsg('');
                }}
                className="space-y-3 max-w-lg"
              >
                <input
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Subject (e.g. Refund status for #VH47904)"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
                />
                <textarea
                  required
                  rows={4}
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  placeholder="Describe your issue..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
                />
                <button
                  type="submit"
                  className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm px-6 py-2.5 rounded-xl"
                >
                  Submit Support Ticket
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Order #{selectedOrder.id}</h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <p>
                <strong>Placed:</strong> {selectedOrder.createdAt}
              </p>
              <p>
                <strong>Payment:</strong> {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
              </p>
              <p>
                <strong>Deliver to:</strong> {selectedOrder.address.fullName}, {selectedOrder.address.line1},{' '}
                {selectedOrder.address.city}
              </p>
            </div>
            <div className="divide-y divide-slate-100 border-t border-b border-slate-100 py-2">
              {selectedOrder.items.map((item) => (
                <div key={item.id} className="py-2 flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span className="text-brand-800">₹{selectedOrder.total.toLocaleString('en-IN')}</span>
            </div>
            <Link
              to={`/track-order/${selectedOrder.id}`}
              className="block text-center bg-brand-700 text-white font-bold text-xs py-3 rounded-xl"
            >
              Live Track Order
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
