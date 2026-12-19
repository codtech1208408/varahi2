import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Store, Star, ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { VENDORS } from '../data/vendors';
import { SmartImage } from '../components/common/SmartImage';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<typeof CATEGORIES>([]);
  const [vendors, setVendors] = useState<typeof VENDORS>([]);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setCategories(
            res.value.filter((c: { enabled?: boolean }) => c.enabled !== false)
          );
        }
      })
      .catch(() => {});

    const mapVendors = (list: Array<{ id: string; storeName?: string; name?: string; category?: string; city?: string; location?: string; logo?: string; rating?: number; deliveryTime?: string; status?: string; approvalStatus?: string }>) =>
      list
        .filter((v) => Boolean((v.storeName || v.name || '').trim()) && v.status !== 'Suspended' && v.approvalStatus !== 'Rejected')
        .map((v) => ({
          id: v.id,
          name: v.storeName || v.name || '',
          category: (v.category || '').toLowerCase() as (typeof VENDORS)[number]['category'],
          location: v.city || v.location || '',
          logo: v.logo || '',
          rating: v.rating || 0,
          reviewCount: 0,
          verified: true,
          deliveryTime: v.deliveryTime || '',
          joinedYear: 2025,
          responseTime: '',
        }));



    Promise.all([
      fetch('/api/v1/store/varahi_admin_vendors').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_vendor_products').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/onboarding/applications').then((r) => r.json()).catch(() => null),
    ]).then(([vendorsRes, productsRes, appsRes]) => {
      const adminList = vendorsRes?.ok && Array.isArray(vendorsRes.value) ? vendorsRes.value : [];
      const mappedAdmin = mapVendors(adminList);
      const vendorMap = new Map(mappedAdmin.map((v) => [v.id, v]));

      const apps = Array.isArray(appsRes) ? appsRes : Array.isArray(appsRes?.applications) ? appsRes.applications : [];
      const photoByVendorId = new Map<string, string>();
      apps.forEach((a: { id?: string; role?: string; payload?: { profilePhoto?: string; storePhoto?: string; logo?: string; onboardingDetails?: { profilePhoto?: string; storePhoto?: string } } }) => {
        if (a?.role === 'vendor' && a.id) {
          const photo =
            a.payload?.profilePhoto ||
            a.payload?.storePhoto ||
            a.payload?.logo ||
            a.payload?.onboardingDetails?.profilePhoto ||
            a.payload?.onboardingDetails?.storePhoto ||
            '';
          if (photo) photoByVendorId.set(a.id, photo);
        }
      });

      vendorMap.forEach((v, id) => {
        if (!v.logo && photoByVendorId.has(id)) {
          v.logo = photoByVendorId.get(id)!;
        }
      });

      if (productsRes?.ok && Array.isArray(productsRes.value)) {
        productsRes.value.forEach((p: { vendorId?: string; vendorName?: string; category?: string; image?: string }) => {
          if (!p || !p.vendorId || !p.vendorName || !p.vendorName.trim()) return;
          if (!vendorMap.has(p.vendorId)) {
            vendorMap.set(p.vendorId, {
              id: p.vendorId,
              name: p.vendorName,
              category: (p.category || '').toLowerCase() as (typeof VENDORS)[number]['category'],
              location: '',
              logo: photoByVendorId.get(p.vendorId) || p.image || '',
              rating: 0,
              reviewCount: 0,
              verified: true,
              deliveryTime: '',
              joinedYear: 2025,
              responseTime: '',
            });
          } else {
            const existing = vendorMap.get(p.vendorId)!;
            if (!existing.logo && photoByVendorId.has(p.vendorId)) {
              existing.logo = photoByVendorId.get(p.vendorId)!;
            }
          }
        });
      }

      setVendors(Array.from(vendorMap.values()));
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-700 text-white p-8 sm:p-10 shadow-lg">
        <span className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
          VARAHI Marketplace Directory
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold mt-1">All Shopping &amp; Service Categories</h1>
        <p className="text-sm sm:text-base text-brand-100 mt-2 max-w-2xl">
          Browse verified products, fresh daily groceries, genuine automotive accessories, top
          restaurants, and instant utility payments.
        </p>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
        {categories.map((cat) => {
          const to = cat.slug === 'recharge-bills' ? '/recharge-bills' : `/category/${cat.slug}`;
          return (
            <Link
              key={cat.slug}
              to={to}
              className="group bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-card hover:shadow-card-hover overflow-hidden flex flex-col transition-all"
            >
              <div className="relative h-20 sm:h-44 overflow-hidden">
                <SmartImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
                {cat.badge && (
                  <span className="hidden sm:inline-block absolute top-3 left-3 bg-gold-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
                    {cat.badge}
                  </span>
                )}
              </div>
              <div className="p-2 sm:p-5 flex flex-col flex-1 text-center sm:text-left">
                <span className={`hidden sm:inline text-xs font-bold ${cat.accentText}`}>{cat.itemCount}</span>
                <h2 className="text-[11px] sm:text-lg font-extrabold text-slate-900 sm:mt-1 group-hover:text-brand-700 transition-colors line-clamp-2">
                  {cat.name}
                </h2>
                <p className="hidden sm:block text-xs text-slate-500 mt-1.5 leading-relaxed flex-1">
                  {cat.description}
                </p>
                <div className="hidden sm:flex flex-wrap gap-1.5 mt-3">
                  {cat.subcategories.slice(0, 3).map((sub) => (
                    <span
                      key={sub}
                      className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
                <div className="hidden sm:inline-flex mt-4 pt-3 border-t border-slate-100 items-center gap-1 text-xs font-bold text-brand-700">
                  Explore Category <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Featured Verified Vendors */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Verified Marketplace Vendors
            </h2>
            <p className="text-sm text-slate-500">Trusted stores powering VARAHI multi-vendor fulfillment</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vendors.map((vendor) => (
            <Link
              key={vendor.id}
              to={`/category/${vendor.category}`}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card hover:shadow-card-hover transition-all flex items-center gap-4"
            >
              <SmartImage
                src={vendor.logo}
                alt={vendor.name}
                className="w-16 h-16 rounded-2xl shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-slate-900 truncate">{vendor.name}</h3>
                  {vendor.verified && <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                {vendor.location && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Store className="w-3 h-3" /> {vendor.location}
                  </p>
                )}
                {(vendor.rating > 0 || vendor.responseTime) && (
                  <div className="flex items-center gap-3 mt-2 text-xs">
                    {vendor.rating > 0 && (
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                        <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                        {vendor.rating} ({vendor.reviewCount})
                      </span>
                    )}
                    {vendor.responseTime && (
                      <span className="text-brand-700 font-semibold">{vendor.responseTime}</span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
