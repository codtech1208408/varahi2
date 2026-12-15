import React, { useState } from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminCoupon, AdminBanner, AdminOffer } from '../types';
import { DataTable, StatusBadge, SubTabBar, ModalDialog, ImageUploadField, ColumnDef } from '../components/AdminUI';

export const AdminPromotionsPage: React.FC = () => {
  const { coupons, setCoupons, banners, setBanners, offers, setOffers, askConfirm, notify } = useAdmin();
  const [tab, setTab] = useState<'coupons' | 'banners' | 'offers'>('coupons');
  const [topBanner, setTopBanner] = useState(
    'Mega Shopping Sale: Up to 70% OFF + Free Delivery on orders above ₹499 • Use code VARAHI50'
  );

  React.useEffect(() => {
    fetch('/api/v1/store/varahi_top_banner')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && typeof res.value === 'string' && res.value.trim()) {
          setTopBanner(res.value);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveTopBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/v1/store/varahi_top_banner', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: topBanner.trim() }),
      });
      // saved
    } catch {
      // ignore
    }
  };

  const [couponModal, setCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState<AdminCoupon>({
    code: '',
    discountType: 'Percent',
    discountValue: 10,
    minOrder: 499,
    maxDiscount: 200,
    validity: '31 Dec 2026',
    usageLimit: 1000,
    usedCount: 0,
    active: true,
  });

  const [bannerModal, setBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdminBanner | null>(null);
  const [bannerForm, setBannerForm] = useState<Omit<AdminBanner, 'id'>>({
    title: '',
    image: '',
    redirectLink: '/offers',
    displayOrder: banners.length + 1,
    enabled: true,
  });

  const openAddBanner = () => {
    setEditingBanner(null);
    setBannerForm({
      title: '',
      image: '',
      redirectLink: '/offers',
      displayOrder: banners.length + 1,
      enabled: true,
    });
    setBannerModal(true);
  };

  const openEditBanner = (b: AdminBanner) => {
    setEditingBanner(b);
    setBannerForm({
      title: b.title,
      image: b.image,
      redirectLink: b.redirectLink,
      displayOrder: b.displayOrder,
      enabled: b.enabled,
    });
    setBannerModal(true);
  };

  const [offerModal, setOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<AdminOffer | null>(null);
  const [offerForm, setOfferForm] = useState<Omit<AdminOffer, 'id'>>({
    title: '',
    discountLabel: '20% OFF',
    targetType: 'Category',
    targetName: 'Electronics',
    validity: 'Till 31 Dec 2026',
    active: true,
  });

  const openAddOffer = () => {
    setEditingOffer(null);
    setOfferForm({
      title: '',
      discountLabel: '20% OFF',
      targetType: 'Category',
      targetName: 'Electronics',
      validity: 'Till 31 Dec 2026',
      active: true,
    });
    setOfferModal(true);
  };

  const openEditOffer = (o: AdminOffer) => {
    setEditingOffer(o);
    setOfferForm({
      title: o.title,
      discountLabel: o.discountLabel,
      targetType: o.targetType,
      targetName: o.targetName,
      validity: o.validity,
      active: o.active,
    });
    setOfferModal(true);
  };

  const couponCols: ColumnDef<AdminCoupon>[] = [
    { key: 'code', header: 'Coupon Code', render: (c) => <code className="font-extrabold text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg">{c.code}</code> },
    { key: 'discount', header: 'Discount', render: (c) => <span className="font-bold">{c.discountType === 'Percent' ? `${c.discountValue}%` : `₹${c.discountValue}`} (Max ₹{c.maxDiscount})</span> },
    { key: 'min', header: 'Min Order', render: (c) => <span className="tabular-nums">₹{c.minOrder}</span> },
    { key: 'usage', header: 'Usage', render: (c) => <span className="text-xs">{c.usedCount} / {c.usageLimit}</span> },
    { key: 'validity', header: 'Validity', render: (c) => <span className="text-xs text-slate-500">{c.validity}</span> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.active ? 'Active' : 'Inactive'} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)));
              notify(`Coupon ${c.code} ${c.active ? 'deactivated' : 'activated'}`);
            }}
            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
          >
            {c.active ? 'Disable' : 'Enable'}
          </button>
          <button
            type="button"
            onClick={() =>
              askConfirm({
                title: `Delete Coupon ${c.code}?`,
                message: 'Customers will no longer be able to apply this code.',
                tone: 'danger',
                onConfirm: () => {
                  setCoupons((prev) => prev.filter((x) => x.code !== c.code));
                  notify(`Deleted coupon ${c.code}`, 'info');
                },
              })
            }
            className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Coupons, Banners &amp; Offers</h1>
          <p className="text-sm text-slate-500">
            Configure promo codes, homepage promotional sliders, and category/product discount campaigns
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (tab === 'coupons') setCouponModal(true);
            else if (tab === 'banners') openAddBanner();
            else openAddOffer();
          }}
          className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow"
        >
          <Plus className="w-4 h-4" />
          {tab === 'coupons' ? 'Create Coupon' : tab === 'banners' ? 'Add Banner' : 'Create Offer'}
        </button>
      </div>

      <form
        onSubmit={handleSaveTopBanner}
        className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex flex-col sm:flex-row sm:items-center gap-3"
      >
        <div className="flex-1">
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
            Top Website Announcement Bar
          </label>
          <input
            type="text"
            value={topBanner}
            onChange={(e) => setTopBanner(e.target.value)}
            placeholder="Enter announcement text..."
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50 focus:bg-white outline-none focus:border-brand-600"
          />
        </div>
        <button
          type="submit"
          className="sm:mt-5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shrink-0"
        >
          Save Announcement
        </button>
      </form>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'coupons', label: 'Coupons', count: coupons.length },
          { id: 'banners', label: 'Homepage Banners', count: banners.length },
          { id: 'offers', label: 'Promotional Offers', count: offers.length },
        ]}
      />

      {tab === 'coupons' && (
        <DataTable
          data={coupons}
          columns={couponCols}
          searchPlaceholder="Search coupon code..."
          searchFilter={(c, q) => c.code.toLowerCase().includes(q)}
        />
      )}

      {tab === 'banners' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {banners.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card flex flex-col">
              <img src={b.image} alt={b.title} className="h-40 w-full object-cover" />
              <div className="p-4 space-y-2 flex-1 flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-brand-700">Order #{b.displayOrder}</span>
                  <StatusBadge status={b.enabled ? 'Enabled' : 'Disabled'} />
                </div>
                <h3 className="font-extrabold text-sm text-slate-900">{b.title}</h3>
                <p className="text-xs text-slate-500">Link: {b.redirectLink}</p>
                <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBanners((prev) => prev.map((x) => (x.id === b.id ? { ...x, enabled: !x.enabled } : x)));
                      notify(`Banner "${b.title}" updated`);
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 hover:bg-brand-100"
                  >
                    {b.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditBanner(b)}
                      className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                      title="Edit banner"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        askConfirm({
                          title: `Delete banner "${b.title}"?`,
                          message: 'This homepage promotional banner will be removed.',
                          tone: 'danger',
                          onConfirm: () => {
                            setBanners((prev) => prev.filter((x) => x.id !== b.id));
                            notify(`Deleted banner "${b.title}"`, 'info');
                          },
                        })
                      }
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      title="Delete banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'offers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {offers.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-extrabold bg-gold-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                  {o.discountLabel}
                </span>
                <StatusBadge status={o.active ? 'Active' : 'Inactive'} />
              </div>
              <h3 className="font-extrabold text-slate-900">{o.title}</h3>
              <p className="text-xs text-slate-500">
                Target: <strong>{o.targetType}</strong> ({o.targetName}) • {o.validity}
              </p>
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOffers((prev) => prev.map((x) => (x.id === o.id ? { ...x, active: !x.active } : x)));
                    notify(`Offer "${o.title}" ${o.active ? 'paused' : 'activated'}`);
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 hover:bg-brand-100"
                >
                  {o.active ? 'Deactivate' : 'Activate'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditOffer(o)}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                    title="Edit offer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      askConfirm({
                        title: `Delete offer "${o.title}"?`,
                        message: 'This promotional campaign will be permanently removed.',
                        tone: 'danger',
                        onConfirm: () => {
                          setOffers((prev) => prev.filter((x) => x.id !== o.id));
                          notify(`Deleted offer "${o.title}"`, 'info');
                        },
                      })
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                    title="Delete offer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Coupon Modal */}
      <ModalDialog open={couponModal} onClose={() => setCouponModal(false)} title="Create Coupon">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCoupons((prev) => [{ ...couponForm, code: couponForm.code.toUpperCase() }, ...prev]);
            notify(`Created coupon ${couponForm.code.toUpperCase()}`);
            setCouponModal(false);
          }}
          className="space-y-3 text-sm"
        >
          <input required placeholder="Code (e.g. SAVE150)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2 uppercase font-bold" />
          <div className="grid grid-cols-2 gap-3">
            <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value as 'Percent' | 'Flat' })} className="border border-slate-200 rounded-xl px-3 py-2 bg-slate-50">
              <option value="Percent">Percent (%)</option>
              <option value="Flat">Flat (₹)</option>
            </select>
            <input type="number" placeholder="Discount Value" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} className="border border-slate-200 rounded-xl px-3 py-2" />
            <input type="number" placeholder="Min Order ₹" value={couponForm.minOrder} onChange={(e) => setCouponForm({ ...couponForm, minOrder: Number(e.target.value) })} className="border border-slate-200 rounded-xl px-3 py-2" />
            <input type="number" placeholder="Usage Limit" value={couponForm.usageLimit} onChange={(e) => setCouponForm({ ...couponForm, usageLimit: Number(e.target.value) })} className="border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">Create Coupon</button>
        </form>
      </ModalDialog>

      {/* Banner Modal */}
      <ModalDialog
        open={bannerModal}
        onClose={() => setBannerModal(false)}
        title={editingBanner ? 'Edit Homepage Banner' : 'Add Homepage Banner'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const finalImage =
              bannerForm.image ||
              'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80';
            if (editingBanner) {
              setBanners((prev) =>
                prev.map((x) =>
                  x.id === editingBanner.id
                    ? { ...bannerForm, image: finalImage, id: editingBanner.id }
                    : x
                )
              );
              notify(`Updated banner "${bannerForm.title}"`);
            } else {
              setBanners((prev) => [
                ...prev,
                { ...bannerForm, image: finalImage, id: `BNR-${Date.now()}` },
              ]);
              notify(`Added banner "${bannerForm.title}"`);
            }
            setBannerModal(false);
          }}
          className="space-y-3 text-sm"
        >
          <input
            required
            placeholder="Banner Title"
            value={bannerForm.title}
            onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
          />
          <ImageUploadField
            label="Banner Image"
            value={bannerForm.image}
            onChange={(image) => setBannerForm({ ...bannerForm, image })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Redirect Link (e.g. /category/electronics)"
              value={bannerForm.redirectLink}
              onChange={(e) => setBannerForm({ ...bannerForm, redirectLink: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Display Order"
              value={bannerForm.displayOrder}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, displayOrder: Number(e.target.value) || 1 })
              }
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={bannerForm.enabled}
              onChange={(e) => setBannerForm({ ...bannerForm, enabled: e.target.checked })}
              className="rounded border-slate-300 text-brand-700"
            />
            Show banner on homepage
          </label>
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">
            {editingBanner ? 'Update Banner' : 'Save Banner'}
          </button>
        </form>
      </ModalDialog>

      {/* Offer Modal */}
      <ModalDialog
        open={offerModal}
        onClose={() => setOfferModal(false)}
        title={editingOffer ? 'Edit Promotional Offer' : 'Create Promotional Offer'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editingOffer) {
              setOffers((prev) =>
                prev.map((x) => (x.id === editingOffer.id ? { ...offerForm, id: editingOffer.id } : x))
              );
              notify(`Updated offer "${offerForm.title}"`);
            } else {
              setOffers((prev) => [...prev, { ...offerForm, id: `OFR-${Date.now()}` }]);
              notify(`Created offer "${offerForm.title}"`);
            }
            setOfferModal(false);
          }}
          className="space-y-3 text-sm"
        >
          <input
            required
            placeholder="Offer Title"
            value={offerForm.title}
            onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Discount Label (e.g. Flat 20% OFF)"
              value={offerForm.discountLabel}
              onChange={(e) => setOfferForm({ ...offerForm, discountLabel: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
            />
            <select
              value={offerForm.targetType}
              onChange={(e) =>
                setOfferForm({ ...offerForm, targetType: e.target.value as AdminOffer['targetType'] })
              }
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50"
            >
              <option value="Category">Category</option>
              <option value="Product">Product</option>
              <option value="All">All Marketplace</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Target Category / Product"
              value={offerForm.targetName}
              onChange={(e) => setOfferForm({ ...offerForm, targetName: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
            />
            <input
              required
              placeholder="Validity (e.g. Till 31 Dec 2026)"
              value={offerForm.validity}
              onChange={(e) => setOfferForm({ ...offerForm, validity: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={offerForm.active}
              onChange={(e) => setOfferForm({ ...offerForm, active: e.target.checked })}
              className="rounded border-slate-300 text-brand-700"
            />
            Offer is active
          </label>
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">
            {editingOffer ? 'Update Offer' : 'Create Offer'}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
