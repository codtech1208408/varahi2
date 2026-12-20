import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { SmartImage } from '../components/common/SmartImage';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<typeof CATEGORIES>(() => {
    try {
      const c = sessionStorage.getItem('varahi_admin_categories_cache');
      if (c) {
        const parsed = JSON.parse(c);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          const enabled = res.value.filter((c: { enabled?: boolean }) => c.enabled !== false);
          setCategories(enabled);
          try {
            sessionStorage.setItem('varahi_admin_categories_cache', JSON.stringify(enabled));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Categories</h1>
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
    </div>
  );
};
