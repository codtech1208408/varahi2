import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Store, Star, SearchX, RotateCcw } from 'lucide-react';
import { getLiveProducts } from '../data/products';
import { RESTAURANTS } from '../data/restaurants';
import { VENDORS } from '../data/vendors';
import { CATEGORIES } from '../data/categories';
import { ProductCard } from '../components/common/ProductCard';
import { RestaurantCard } from '../components/common/RestaurantCard';
import { SmartImage } from '../components/common/SmartImage';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(80000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'relevance' | 'popularity' | 'price-asc' | 'price-desc'>('relevance');
  const [isLoading, setIsLoading] = useState(false);
  const [adminCategories, setAdminCategories] = useState<typeof CATEGORIES>([]);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setAdminCategories(
            res.value.filter((c: { enabled?: boolean }) => c.enabled !== false)
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  // Subtle realistic loading feedback on query/filter update
  const triggerSearch = (newQ: string) => {
    setIsLoading(true);
    setSearchParams(newQ.trim() ? { q: newQ.trim() } : {});
    setTimeout(() => setIsLoading(false), 220);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    let products = getLiveProducts().filter((p) => {
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesPrice = p.price <= maxPrice;
      const matchesRating = p.rating >= minRating;
      return matchesQ && matchesCat && matchesPrice && matchesRating;
    });

    if (sortBy === 'price-asc') products = [...products].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') products = [...products].sort((a, b) => b.price - a.price);
    if (sortBy === 'popularity') products = [...products].sort((a, b) => b.reviewCount - a.reviewCount);

    const restaurants =
      categoryFilter === 'all' || categoryFilter === 'food'
        ? RESTAURANTS.filter((r) => {
            const matchesQ =
              !q ||
              r.name.toLowerCase().includes(q) ||
              r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
              r.menu.some((m) => m.name.toLowerCase().includes(q));
            return matchesQ && r.rating >= minRating;
          })
        : [];

    const vendors = VENDORS.filter((v) => {
      const matchesQ =
        !q || v.name.toLowerCase().includes(q) || v.location.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'all' || v.category === categoryFilter;
      return matchesQ && matchesCat && v.rating >= minRating;
    });

    return { products, restaurants, vendors };
  }, [query, categoryFilter, maxPrice, minRating, sortBy]);

  const totalCount =
    results.products.length + results.restaurants.length + results.vendors.length;

  const resetAll = () => {
    setQuery('');
    setCategoryFilter('all');
    setMaxPrice(80000);
    setMinRating(0);
    setSortBy('relevance');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Search Bar Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerSearch(query);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, restaurants, cuisines, or vendors..."
              className="w-full border border-slate-200 focus:border-brand-600 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm px-7 py-3 rounded-2xl"
          >
            Search
          </button>
        </form>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
            </span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold bg-slate-50 outline-none"
            >
              <option value="all">All Categories</option>
              {adminCategories.filter((c) => c.slug !== 'recharge-bills').map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.shortName || c.name}
                </option>
              ))}
            </select>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold bg-slate-50 outline-none"
            >
              <option value={80000}>Any Price</option>
              <option value={500}>Under ₹500</option>
              <option value={2000}>Under ₹2,000</option>
              <option value={10000}>Under ₹10,000</option>
              <option value={30000}>Under ₹30,000</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold bg-slate-50 outline-none"
            >
              <option value={0}>Any Rating</option>
              <option value={4.5}>4.5★ &amp; above</option>
              <option value={4.0}>4.0★ &amp; above</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold bg-slate-50 outline-none"
            >
              <option value="relevance">Relevance</option>
              <option value="popularity">Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          {query.trim() ? (
            <>
              Found <strong className="text-slate-900">{totalCount}</strong> results for &ldquo;
              <strong className="text-brand-700">{query}</strong>&rdquo;
            </>
          ) : (
            <>
              Showing <strong className="text-slate-900">{totalCount}</strong> marketplace results
            </>
          )}
        </p>
        {(query || categoryFilter !== 'all' || maxPrice < 80000 || minRating > 0) && (
          <button
            type="button"
            onClick={resetAll}
            className="text-xs font-bold text-brand-700 hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse space-y-3">
              <div className="h-44 bg-slate-200 rounded-xl" />
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : totalCount === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-card max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">No Matching Results Found</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            We couldn&apos;t find any products, restaurants, or vendors matching &ldquo;{query}&rdquo;.
            Try searching for &ldquo;Smartphone&rdquo;, &ldquo;Biryani&rdquo;, &ldquo;Atta&rdquo;, or &ldquo;Helmet&rdquo;.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {['Smartphone', 'Biryani', 'Headphones', 'Helmet', 'Coffee'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  triggerSearch(term);
                }}
                className="text-xs font-bold bg-brand-50 hover:bg-brand-100 text-brand-800 px-3.5 py-1.5 rounded-full"
              >
                {term}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-6 py-2.5 rounded-xl"
          >
            Reset Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {results.products.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">
                Products ({results.products.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                {results.products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {results.restaurants.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">
                Restaurants ({results.restaurants.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {results.restaurants.map((r) => (
                  <RestaurantCard key={r.id} restaurant={r} />
                ))}
              </div>
            </section>
          )}

          {results.vendors.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">
                Vendors ({results.vendors.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.vendors.map((v) => (
                  <Link
                    key={v.id}
                    to={`/category/${v.category}`}
                    className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex items-center gap-4 hover:border-brand-300 transition-colors"
                  >
                    <SmartImage src={v.logo} alt={v.name} className="w-14 h-14 rounded-xl shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 truncate">{v.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Store className="w-3 h-3" /> {v.location}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 mt-1">
                        <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" /> {v.rating}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
