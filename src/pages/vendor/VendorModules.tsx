import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  HelpCircle,
  Lock,
  MessageSquare,
  Plus,
  Send,
  Shield,
  Star,
  Tag,
  Ticket,
  Trash2,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { Order, Product } from '../../types';

interface Props {
  section: string;
  products: Product[];
  orders: Order[];
  walletBal: number;
  onWithdraw: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onUpdateStock: (id: string, stock: number) => void;
  onEditProduct?: (product: Product) => void;
  onDeleteProduct?: (id: string) => void;
  onAddProduct?: () => void;
}

const SubTabs: React.FC<{ tabs: string[]; active: string; onChange: (t: string) => void }> = ({
  tabs,
  active,
  onChange,
}) => (
  <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3 mb-4">
    {tabs.map((t) => (
      <button
        key={t}
        type="button"
        onClick={() => onChange(t)}
        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
          active === t
            ? 'bg-brand-700 text-white shadow-sm'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
      >
        {t}
      </button>
    ))}
  </div>
);

export const VendorExtraModules: React.FC<Props> = ({
  section,
  products,
  orders,
  walletBal,
  onWithdraw,
  showToast,
  onUpdateStock,
  onEditProduct,
  onDeleteProduct,
  onAddProduct,
}) => {
  const [invSearch, setInvSearch] = useState('');
  const [invStockFilter, setInvStockFilter] = useState<'all' | 'in_stock' | 'low' | 'out'>('all');
  const [subTab, setSubTab] = useState('');
  const [offers, setOffers] = useState<Array<{ id: string; title: string; type: string; value: number; minOrder: number; active: boolean }>>([]);
  const [coupons, setCoupons] = useState<Array<{ id: string; code: string; type: string; value: number; minOrder: number; active: boolean }>>([]);
  const [offersLoaded, setOffersLoaded] = useState(false);
  const [couponsLoaded, setCouponsLoaded] = useState(false);

  React.useEffect(() => {
    fetch('/api/v1/store/varahi_vendor_offers')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) setOffers(res.value);
      })
      .catch(() => {})
      .finally(() => setOffersLoaded(true));

    fetch('/api/v1/store/varahi_vendor_coupons')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) setCoupons(res.value);
      })
      .catch(() => {})
      .finally(() => setCouponsLoaded(true));
  }, []);

  React.useEffect(() => {
    if (!offersLoaded) return;
    fetch('/api/v1/store/varahi_vendor_offers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: offers }),
    }).catch(() => {});
  }, [offers, offersLoaded]);

  React.useEffect(() => {
    if (!couponsLoaded) return;
    fetch('/api/v1/store/varahi_vendor_coupons', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: coupons }),
    }).catch(() => {});
  }, [coupons, couponsLoaded]);
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [ticketText, setTicketText] = useState('');
  const [tickets, setTickets] = useState<{ id: string; subject: string; status: string }[]>([]);
  const [staff, setStaff] = useState<{ id: string; name: string; role: string }[]>([
    { id: 'STF-1', name: 'Store Manager', role: 'Order & Inventory Manager' },
  ]);
  const [newStaffName, setNewStaffName] = useState('');

  if (section === 'inventory') {
    const tab = subTab && ['Stock Management', 'Stock Alerts', 'Stock History'].includes(subTab) ? subTab : 'Stock Management';
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10);
    const outStock = products.filter((p) => p.stock === 0);
    const filteredProducts = products.filter((p) => {
      const q = invSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      const matchesStock =
        invStockFilter === 'all'
          ? true
          : invStockFilter === 'in_stock'
          ? p.stock > 0
          : invStockFilter === 'low'
          ? p.stock > 0 && p.stock <= 10
          : p.stock === 0;
      return matchesQ && matchesStock;
    });
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Inventory &amp; Products</h2>
            <p className="text-xs text-slate-500">Manage inventory, variants, and pricing</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder="Search SKUs or products..."
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-brand-600"
            />
            <select
              value={invStockFilter}
              onChange={(e) => setInvStockFilter(e.target.value as 'all' | 'in_stock' | 'low' | 'out')}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold bg-white outline-none"
            >
              <option value="all">Stock: Default</option>
              <option value="in_stock">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
            {onAddProduct && (
              <button
                type="button"
                onClick={onAddProduct}
                className="inline-flex items-center gap-1 text-xs font-extrabold bg-brand-700 hover:bg-brand-800 text-white px-3.5 py-2 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            )}
            <button
              type="button"
              onClick={() => showToast('Inventory Excel report exported!', 'success')}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-2 rounded-xl"
            >
              <FileSpreadsheet className="w-4 h-4" /> Export Excel
            </button>
          </div>
        </div>
        <SubTabs tabs={['Stock Management', 'Stock Alerts', 'Stock History']} active={tab} onChange={setSubTab} />
        {tab === 'Stock Management' && (
          <div className="overflow-x-auto border border-slate-100 rounded-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3.5">Product (Variant/Size)</th>
                  <th className="py-3 px-3">Code (SKU)</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Stock Availability</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">Offer</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredProducts.map((p) => {
                  const discountPct =
                    p.originalPrice > p.price
                      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                      : 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[180px]">{p.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.variants?.[0]?.label || 'Standard'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                        {p.id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-3 px-3 uppercase text-[11px] font-semibold text-slate-600">
                        {p.category}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              p.stock === 0
                                ? 'bg-rose-50 text-rose-700'
                                : p.stock <= 10
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateStock(p.id, Math.max(0, p.stock - 1))}
                            className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-[10px]"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStock(p.id, p.stock + 5)}
                            className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 font-bold text-[10px]"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-extrabold text-slate-900">
                        ₹{p.price.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {discountPct > 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px]">
                            {discountPct}% OFF
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            p.stock > 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {p.stock > 0 ? 'ACTIVE' : 'OUT OF STOCK'}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {onEditProduct && (
                            <button
                              type="button"
                              onClick={() => onEditProduct(p)}
                              className="px-2.5 py-1 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-bold text-[11px]"
                            >
                              Edit
                            </button>
                          )}
                          {onDeleteProduct && (
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {tab === 'Stock Alerts' && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="font-bold text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Low Stock Products ({lowStock.length})
              </p>
              <p className="text-xs text-amber-800 mt-1">
                {lowStock.map((p) => `${p.name} (${p.stock})`).join(', ') || 'No low stock items'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
              <p className="font-bold text-rose-900">Out-of-Stock Products ({outStock.length})</p>
              <p className="text-xs text-rose-800 mt-1">
                {outStock.map((p) => p.name).join(', ') || 'All products in stock'}
              </p>
            </div>
          </div>
        )}
        {tab === 'Stock History' && (
          <p className="text-sm text-slate-500 py-6 text-center">
            Stock In / Stock Out / Damaged / Returned movements will appear here automatically after sales.
          </p>
        )}
      </div>
    );
  }

  if (section === 'delivery') {
    const tab = subTab && ['Dispatch Management', 'Tracking'].includes(subTab) ? subTab : 'Dispatch Management';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-brand-700" /> Delivery Management
        </h2>
        <SubTabs tabs={['Dispatch Management', 'Tracking']} active={tab} onChange={setSubTab} />
        {orders.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No active dispatches yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="border border-slate-100 rounded-2xl p-4 flex flex-wrap justify-between gap-2 text-sm">
                <div>
                  <p className="font-bold text-slate-900">Order #{o.id}</p>
                  <p className="text-xs text-slate-500">Drop: {o.address?.fullName}, {o.address?.city}</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-50 text-brand-700">
                  {(o as Order & { vendorStatus?: string }).vendorStatus || 'Placed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'finance') {
    const tab = subTab && ['Earnings & Revenue', 'Wallet', 'Withdrawals', 'Transaction History'].includes(subTab) ? subTab : 'Earnings & Revenue';
    const gross = orders.reduce((s, o) => s + o.total, 0);
    const commission = Math.round(gross * 0.1);
    const net = gross - commission;
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-brand-700" /> Finance &amp; Wallet
        </h2>
        <SubTabs tabs={['Earnings & Revenue', 'Wallet', 'Withdrawals', 'Transaction History']} active={tab} onChange={setSubTab} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500 font-bold">Gross Sales</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">₹{gross.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
            <p className="text-xs text-amber-700 font-bold">Platform Commission (10%)</p>
            <p className="text-xl font-extrabold text-amber-900 mt-1">₹{commission.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
            <p className="text-xs text-emerald-700 font-bold">Net Vendor Earnings</p>
            <p className="text-xl font-extrabold text-emerald-900 mt-1">₹{net.toLocaleString('en-IN')}</p>
          </div>
        </div>
        {tab === 'Withdrawals' && (
          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <p className="text-sm font-bold text-slate-700">Available Balance: ₹{walletBal.toLocaleString('en-IN')}</p>
            <button type="button" onClick={onWithdraw} className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl">
              Request Withdrawal
            </button>
          </div>
        )}
      </div>
    );
  }

  if (section === 'customers') {
    const tab = subTab && ['My Customers', 'Ratings & Reviews'].includes(subTab) ? subTab : 'My Customers';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-brand-700" /> Customers &amp; Reviews
        </h2>
        <SubTabs tabs={['My Customers', 'Ratings & Reviews']} active={tab} onChange={setSubTab} />
        {tab === 'My Customers' ? (
          orders.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No customer orders yet.</p>
          ) : (
            <div className="space-y-2.5">
              {orders.map((o) => (
                <div key={o.id} className="border border-slate-100 rounded-2xl p-3.5 flex justify-between text-sm">
                  <span className="font-bold text-slate-900">{o.address?.fullName || 'Customer'}</span>
                  <span className="text-xs text-slate-500">Order #{o.id} • ₹{o.total.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Overall Store Rating: <strong>4.8 / 5.0</strong></span>
          </div>
        )}
      </div>
    );
  }

  if (section === 'marketing') {
    const tab = subTab && ['Offers', 'Coupons'].includes(subTab) ? subTab : 'Offers';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Tag className="w-5 h-5 text-brand-700" /> Marketing &amp; Offers
        </h2>
        <SubTabs tabs={['Offers', 'Coupons']} active={tab} onChange={setSubTab} />
        {tab === 'Offers' ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                placeholder="New Offer Title (e.g. Weekend 20% Off)"
                value={newOfferTitle}
                onChange={(e) => setNewOfferTitle(e.target.value)}
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newOfferTitle.trim()) return;
                  setOffers((p) => [{ id: `OFF-${Date.now()}`, title: newOfferTitle, type: 'Percentage', value: 10, minOrder: 299, active: true }, ...p]);
                  setNewOfferTitle('');
                  showToast('Offer created!', 'success');
                }}
                className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Offer
              </button>
            </div>
            {offers.map((o) => (
              <div key={o.id} className="border border-slate-100 rounded-2xl p-3.5 flex justify-between items-center text-sm gap-2">
                <span className="font-bold text-slate-900">{o.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Active</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = window.prompt('Edit Offer Title', o.title);
                      if (next && next.trim()) {
                        setOffers((p) => p.map((x) => (x.id === o.id ? { ...x, title: next.trim() } : x)));
                        showToast('Offer updated!', 'success');
                      }
                    }}
                    className="text-xs font-bold text-brand-700 hover:underline px-2 py-1"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOffers((p) => p.filter((x) => x.id !== o.id));
                      showToast('Offer deleted', 'info');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline px-2 py-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                placeholder="New Coupon Code (e.g. SAVE100)"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCouponCode.trim()) return;
                  setCoupons((p) => [{ id: `CPN-${Date.now()}`, code: newCouponCode, type: 'Fixed', value: 100, minOrder: 499, active: true }, ...p]);
                  setNewCouponCode('');
                  showToast('Coupon created!', 'success');
                }}
                className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Coupon
              </button>
            </div>
            {coupons.map((c) => (
              <div key={c.id} className="border border-slate-100 rounded-2xl p-3.5 flex justify-between items-center text-sm gap-2">
                <span className="font-extrabold text-brand-800">{c.code}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">₹{c.value} OFF</span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextCode = window.prompt('Edit Coupon Code', c.code);
                      if (!nextCode || !nextCode.trim()) return;
                      const nextVal = window.prompt('Edit Discount Amount (₹)', String(c.value));
                      const numVal = nextVal ? Number(nextVal) : c.value;
                      setCoupons((p) =>
                        p.map((x) =>
                          x.id === c.id
                            ? { ...x, code: nextCode.trim().toUpperCase(), value: Number.isFinite(numVal) && numVal > 0 ? numVal : x.value }
                            : x
                        )
                      );
                      showToast('Coupon updated!', 'success');
                    }}
                    className="text-xs font-bold text-brand-700 hover:underline px-2 py-1"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoupons((p) => p.filter((x) => x.id !== c.id));
                      showToast('Coupon deleted', 'info');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline px-2 py-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'support') {
    const tab = subTab && ['Customer Messages', 'Customer Enquiries', 'Notifications', 'Help & Support'].includes(subTab) ? subTab : 'Help & Support';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-700" /> Communication &amp; Support
        </h2>
        <SubTabs tabs={['Customer Messages', 'Customer Enquiries', 'Notifications', 'Help & Support']} active={tab} onChange={setSubTab} />
        {tab === 'Help & Support' ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                placeholder="Describe your issue to Admin Support..."
                value={ticketText}
                onChange={(e) => setTicketText(e.target.value)}
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!ticketText.trim()) return;
                  setTickets((p) => [{ id: `TKT-${Date.now().toString().slice(-4)}`, subject: ticketText, status: 'Open' }, ...p]);
                  setTicketText('');
                  showToast('Support ticket sent to Admin!', 'success');
                }}
                className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1"
              >
                <Send className="w-4 h-4" /> Submit Ticket
              </button>
            </div>
            {tickets.map((t) => (
              <div key={t.id} className="border border-slate-100 rounded-2xl p-3.5 flex justify-between text-sm">
                <span><strong>{t.id}:</strong> {t.subject}</span>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">{t.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-500 py-6 text-center flex flex-col items-center gap-2">
            <Bell className="w-6 h-6 text-slate-300" />
            <span>No new items in {tab}.</span>
          </div>
        )}
      </div>
    );
  }

  if (section === 'reports') {
    const tab = subTab && ['Sales Reports', 'Order Reports', 'Product Reports', 'Financial Reports', 'Export Reports'].includes(subTab) ? subTab : 'Sales Reports';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-700" /> Reports &amp; Analytics
          </h2>
          <button
            type="button"
            onClick={() => showToast('Report PDF/Excel downloaded!', 'success')}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-brand-50 text-brand-700 px-3 py-2 rounded-xl"
          >
            <Download className="w-4 h-4" /> Download PDF / Excel
          </button>
        </div>
        <SubTabs tabs={['Sales Reports', 'Order Reports', 'Product Reports', 'Financial Reports', 'Export Reports']} active={tab} onChange={setSubTab} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-xs text-slate-500">Total Products</p>
            <p className="text-lg font-extrabold text-slate-900">{products.length}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-xs text-slate-500">Total Orders</p>
            <p className="text-lg font-extrabold text-slate-900">{orders.length}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-xs text-slate-500">Gross Sales</p>
            <p className="text-lg font-extrabold text-slate-900">₹{orders.reduce((s, o) => s + o.total, 0).toLocaleString('en-IN')}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-xs text-slate-500">Wallet Balance</p>
            <p className="text-lg font-extrabold text-emerald-700">₹{walletBal.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'settings') {
    const tab = subTab && ['Account Settings', 'Staff Management', 'Preferences', 'Legal & Account'].includes(subTab) ? subTab : 'Account Settings';
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-700" /> Settings
        </h2>
        <SubTabs tabs={['Account Settings', 'Staff Management', 'Preferences', 'Legal & Account']} active={tab} onChange={setSubTab} />
        {tab === 'Staff Management' ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                placeholder="Staff Name"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newStaffName.trim()) return;
                  setStaff((p) => [...p, { id: `STF-${Date.now().toString().slice(-3)}`, name: newStaffName, role: 'Staff' }]);
                  setNewStaffName('');
                  showToast('Staff member added!', 'success');
                }}
                className="bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                + Add Staff
              </button>
            </div>
            {staff.map((s) => (
              <div key={s.id} className="border border-slate-100 rounded-2xl p-3 flex justify-between items-center text-sm">
                <span><strong>{s.name}</strong> ({s.role})</span>
                <button
                  type="button"
                  onClick={() => setStaff((p) => p.filter((x) => x.id !== s.id))}
                  className="text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-600 space-y-2">
            <p className="flex items-center gap-2"><Lock className="w-4 h-4 text-brand-700" /> Two-Factor &amp; Password settings are managed via your registered email.</p>
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Preferences &amp; Legal Terms accepted.</p>
          </div>
        )}
      </div>
    );
  }

  return null;
};
