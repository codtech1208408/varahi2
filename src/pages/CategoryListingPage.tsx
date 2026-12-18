import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Star,
  RotateCcw,
  Plus,
  Minus,
  Utensils,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getLiveProducts } from '../data/products';
import { RESTAURANTS } from '../data/restaurants';
import { ProductCard } from '../components/common/ProductCard';
import { RestaurantCard } from '../components/common/RestaurantCard';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';
import { CategorySlug } from '../types';

export const CategoryListingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { cart, addToCart, updateCartQuantity } = useStore();

  const [categoriesList, setCategoriesList] = useState(CATEGORIES);
  const normSlug = (s: string) => decodeURIComponent(s || '').toLowerCase().replace(/[\s-]+/g, '-').trim();
  const category =
    categoriesList.find(
      (c) => normSlug(c.slug) === normSlug(slug || '') || normSlug(c.name) === normSlug(slug || '')
    ) || categoriesList[0];
  const isFood = category.slug === 'food';
  const isRestaurants = normSlug(slug || '') === 'restaurants' || normSlug(slug || '') === 'restaurant' || normSlug(slug || '') === 'food';

  const [restaurantVendors, setRestaurantVendors] = useState<Array<{ id: string; storeName?: string; name?: string; category?: string; city?: string; location?: string; logo?: string; status?: string; approvalStatus?: string }>>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [selectedDish, setSelectedDish] = useState<(typeof dbProducts)[number] | null>(null);

  useEffect(() => {
    setSelectedRestaurantId(null);
    if (!isRestaurants) return;
    const filterRestaurants = (list: typeof restaurantVendors) =>
      list.filter(
        (v) =>
          Boolean((v.storeName || v.name || '').trim()) &&
          v.status !== 'Suspended' &&
          v.approvalStatus !== 'Rejected' &&
          (String(v.category || '').toLowerCase().includes('restaurant') ||
            String(v.category || '').toLowerCase().includes('food'))
      );
    try {
      const localRaw = localStorage.getItem('varahi_admin_vendors');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) setRestaurantVendors(filterRestaurants(parsed));
      }
    } catch {
      // ignore
    }
    Promise.all([
      fetch('/api/v1/store/varahi_admin_vendors').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_vendor_products').then((r) => r.json()).catch(() => null),
    ]).then(([vendorsRes, productsRes]) => {
      const adminList = vendorsRes?.ok && Array.isArray(vendorsRes.value) ? filterRestaurants(vendorsRes.value) : [];
      const vendorMap = new Map(adminList.map((v) => [v.id, v]));

      if (productsRes?.ok && Array.isArray(productsRes.value)) {
        productsRes.value.forEach((p: { vendorId?: string; vendorName?: string; category?: string; image?: string }) => {
          if (!p || !p.vendorId || !p.vendorName || !p.vendorName.trim()) return;
          const cat = String(p.category || '').toLowerCase();
          if (!cat.includes('food') && !cat.includes('restaurant')) return;
          if (!vendorMap.has(p.vendorId)) {
            vendorMap.set(p.vendorId, {
              id: p.vendorId,
              storeName: p.vendorName,
              name: p.vendorName,
              category: p.category,
              logo: p.image,
            });
          }
        });
      }

      setRestaurantVendors(Array.from(vendorMap.values()));
    });
  }, [slug, isRestaurants]);

  const [query, setQuery] = useState('');
  const [selectedSub, setSelectedSub] = useState('All');
  const [dbProducts, setDbProducts] = useState(() => getLiveProducts());

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value) && res.value.length > 0) {
          setCategoriesList(res.value);
        }
      })
      .catch(() => {});
    fetch('/api/v1/store/varahi_vendor_products')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value) && res.value.length > 0) {
          const base = getLiveProducts();
          const map = new Map(base.map((p) => [p.id, p]));
          res.value.forEach((p: typeof base[number]) => {
            if (p && p.id) map.set(p.id, p);
          });
          setDbProducts(Array.from(map.values()));
        }
      })
      .catch(() => {});
  }, []);
  const [maxPrice, setMaxPrice] = useState<number>(1000000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [vegOnly, setVegOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery('');
    setSelectedSub('All');
    setMaxPrice(isFood ? 1000 : 1000000);
    setMinRating(0);
    setSortBy('relevance');
    setVegOnly(false);
  }, [slug, isFood]);

  const categoryProducts = useMemo(() => {
    let list = dbProducts.filter((p) => {
      const norm = (s: string) => s.toLowerCase().replace('groceries', 'grocery').replace(/[\s-]+/g, '-').trim();
      const stemKey = (s: string) =>
        s
          .toLowerCase()
          .replace(/[\s-]+/g, ' ')
          .split(' ')
          .filter((w) => w && w !== 'and')
          .map((w) => w.replace(/s$/, ''))
          .join('-');
      const pCat = norm(p.category || '');
      const pStem = stemKey(p.category || '');
      const targetSlug = norm(category.slug || '');
      const targetName = norm(category.name || '');
      const rawSlug = norm(decodeURIComponent(slug || ''));
      const targetStem = stemKey(category.name || category.slug || '');
      const selectedRestaurant = restaurantVendors.find((v) => v.id === selectedRestaurantId) || null;

  if (isRestaurants) {
    const menuItems = selectedRestaurant
      ? dbProducts.filter((p) => {
          const matchesVendor =
            p.vendorId === selectedRestaurant.id ||
            (p.vendorName || '').toLowerCase() ===
              (selectedRestaurant.storeName || selectedRestaurant.name || '').toLowerCase();
          const c = (p.category || '').toLowerCase();
          return matchesVendor && (c.includes('food') || c.includes('restaurant'));
        })
      : [];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="hidden sm:block rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-700 text-white p-6 sm:p-8 shadow-lg">
          <div className="text-xs text-brand-200 font-semibold mb-1.5">
            <Link to="/" className="hover:text-white">Home</Link> /{' '}
            <span>Restaurants</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {selectedRestaurant ? selectedRestaurant.storeName || selectedRestaurant.name : 'Restaurants Near You'}
          </h1>
          <p className="text-sm text-brand-100 mt-1">
            {selectedRestaurant
              ? `${selectedRestaurant.city || selectedRestaurant.location || 'Local'} • Menu`
              : 'Select a restaurant to view its menu and order'}
          </p>
        </div>

        {selectedRestaurant ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedRestaurantId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl"
            >
              ← Back to Restaurants
            </button>
            {menuItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                <p className="text-sm font-bold text-slate-700">No menu items added by this restaurant yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {menuItems.map((product) => {
                  const cartItem = cart.find((c) => c.productId === product.id);
                  return (
                    <div
                      key={product.id}
                      onClick={() => setSelectedDish(product)}
                      className="cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover overflow-hidden flex flex-col transition-all"
                    >
                      <div className="relative h-32 sm:h-40 bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={product.images?.[0] || ''}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2">
                            {product.name}
                          </h3>
                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 mt-0.5">
                              ★ {product.rating}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums">
                            ₹{product.price}
                          </span>
                          {cartItem ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 bg-brand-700 text-white rounded-lg px-2 py-1 text-xs font-extrabold"
                            >
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                              >
                                -
                              </button>
                              <span>{cartItem.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart({
                                  itemType: 'product',
                                  productId: product.id,
                                  name: product.name,
                                  image: product.images?.[0] || '',
                                  price: product.price,
                                  originalPrice: product.originalPrice,
                                  vendorId: product.vendorId,
                                  vendorName: product.vendorName,
                                  category: product.category,
                                });
                              }}
                              className="px-3 py-1 rounded-lg border border-brand-700 text-brand-700 hover:bg-brand-700 hover:text-white text-[11px] font-extrabold transition-colors"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Swiggy-style Dish Detail Bottom Sheet / Modal */}
            {selectedDish && (
              <div
                onClick={() => setSelectedDish(null)}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200"
                >
                  <div className="relative h-56 sm:h-64 bg-slate-100">
                    <SmartImage
                      src={selectedDish.images?.[0] || ''}
                      alt={selectedDish.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedDish(null)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-800 font-bold flex items-center justify-center shadow"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {selectedDish.name}
                        </h3>
                        <p className="text-base font-extrabold text-brand-700 mt-0.5 tabular-nums">
                          ₹{selectedDish.price}
                        </p>
                      </div>
                      {(() => {
                        const cartItem = cart.find((c) => c.productId === selectedDish.id);
                        return cartItem ? (
                          <div className="inline-flex items-center gap-2.5 bg-brand-700 text-white rounded-xl px-3.5 py-2 text-sm font-extrabold shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{cartItem.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemType: 'product',
                                productId: selectedDish.id,
                                name: selectedDish.name,
                                image: selectedDish.images?.[0] || '',
                                price: selectedDish.price,
                                originalPrice: selectedDish.originalPrice,
                                vendorId: selectedDish.vendorId,
                                vendorName: selectedDish.vendorName,
                                category: selectedDish.category,
                              })
                            }
                            className="px-5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-extrabold shadow shrink-0"
                          >
                            ADD
                          </button>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                      {selectedDish.rating > 0 && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md">
                          ★ {selectedDish.rating} ({selectedDish.reviewCount || 0})
                        </span>
                      )}
                      {selectedDish.variants?.[0]?.label && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {selectedDish.variants[0].label}
                        </span>
                      )}
                      {Object.entries(selectedDish.specs || {})
                        .slice(0, 2)
                        .map(([k, v]) => (
                          <span key={k} className="bg-brand-50 text-brand-700 px-2 py-0.5 rounded-md">
                            {k}: {String(v)}
                          </span>
                        ))}
                    </div>

                    {selectedDish.description && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {selectedDish.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {/* Swiggy-style Horizontal Scrollable Food Items */}
            {(() => {
              const foodDishes = dbProducts.filter((p) => {
                const c = (p.category || '').toLowerCase();
                return c.includes('food') || c.includes('restaurant');
              });
              if (foodDishes.length === 0) return null;
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                      What&apos;s on your mind?
                    </h2>
                    <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                      {foodDishes.length} Items
                    </span>
                  </div>
                  <div className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                    {foodDishes.map((dish) => (
                      <Link
                        key={dish.id}
                        to={`/product/${dish.id}`}
                        className="group shrink-0 w-20 sm:w-28 flex flex-col items-center text-center gap-1.5"
                      >
                        <div className="w-18 h-18 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-brand-100 group-hover:border-brand-600 shadow-sm bg-white transition-all">
                          <SmartImage
                            src={dish.images?.[0] || ''}
                            alt={dish.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-700 line-clamp-1 w-full">
                          {dish.name}
                        </span>
                        <span className="text-[11px] font-extrabold text-brand-700">
                          ₹{dish.price}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Restaurants Near You */}
            <div className="space-y-3">
              <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                Restaurants to explore
              </h2>
              {restaurantVendors.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                  <p className="text-sm font-bold text-slate-700">No registered restaurants found yet.</p>
                </div>
              ) : (
                <>
                  {/* Mobile Horizontal Scrollable Restaurant Cards */}
                  <div className="sm:hidden flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="shrink-0 w-44 text-left bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card active:scale-[0.98] transition-all flex flex-col"
                      >
                        <div className="relative h-24 w-full bg-slate-100 overflow-hidden">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <h3 className="font-extrabold text-sm text-slate-900 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <p className="text-[11px] font-bold text-brand-700 truncate">{v.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Desktop Grid Cards */}
                  <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="group text-left bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-card hover:shadow-card-hover hover:border-brand-300 transition-all flex flex-col"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
                        </div>
                        <div className="p-4 space-y-1 flex-1 w-full">
                          <h3 className="font-extrabold text-base text-slate-900 group-hover:text-brand-700 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <span className="truncate text-brand-700">{v.category}</span>
                          </div>
                          {(v.city || v.location) && (
                            <p className="text-xs text-slate-500 truncate">{v.city || v.location}</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
        pCat === targetSlug ||
        pCat === targetName ||
        pCat === rawSlug ||
        (pStem.length > 0 && pStem === targetStem)
      );
    });
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.vendorName.toLowerCase().includes(q)
      );
    }
    if (selectedSub !== 'All') {
      const subLower = selectedSub.toLowerCase().trim();
      const subStem = subLower.replace(/ies$/, 'y').replace(/s$/, '');
      list = list.filter(
        (p) =>
          (p.subcategory || '').toLowerCase().trim() === subLower ||
          p.name.toLowerCase().includes(subLower) ||
          (subStem.length >= 3 && p.name.toLowerCase().includes(subStem))
      );
    }
    list = list.filter((p) => p.price <= maxPrice && p.rating >= minRating);

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [dbProducts, category.slug, query, selectedSub, maxPrice, minRating, sortBy]);

  const filteredRestaurants = useMemo(() => {
    if (!isFood) return [];
    let list = [...RESTAURANTS];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.menu.some((m) => m.name.toLowerCase().includes(q))
      );
    }
    list = list.filter((r) => r.rating >= minRating);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'price-asc') list.sort((a, b) => a.costForTwo - b.costForTwo);
    if (sortBy === 'price-desc') list.sort((a, b) => b.costForTwo - a.costForTwo);
    return list;
  }, [isFood, query, minRating, sortBy]);

  const popularDishes = useMemo(() => {
    if (!isFood) return [];
    let dishes = RESTAURANTS.flatMap((r) => r.menu);
    if (query.trim()) {
      const q = query.toLowerCase();
      dishes = dishes.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.restaurantName.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      );
    }
    if (vegOnly) dishes = dishes.filter((d) => d.isVeg);
    dishes = dishes.filter((d) => d.price <= maxPrice && d.rating >= minRating);
    if (sortBy === 'price-asc') dishes.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') dishes.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') dishes.sort((a, b) => b.rating - a.rating);
    return dishes;
  }, [isFood, query, vegOnly, maxPrice, minRating, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedSub('All');
    setMaxPrice(isFood ? 1000 : 1000000);
    setMinRating(0);
    setSortBy('relevance');
    setVegOnly(false);
  };

  const FilterPanel = (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm">
          <SlidersHorizontal className="w-4 h-4 text-brand-700" />
          Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Search inside category */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
          Search in {category.shortName}
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isFood ? 'Biryani, pizza, cafe...' : 'Brand, product, vendor...'}
            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:border-brand-600 outline-none"
          />
        </div>
      </div>

      {/* Subcategories */}
      {!isFood && (
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Subcategory
          </label>
          <div className="space-y-1.5">
            {['All', ...category.subcategories].map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSub(sub)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  selectedSub === sub
                    ? 'bg-brand-700 text-white'
                    : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Veg Only Toggle for Food */}
      {isFood && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
          <span className="text-xs font-bold text-emerald-900">Pure Veg Dishes Only</span>
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
              vegOnly ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                vegOnly ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      )}

      {/* Price Filter */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold uppercase tracking-wider text-slate-400">Max Price</span>
          <span className="font-extrabold text-brand-700 tabular-nums">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={isFood ? 100 : 200}
          max={isFood ? 1000 : 1000000}
          step={isFood ? 50 : 500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-brand-700"
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-1">
          <span>₹{isFood ? 100 : 200}</span>
          <span>₹{isFood ? '1,000' : '80,000'}</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
          Minimum Rating
        </label>
        <div className="space-y-1.5">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.5★ & above', value: 4.5 },
            { label: '4.0★ & above', value: 4.0 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                minRating === opt.value
                  ? 'border-brand-600 bg-brand-50 text-brand-800'
                  : 'border-slate-200 text-slate-600 hover:border-brand-300'
              }`}
            >
              <span>{opt.label}</span>
              <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const selectedRestaurant = restaurantVendors.find((v) => v.id === selectedRestaurantId) || null;

  if (isRestaurants) {
    const menuItems = selectedRestaurant
      ? dbProducts.filter((p) => {
          const matchesVendor =
            p.vendorId === selectedRestaurant.id ||
            (p.vendorName || '').toLowerCase() ===
              (selectedRestaurant.storeName || selectedRestaurant.name || '').toLowerCase();
          const c = (p.category || '').toLowerCase();
          return matchesVendor && (c.includes('food') || c.includes('restaurant'));
        })
      : [];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="hidden sm:block rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-700 text-white p-6 sm:p-8 shadow-lg">
          <div className="text-xs text-brand-200 font-semibold mb-1.5">
            <Link to="/" className="hover:text-white">Home</Link> /{' '}
            <span>Restaurants</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {selectedRestaurant ? selectedRestaurant.storeName || selectedRestaurant.name : 'Restaurants Near You'}
          </h1>
          <p className="text-sm text-brand-100 mt-1">
            {selectedRestaurant
              ? `${selectedRestaurant.city || selectedRestaurant.location || 'Local'} • Menu`
              : 'Select a restaurant to view its menu and order'}
          </p>
        </div>

        {selectedRestaurant ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedRestaurantId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl"
            >
              ← Back to Restaurants
            </button>
            {menuItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                <p className="text-sm font-bold text-slate-700">No menu items added by this restaurant yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {menuItems.map((product) => {
                  const cartItem = cart.find((c) => c.productId === product.id);
                  return (
                    <div
                      key={product.id}
                      onClick={() => setSelectedDish(product)}
                      className="cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover overflow-hidden flex flex-col transition-all"
                    >
                      <div className="relative h-32 sm:h-40 bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={product.images?.[0] || ''}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2">
                            {product.name}
                          </h3>
                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 mt-0.5">
                              ★ {product.rating}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums">
                            ₹{product.price}
                          </span>
                          {cartItem ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 bg-brand-700 text-white rounded-lg px-2 py-1 text-xs font-extrabold"
                            >
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                              >
                                -
                              </button>
                              <span>{cartItem.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart({
                                  itemType: 'product',
                                  productId: product.id,
                                  name: product.name,
                                  image: product.images?.[0] || '',
                                  price: product.price,
                                  originalPrice: product.originalPrice,
                                  vendorId: product.vendorId,
                                  vendorName: product.vendorName,
                                  category: product.category,
                                });
                              }}
                              className="px-3 py-1 rounded-lg border border-brand-700 text-brand-700 hover:bg-brand-700 hover:text-white text-[11px] font-extrabold transition-colors"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Swiggy-style Dish Detail Bottom Sheet / Modal */}
            {selectedDish && (
              <div
                onClick={() => setSelectedDish(null)}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200"
                >
                  <div className="relative h-56 sm:h-64 bg-slate-100">
                    <SmartImage
                      src={selectedDish.images?.[0] || ''}
                      alt={selectedDish.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedDish(null)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-800 font-bold flex items-center justify-center shadow"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {selectedDish.name}
                        </h3>
                        <p className="text-base font-extrabold text-brand-700 mt-0.5 tabular-nums">
                          ₹{selectedDish.price}
                        </p>
                      </div>
                      {(() => {
                        const cartItem = cart.find((c) => c.productId === selectedDish.id);
                        return cartItem ? (
                          <div className="inline-flex items-center gap-2.5 bg-brand-700 text-white rounded-xl px-3.5 py-2 text-sm font-extrabold shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{cartItem.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemType: 'product',
                                productId: selectedDish.id,
                                name: selectedDish.name,
                                image: selectedDish.images?.[0] || '',
                                price: selectedDish.price,
                                originalPrice: selectedDish.originalPrice,
                                vendorId: selectedDish.vendorId,
                                vendorName: selectedDish.vendorName,
                                category: selectedDish.category,
                              })
                            }
                            className="px-5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-extrabold shadow shrink-0"
                          >
                            ADD
                          </button>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                      {selectedDish.rating > 0 && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md">
                          ★ {selectedDish.rating} ({selectedDish.reviewCount || 0})
                        </span>
                      )}
                      {selectedDish.variants?.[0]?.label && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {selectedDish.variants[0].label}
                        </span>
                      )}
                      {Object.entries(selectedDish.specs || {})
                        .slice(0, 2)
                        .map(([k, v]) => (
                          <span key={k} className="bg-brand-50 text-brand-700 px-2 py-0.5 rounded-md">
                            {k}: {String(v)}
                          </span>
                        ))}
                    </div>

                    {selectedDish.description && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {selectedDish.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {/* Swiggy-style Horizontal Scrollable Food Items */}
            {(() => {
              const foodDishes = dbProducts.filter((p) => {
                const c = (p.category || '').toLowerCase();
                return c.includes('food') || c.includes('restaurant');
              });
              if (foodDishes.length === 0) return null;
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                      What&apos;s on your mind?
                    </h2>
                    <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                      {foodDishes.length} Items
                    </span>
                  </div>
                  <div className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                    {foodDishes.map((dish) => (
                      <Link
                        key={dish.id}
                        to={`/product/${dish.id}`}
                        className="group shrink-0 w-20 sm:w-28 flex flex-col items-center text-center gap-1.5"
                      >
                        <div className="w-18 h-18 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-brand-100 group-hover:border-brand-600 shadow-sm bg-white transition-all">
                          <SmartImage
                            src={dish.images?.[0] || ''}
                            alt={dish.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-700 line-clamp-1 w-full">
                          {dish.name}
                        </span>
                        <span className="text-[11px] font-extrabold text-brand-700">
                          ₹{dish.price}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Restaurants Near You */}
            <div className="space-y-3">
              <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                Restaurants to explore
              </h2>
              {restaurantVendors.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                  <p className="text-sm font-bold text-slate-700">No registered restaurants found yet.</p>
                </div>
              ) : (
                <>
                  {/* Mobile Horizontal Scrollable Restaurant Cards */}
                  <div className="sm:hidden flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="shrink-0 w-44 text-left bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card active:scale-[0.98] transition-all flex flex-col"
                      >
                        <div className="relative h-24 w-full bg-slate-100 overflow-hidden">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <h3 className="font-extrabold text-sm text-slate-900 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <p className="text-[11px] font-bold text-brand-700 truncate">{v.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Desktop Grid Cards */}
                  <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="group text-left bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-card hover:shadow-card-hover hover:border-brand-300 transition-all flex flex-col"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
                        </div>
                        <div className="p-4 space-y-1 flex-1 w-full">
                          <h3 className="font-extrabold text-base text-slate-900 group-hover:text-brand-700 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <span className="truncate text-brand-700">{v.category}</span>
                          </div>
                          {(v.city || v.location) && (
                            <p className="text-xs text-slate-500 truncate">{v.city || v.location}</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Category Banner */}
      <div
        className={`relative rounded-3xl overflow-hidden bg-gradient-to-r ${category.bannerGradient || 'from-brand-900 via-brand-800 to-purple-700'} text-white p-6 sm:p-10 shadow-lg`}
      >
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-bold text-white/80 mb-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link to="/categories" className="hover:text-white">
              Categories
            </Link>
            <span>/</span>
            <span className="text-gold-300">{category.shortName}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold">{category.name}</h1>
          <p className="text-sm sm:text-base text-white/90 mt-2">{category.description}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {category.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSub(sub === selectedSub ? 'All' : sub)}
                className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                  selectedSub === sub
                    ? 'bg-gold-400 text-slate-950'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sort & Mobile Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 bg-brand-50 text-brand-800 text-xs font-bold px-3.5 py-2 rounded-xl border border-brand-200"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <p className="text-sm font-semibold text-slate-700">
            {isFood ? (
              <>
                Showing <strong className="text-slate-900">{filteredRestaurants.length}</strong>{' '}
                restaurants &amp; <strong className="text-slate-900">{popularDishes.length}</strong>{' '}
                dishes
              </>
            ) : (
              <>
                Showing <strong className="text-slate-900">{categoryProducts.length}</strong>{' '}
                products in {category.shortName}
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 outline-none focus:border-brand-600"
          >
            <option value="relevance">Relevance</option>
            <option value="rating">Top Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-28">{FilterPanel}</aside>

        <div className="lg:col-span-9 space-y-10">
          {isFood ? (
            <>
              {/* Restaurants Grid */}
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-brand-700" /> Top Restaurants
                </h2>
                {filteredRestaurants.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                    <p className="font-bold text-slate-800">No restaurants match your filter.</p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 text-sm font-bold text-brand-700 hover:underline"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {filteredRestaurants.map((rest) => (
                      <RestaurantCard key={rest.id} restaurant={rest} />
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Order Food Dishes */}
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-4">
                  Popular Dishes Available Now
                </h2>
                {popularDishes.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                    <p className="font-bold text-slate-800">No dishes match your filters.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {popularDishes.map((dish) => {
                      const cartId = `${dish.id}__default`;
                      const inCart = cart.find((c) => c.id === cartId);
                      const selectedRestaurant = restaurantVendors.find((v) => v.id === selectedRestaurantId) || null;

  if (isRestaurants) {
    const menuItems = selectedRestaurant
      ? dbProducts.filter((p) => {
          const matchesVendor =
            p.vendorId === selectedRestaurant.id ||
            (p.vendorName || '').toLowerCase() ===
              (selectedRestaurant.storeName || selectedRestaurant.name || '').toLowerCase();
          const c = (p.category || '').toLowerCase();
          return matchesVendor && (c.includes('food') || c.includes('restaurant'));
        })
      : [];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="hidden sm:block rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-700 text-white p-6 sm:p-8 shadow-lg">
          <div className="text-xs text-brand-200 font-semibold mb-1.5">
            <Link to="/" className="hover:text-white">Home</Link> /{' '}
            <span>Restaurants</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {selectedRestaurant ? selectedRestaurant.storeName || selectedRestaurant.name : 'Restaurants Near You'}
          </h1>
          <p className="text-sm text-brand-100 mt-1">
            {selectedRestaurant
              ? `${selectedRestaurant.city || selectedRestaurant.location || 'Local'} • Menu`
              : 'Select a restaurant to view its menu and order'}
          </p>
        </div>

        {selectedRestaurant ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedRestaurantId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3.5 py-2 rounded-xl"
            >
              ← Back to Restaurants
            </button>
            {menuItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                <p className="text-sm font-bold text-slate-700">No menu items added by this restaurant yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {menuItems.map((product) => {
                  const cartItem = cart.find((c) => c.productId === product.id);
                  return (
                    <div
                      key={product.id}
                      onClick={() => setSelectedDish(product)}
                      className="cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover overflow-hidden flex flex-col transition-all"
                    >
                      <div className="relative h-32 sm:h-40 bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={product.images?.[0] || ''}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2">
                            {product.name}
                          </h3>
                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 mt-0.5">
                              ★ {product.rating}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums">
                            ₹{product.price}
                          </span>
                          {cartItem ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 bg-brand-700 text-white rounded-lg px-2 py-1 text-xs font-extrabold"
                            >
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                              >
                                -
                              </button>
                              <span>{cartItem.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart({
                                  itemType: 'product',
                                  productId: product.id,
                                  name: product.name,
                                  image: product.images?.[0] || '',
                                  price: product.price,
                                  originalPrice: product.originalPrice,
                                  vendorId: product.vendorId,
                                  vendorName: product.vendorName,
                                  category: product.category,
                                });
                              }}
                              className="px-3 py-1 rounded-lg border border-brand-700 text-brand-700 hover:bg-brand-700 hover:text-white text-[11px] font-extrabold transition-colors"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Swiggy-style Dish Detail Bottom Sheet / Modal */}
            {selectedDish && (
              <div
                onClick={() => setSelectedDish(null)}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200"
                >
                  <div className="relative h-56 sm:h-64 bg-slate-100">
                    <SmartImage
                      src={selectedDish.images?.[0] || ''}
                      alt={selectedDish.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedDish(null)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-800 font-bold flex items-center justify-center shadow"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {selectedDish.name}
                        </h3>
                        <p className="text-base font-extrabold text-brand-700 mt-0.5 tabular-nums">
                          ₹{selectedDish.price}
                        </p>
                      </div>
                      {(() => {
                        const cartItem = cart.find((c) => c.productId === selectedDish.id);
                        return cartItem ? (
                          <div className="inline-flex items-center gap-2.5 bg-brand-700 text-white rounded-xl px-3.5 py-2 text-sm font-extrabold shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{cartItem.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemType: 'product',
                                productId: selectedDish.id,
                                name: selectedDish.name,
                                image: selectedDish.images?.[0] || '',
                                price: selectedDish.price,
                                originalPrice: selectedDish.originalPrice,
                                vendorId: selectedDish.vendorId,
                                vendorName: selectedDish.vendorName,
                                category: selectedDish.category,
                              })
                            }
                            className="px-5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-extrabold shadow shrink-0"
                          >
                            ADD
                          </button>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                      {selectedDish.rating > 0 && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md">
                          ★ {selectedDish.rating} ({selectedDish.reviewCount || 0})
                        </span>
                      )}
                      {selectedDish.variants?.[0]?.label && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {selectedDish.variants[0].label}
                        </span>
                      )}
                      {Object.entries(selectedDish.specs || {})
                        .slice(0, 2)
                        .map(([k, v]) => (
                          <span key={k} className="bg-brand-50 text-brand-700 px-2 py-0.5 rounded-md">
                            {k}: {String(v)}
                          </span>
                        ))}
                    </div>

                    {selectedDish.description && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {selectedDish.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {/* Swiggy-style Horizontal Scrollable Food Items */}
            {(() => {
              const foodDishes = dbProducts.filter((p) => {
                const c = (p.category || '').toLowerCase();
                return c.includes('food') || c.includes('restaurant');
              });
              if (foodDishes.length === 0) return null;
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                      What&apos;s on your mind?
                    </h2>
                    <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                      {foodDishes.length} Items
                    </span>
                  </div>
                  <div className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                    {foodDishes.map((dish) => (
                      <Link
                        key={dish.id}
                        to={`/product/${dish.id}`}
                        className="group shrink-0 w-20 sm:w-28 flex flex-col items-center text-center gap-1.5"
                      >
                        <div className="w-18 h-18 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-brand-100 group-hover:border-brand-600 shadow-sm bg-white transition-all">
                          <SmartImage
                            src={dish.images?.[0] || ''}
                            alt={dish.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-700 line-clamp-1 w-full">
                          {dish.name}
                        </span>
                        <span className="text-[11px] font-extrabold text-brand-700">
                          ₹{dish.price}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Restaurants Near You */}
            <div className="space-y-3">
              <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                Restaurants to explore
              </h2>
              {restaurantVendors.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-card">
                  <p className="text-sm font-bold text-slate-700">No registered restaurants found yet.</p>
                </div>
              ) : (
                <>
                  {/* Mobile Horizontal Scrollable Restaurant Cards */}
                  <div className="sm:hidden flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="shrink-0 w-44 text-left bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card active:scale-[0.98] transition-all flex flex-col"
                      >
                        <div className="relative h-24 w-full bg-slate-100 overflow-hidden">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <h3 className="font-extrabold text-sm text-slate-900 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <p className="text-[11px] font-bold text-brand-700 truncate">{v.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Desktop Grid Cards */}
                  <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {restaurantVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedRestaurantId(v.id)}
                        className="group text-left bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-card hover:shadow-card-hover hover:border-brand-300 transition-all flex flex-col"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <SmartImage
                            src={v.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                            alt={v.storeName || v.name || 'Restaurant'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
                        </div>
                        <div className="p-4 space-y-1 flex-1 w-full">
                          <h3 className="font-extrabold text-base text-slate-900 group-hover:text-brand-700 truncate">
                            {v.storeName || v.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <span className="truncate text-brand-700">{v.category}</span>
                          </div>
                          {(v.city || v.location) && (
                            <p className="text-xs text-slate-500 truncate">{v.city || v.location}</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
                        <div
                          key={dish.id}
                          className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card flex gap-4 items-center"
                        >
                          <SmartImage
                            src={dish.image}
                            alt={dish.name}
                            className="w-24 h-24 rounded-xl shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                                  dish.isVeg ? 'border-emerald-600' : 'border-rose-600'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    dish.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                                  }`}
                                />
                              </span>
                              <Link
                                to={`/restaurant/${dish.restaurantId}`}
                                className="text-[11px] font-bold text-brand-700 hover:underline truncate"
                              >
                                {dish.restaurantName}
                              </Link>
                            </div>
                            <h3 className="font-bold text-sm text-slate-900 mt-1 line-clamp-1">
                              {dish.name}
                            </h3>
                            <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                              {dish.description}
                            </p>
                            <div className="flex items-center justify-between mt-3">
                              <span className="font-extrabold text-slate-900 text-sm">
                                ₹{dish.price}
                              </span>
                              {!dish.available ? (
                                <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                                  Sold Out
                                </span>
                              ) : inCart ? (
                                <div className="inline-flex items-center bg-brand-700 text-white rounded-lg overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(cartId, -1)}
                                    className="p-1.5 hover:bg-brand-800"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2 text-xs font-bold">{inCart.quantity}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(cartId, 1)}
                                    className="p-1.5 hover:bg-brand-800"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart({
                                      itemType: 'food',
                                      productId: dish.id,
                                      name: dish.name,
                                      image: dish.image,
                                      price: dish.price,
                                      originalPrice: dish.originalPrice || dish.price,
                                      vendorId: dish.restaurantId,
                                      vendorName: dish.restaurantName,
                                      isVeg: dish.isVeg,
                                      category: 'food',
                                    })
                                  }
                                  className="bg-brand-50 hover:bg-brand-700 text-brand-800 hover:text-white border border-brand-200 text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors"
                                >
                                  + Add
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : categoryProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-card">
              <h3 className="text-lg font-extrabold text-slate-900">No Matching Products</h3>
              <p className="text-sm text-slate-500 mt-1">
                Try increasing the max price or clearing your filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-5 py-2.5 rounded-xl"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="w-80 max-w-[90vw] bg-[#F8F7FC] h-full p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="font-extrabold text-slate-900">Filter Results</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-xl bg-white border border-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
