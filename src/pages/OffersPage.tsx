import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Tag, Sparkles, ArrowRight } from 'lucide-react';
import { getLiveCoupons } from '../data/vendors';
import { INITIAL_ADMIN_OFFERS } from '../admin/data/adminMockData';
import { getLiveProducts } from '../data/products';
import { ProductCard } from '../components/common/ProductCard';
import { useStore } from '../context/StoreContext';

export const OffersPage: React.FC = () => {
  const { showToast } = useStore();
  const [copied, setCopied] = useState<string | null>(null);

  const dealProducts = getLiveProducts().filter(
    (p) => Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) >= 25
  );

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    showToast(`Copied coupon ${code}!`);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="rounded-3xl bg-gradient-to-r from-brand-950 via-brand-800 to-amber-600 text-white p-8 sm:p-10 shadow-xl">
        <span className="inline-flex items-center gap-1.5 bg-gold-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" /> VARAHI DEALS &amp; COUPONS
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold mt-3">
          Today&apos;s Best Offers &amp; Promo Codes
        </h1>
        <p className="text-sm sm:text-base text-brand-100 mt-1.5 max-w-2xl">
          Stack verified vendor discounts with VARAHI promo codes across Electronics, Grocery,
          Food Delivery &amp; Utility Bills.
        </p>
      </div>

      {/* Promotional Offers */}
      {(() => {
        let liveOffers = INITIAL_ADMIN_OFFERS;
        try {
          const raw = localStorage.getItem('varahi_admin_offers');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) liveOffers = parsed;
          }
        } catch {
          // fallback
        }
        const activeOffers = liveOffers.filter((o) => o.active !== false);
        if (activeOffers.length === 0) return null;
        return (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Promotional Offers</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {activeOffers.map((o) => (
                <div key={o.id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-2.5">
                  <span className="inline-block text-xs font-extrabold bg-gold-100 text-amber-800 px-3 py-0.5 rounded-full">
                    {o.discountLabel}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">{o.title}</h3>
                  <p className="text-xs text-slate-500">
                    {o.targetType}: <strong>{o.targetName}</strong> • {o.validity}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Coupons */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {getLiveCoupons().map((c) => (
          <div
            key={c.code}
            className="bg-white rounded-2xl border-2 border-dashed border-brand-200 p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full">
                <Tag className="w-3 h-3" /> {c.categoryLabel}
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">{c.title}</h3>
              <p className="text-xs text-slate-500">{c.description}</p>
              <p className="text-[11px] font-semibold text-slate-400 pt-1">{c.expiry}</p>
            </div>
            <div className="flex sm:flex-col items-center gap-2 shrink-0">
              <code className="px-4 py-2 rounded-xl bg-brand-50 border border-brand-200 font-extrabold text-brand-900 tracking-widest text-sm">
                {c.code}
              </code>
              <button
                type="button"
                onClick={() => copyCode(c.code)}
                className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                {copied === c.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === c.code ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Top Discounted Products */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            25%+ OFF Flash Deals
          </h2>
          <Link to="/search" className="text-sm font-bold text-brand-700 inline-flex items-center gap-1">
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {dealProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};
