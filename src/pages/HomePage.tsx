import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ShieldCheck,
  Truck,
  Headphones,
  Store,
  MousePointerClick,
  Sparkles,
  Flame,
  Utensils,
  Zap,
  Tag,
  Heart,
  Smartphone,
  ReceiptIndianRupee,
  LayoutGrid,
  Car,
  Shirt,
  ShoppingBasket,
  Star,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getLiveProducts } from '../data/products';
import { RESTAURANTS } from '../data/restaurants';
import { getLiveCoupons, VENDORS } from '../data/vendors';
import { ProductCard } from '../components/common/ProductCard';
import { RestaurantCard } from '../components/common/RestaurantCard';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    badge: 'MEGA SHOPPING SALE',
    title: 'Up to 70% OFF Across Electronics, Fashion & Auto',
    subtitle:
      'Shop directly from verified local & national vendors with instant checkout, buyer protection, and express doorstep delivery.',
    ctaPrimary: { label: 'Shop Now', to: '/category/electronics' },
    ctaSecondary: { label: 'Explore Categories', to: '/categories' },
    gradient: 'from-brand-950 via-brand-800 to-purple-700',
    image:
      'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1000&q=80',
    highlight: 'Extra ₹250 OFF with code VARAHI50',
  },
  {
    id: 'slide-2',
    badge: 'EXPRESS FOOD DELIVERY',
    title: 'Craving Something Delicious? Delivered in 25 Mins!',
    subtitle:
      'Explore top-rated biryanis, woodfire pizzas, healthy bowls & South Indian classics hot from neighborhood kitchens.',
    ctaPrimary: { label: 'Order Food Now', to: '/category/food' },
    ctaSecondary: { label: 'View Restaurants', to: '/category/food' },
    gradient: 'from-orange-700 via-rose-700 to-brand-900',
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
    highlight: '25% OFF on Food • Code FOODIE25',
  },
  {
    id: 'slide-3',
    badge: 'RECHARGE & UTILITY HUB',
    title: 'Zero-Fee Mobile Recharge, DTH & Electricity Bills',
    subtitle:
      'Pay Jio, Airtel, Vi, KSEB & broadband bills in 10 seconds and earn instant cashback directly in your VARAHI Wallet.',
    ctaPrimary: { label: 'Pay Bills Now', to: '/recharge-bills' },
    ctaSecondary: { label: 'View Offers', to: '/offers' },
    gradient: 'from-indigo-950 via-brand-800 to-teal-700',
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80',
    highlight: 'Up to ₹50 Cashback on First Bill Payment',
  },
];

export const HomePage: React.FC = () => {
  const { showToast, isInWishlist, toggleWishlist } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [dbProducts, setDbProducts] = useState<ReturnType<typeof getLiveProducts>>(() => {
    try {
      const cached = sessionStorage.getItem('varahi_products_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return getLiveProducts();
  });
  const [verifiedVendors, setVerifiedVendors] = useState<typeof VENDORS>(() => {
    try {
      const v = sessionStorage.getItem('varahi_public_vendors_cache');
      if (v) {
        const parsed = JSON.parse(v);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [homeRestaurants, setHomeRestaurants] = useState<Array<{ id: string; name: string; image: string; category: string }>>(() => {
    try {
      const cached = sessionStorage.getItem('varahi_home_restaurants_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/v1/public/vendors').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_admin_vendors').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_vendor_products').then((r) => r.json()).catch(() => null),
      fetch('/api/v1/store/varahi_category_requests').then((r) => r.json()).catch(() => null),
    ]).then(([publicVendorsRes, vendorsRes, productsRes, reqsRes]) => {
      const publicList = publicVendorsRes?.ok && Array.isArray(publicVendorsRes.value) ? publicVendorsRes.value : [];
      const vendorMap = new Map<string, (typeof VENDORS)[number]>();
      publicList
        .filter((v: { storeName?: string; name?: string; status?: string; approvalStatus?: string }) =>
          Boolean((v.storeName || v.name || '').trim()) && v.status !== 'Suspended' && v.approvalStatus !== 'Rejected'
        )
        .forEach((v: { id: string; storeName?: string; name?: string; category?: string; city?: string; location?: string; logo?: string; rating?: number; deliveryTime?: string }) => {
          vendorMap.set(v.id, {
            id: v.id,
            name: v.storeName || v.name || '',
            category: (v.category || '').toLowerCase() as (typeof VENDORS)[number]['category'],
            location: v.city || v.location || '',
            logo: v.logo || '',
            rating: v.rating || 0,
            reviewCount: 0,
            verified: true,
            joinedYear: 2025,
            responseTime: '',
          });
        });
      if (productsRes?.ok && Array.isArray(productsRes.value)) {
        setDbProducts(productsRes.value);
        try {
          sessionStorage.setItem('varahi_products_cache', JSON.stringify(productsRes.value));
        } catch {
          // ignore
        }
        productsRes.value.forEach((p: { vendorId?: string; vendorName?: string; category?: string; image?: string }) => {
          if (!p || !p.vendorId || !p.vendorName || !p.vendorName.trim()) return;
          if (!vendorMap.has(p.vendorId)) {
            vendorMap.set(p.vendorId, {
              id: p.vendorId,
              name: p.vendorName,
              category: (p.category || '').toLowerCase() as (typeof VENDORS)[number]['category'],
              location: '',
              logo: p.image || '',
              rating: 0,
              reviewCount: 0,
              verified: true,
              joinedYear: 2025,
              responseTime: '',
            });
          }
        });
      }
      const finalVendors = Array.from(vendorMap.values());
      setVerifiedVendors(finalVendors);
      try {
        sessionStorage.setItem('varahi_public_vendors_cache', JSON.stringify(finalVendors));
      } catch {
        // ignore
      }
      const map = new Map<string, { id: string; name: string; image: string; category: string }>();
      if (vendorsRes?.ok && Array.isArray(vendorsRes.value)) {
        vendorsRes.value.forEach((v: { id?: string; storeName?: string; name?: string; category?: string; logo?: string; status?: string; approvalStatus?: string }) => {
          const name = (v.storeName || v.name || '').trim();
          const cat = String(v.category || '').toLowerCase();
          if (v.id && name && v.status !== 'Suspended' && v.approvalStatus !== 'Rejected' && (cat.includes('food') || cat.includes('restaurant'))) {
            map.set(v.id, { id: v.id, name, image: v.logo || '', category: v.category || 'Food' });
          }
        });
      }
      if (reqsRes?.ok && Array.isArray(reqsRes.value)) {
        reqsRes.value.forEach((req: { vendorId?: string; vendorName?: string; status?: string; categories?: string[] }) => {
          if (req?.status === 'Approved' && req.vendorId && req.vendorName?.trim() && Array.isArray(req.categories)) {
            const hasFood = req.categories.some((c) => /food|restaurant/i.test(c));
            if (hasFood && !map.has(req.vendorId)) {
              map.set(req.vendorId, { id: req.vendorId, name: req.vendorName.trim(), image: '', category: 'Food' });
            }
          }
        });
      }
      if (productsRes?.ok && Array.isArray(productsRes.value)) {
        setDbProducts(productsRes.value);
        try {
          sessionStorage.setItem('varahi_products_cache', JSON.stringify(productsRes.value));
        } catch {
          // ignore
        }
        productsRes.value.forEach((p: { vendorId?: string; vendorName?: string; category?: string; image?: string }) => {
          const cat = String(p.category || '').toLowerCase();
          if (p.vendorId && p.vendorName?.trim() && (cat.includes('food') || cat.includes('restaurant')) && !map.has(p.vendorId)) {
            map.set(p.vendorId, { id: p.vendorId, name: p.vendorName, image: p.image || '', category: p.category || 'Food' });
          }
        });
      }
      const seenNames = new Set<string>();
      const list = Array.from(map.values()).filter((r) => {
        const key = r.name.trim().toLowerCase();
        if (seenNames.has(key)) return false;
        seenNames.add(key);
        return true;
      });
      setHomeRestaurants(list);
      try {
        sessionStorage.setItem('varahi_home_restaurants_cache', JSON.stringify(list));
      } catch {
        // ignore
      }
      list.forEach((r) => {
        fetch(`/api/v1/store/varahi_vendor_food_banner_${r.id}`)
          .then((res) => res.json())
          .then((b) => {
            if (b?.ok && typeof b.value === 'string' && b.value) {
              setHomeRestaurants((prev) => prev.map((x) => (x.id === r.id ? { ...x, image: b.value } : x)));
            }
          })
          .catch(() => {});
      });
    });
  }, []);
  const [trendingTab, setTrendingTab] = useState<'all' | 'electronics' | 'grocery' | 'automobiles' | 'fashion'>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const mobileCategories = [
    {
      label: 'Electronics',
      to: '/category/electronics',
      icon: Headphones,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-indigo-700',
      iconBg: 'bg-indigo-50',
    },
    {
      label: 'Grocery',
      to: '/category/grocery',
      icon: ShoppingBasket,
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
    },
    {
      label: 'Fashion',
      to: '/category/fashion',
      icon: Shirt,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-pink-600',
      iconBg: 'bg-pink-50',
    },
    {
      label: 'Automobiles',
      to: '/category/automobiles',
      icon: Car,
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-sky-600',
      iconBg: 'bg-sky-50',
    },
    {
      label: 'Food & Restaurants',
      to: '/category/food',
      icon: Utensils,
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50',
    },
    {
      label: 'Recharge',
      to: '/recharge-bills',
      icon: Smartphone,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-rose-600',
      iconBg: 'bg-rose-50',
    },
    {
      label: 'Bill Payments',
      to: '/recharge-bills',
      icon: ReceiptIndianRupee,
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-brand-700',
      iconBg: 'bg-brand-50',
    },
    {
      label: 'All Categories',
      to: '/categories',
      icon: LayoutGrid,
      image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=200&q=80',
      iconColor: 'text-brand-700',
      iconBg: 'bg-purple-100',
    },
  ];

  const mobileDeals = [
    {
      id: 'prod-elec-1',
      to: '/product/prod-elec-1',
      title: 'Smartphone 5G (128 GB)',
      price: 18999,
      originalPrice: 24999,
      discount: '24% OFF',
      image:
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'prod-groc-1',
      to: '/product/prod-groc-1',
      title: 'Aashirvaad Atta (5 kg)',
      price: 249,
      originalPrice: 310,
      discount: '20% OFF',
      image:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'food-201',
      to: '/restaurant/rest-2',
      title: 'Cheese Burger (Veg)',
      price: 149,
      originalPrice: 199,
      discount: '25% OFF',
      image:
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const [adminCategories, setAdminCategories] = useState<typeof CATEGORIES>(() => {
    try {
      const cached = sessionStorage.getItem('varahi_admin_categories_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          const enabled = res.value.filter((c: { enabled?: boolean }) => c.enabled !== false);
          setAdminCategories(enabled);
          try {
            sessionStorage.setItem('varahi_admin_categories_cache', JSON.stringify(enabled));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});
  }, []);

  const [adminBannersState, setAdminBannersState] = useState<Array<{
    id: string;
    title: string;
    image: string;
    redirectLink: string;
    displayOrder: number;
    enabled: boolean;
  }> | null>(() => {
    try {
      const c = sessionStorage.getItem('varahi_admin_banners_cache');
      if (c) {
        const parsed = JSON.parse(c);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return null;
  });

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_banners')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setAdminBannersState(res.value);
          try {
            sessionStorage.setItem('varahi_admin_banners_cache', JSON.stringify(res.value));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const liveSlides = (() => {
    try {
      const parsed = adminBannersState;
      if (!parsed) return [];
      const adminBanners = parsed as Array<{
        id: string;
        title: string;
        image: string;
        redirectLink: string;
        displayOrder: number;
        enabled: boolean;
      }>;
      if (!Array.isArray(adminBanners)) return [];
      const enabled = adminBanners
        .filter((b) => b.enabled !== false)
        .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));
      if (enabled.length === 0) return [];
      const baseMap = new Map(HERO_SLIDES.map((s, idx) => [`BNR-${idx + 1}`, s]));
      return enabled.map((b) => {
        const matched = baseMap.get(b.id);
        if (matched) {
          return {
            ...matched,
            title: b.title,
            image: b.image || matched.image,
            ctaPrimary: { ...matched.ctaPrimary, to: b.redirectLink || matched.ctaPrimary.to },
          };
        }
        return {
          id: b.id,
          badge: 'FEATURED OFFER',
          title: b.title,
          subtitle: 'Limited-time marketplace deal — shop now on VARAHI.',
          ctaPrimary: { label: 'Shop Now', to: b.redirectLink || '/offers' },
          ctaSecondary: { label: 'View Offers', to: '/offers' },
          gradient: 'from-brand-950 via-brand-800 to-purple-700',
          image: b.image || HERO_SLIDES[0].image,
          highlight: 'VARAHI Special',
        };
      });
    } catch {
      return HERO_SLIDES;
    }
  })();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % liveSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [liveSlides.length]);

  const slide = liveSlides[activeSlide % liveSlides.length] || liveSlides[0];
  const allLiveProducts = dbProducts.length > 0 ? dbProducts : getLiveProducts();
  const liveProducts =
    adminCategories.length > 0
      ? allLiveProducts.filter((p) => {
          const pc = (p.category || '').trim().toLowerCase();
          return adminCategories.some(
            (c) =>
              (c.slug || '').trim().toLowerCase() === pc ||
              (c.name || '').trim().toLowerCase() === pc ||
              ((pc.includes('food') || pc.includes('restaurant')) &&
                ((c.name || '').toLowerCase().includes('food') || (c.slug || '').toLowerCase().includes('food')))
          );
        })
      : allLiveProducts;
  const popularProducts = liveProducts;
  const trendingProducts = liveProducts.filter(
    (p) =>
      Boolean(p.isTrending) &&
      (trendingTab === 'all' || (p.category || '').toLowerCase().includes(trendingTab.toLowerCase()))
  );

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Coupon code ${code} copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-3 sm:space-y-8 pb-2 sm:pb-6">
      {/* 1. HERO SECTION */}
      <section className="block max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Main Banner Slider */}
          {adminBannersState === null && (
            <div className="lg:col-span-8 rounded-2xl sm:rounded-3xl bg-slate-200 animate-pulse h-[155px] sm:h-auto sm:min-h-[410px]" />
          )}
          {slide && (
          <div
            className="lg:col-span-8 relative rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl h-[155px] sm:h-auto sm:min-h-[410px] flex items-center"
          >
            <div className="absolute inset-0">
              <SmartImage src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            </div>

            <div className="relative z-10 p-4 sm:p-10 max-w-xl space-y-2 sm:space-y-4">
              {getLiveCoupons()[0] && (
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(getLiveCoupons()[0].code)}
                  className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md text-white text-[10px] sm:text-xs font-extrabold px-2.5 py-1 rounded-full border border-white/25"
                >
                  <span>{getLiveCoupons()[0].title} • Code: {getLiveCoupons()[0].code}</span>
                  {copiedCode === getLiveCoupons()[0].code ? <Check className="w-3 h-3 text-gold-300" /> : <Copy className="w-3 h-3 text-gold-300" />}
                </button>
              )}
              <h1 className="text-lg sm:text-4xl font-extrabold leading-[1.15] tracking-tight drop-shadow">
                {slide.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1 sm:pt-2">
                {slide?.ctaPrimary?.to?.startsWith('http') ? (
                  <a
                    href={slide.ctaPrimary.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 bg-gold-400 hover:bg-gold-300 text-slate-950 font-extrabold text-xs px-3.5 py-1.5 sm:text-sm sm:px-6 sm:py-3 rounded-full sm:rounded-xl shadow-lg transition-all"
                  >
                    {slide.ctaPrimary.label}
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </a>
                ) : (
                  <Link
                    to={slide?.ctaPrimary?.to || '/categories'}
                    className="inline-flex items-center gap-1.5 sm:gap-2 bg-gold-400 hover:bg-gold-300 text-slate-950 font-extrabold text-xs px-3.5 py-1.5 sm:text-sm sm:px-6 sm:py-3 rounded-full sm:rounded-xl shadow-lg transition-all"
                  >
                    {slide.ctaPrimary.label}
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                )}
              </div>
            </div>

            {/* Slider Controls */}
            <div className="hidden sm:flex absolute bottom-5 right-5 items-center gap-2 z-10">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + liveSlides.length) % liveSlides.length)
                }
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % liveSlides.length)}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Dots */}
            <div className="absolute bottom-5 left-6 sm:left-10 flex items-center gap-1.5 z-10">
              {liveSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide ? 'w-7 bg-gold-400' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>

          )}

          {/* Right Quick Promo Cards */}
          <div className="hidden sm:grid lg:col-span-4 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            <Link
              to="/category/grocery"
              className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-800 to-teal-700 text-white p-6 flex flex-col justify-between min-h-[175px] shadow-card hover:shadow-card-hover transition-all"
            >
              <div className="relative z-10">
                <span className="inline-block bg-white/20 text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-2">
                  15-MIN GROCERY
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Farm Fresh Produce &amp; Daily Staples
                </h3>
                <p className="text-xs text-emerald-100 mt-1">Flat ₹100 OFF • Code FRESH100</p>
              </div>
              <span className="relative z-10 inline-flex items-center gap-1 text-xs font-bold text-gold-300 mt-4 group-hover:translate-x-1 transition-transform">
                Order Groceries <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10" />
            </Link>

            <Link
              to="/recharge-bills"
              className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-700 via-purple-700 to-indigo-800 text-white p-6 flex flex-col justify-between min-h-[175px] shadow-card hover:shadow-card-hover transition-all"
            >
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1 bg-gold-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full mb-2">
                  <Zap className="w-3 h-3" /> INSTANT PAY
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Mobile Recharge, DTH &amp; Electricity Bills
                </h3>
                <p className="text-xs text-brand-100 mt-1">Earn instant wallet cashback</p>
              </div>
              <span className="relative z-10 inline-flex items-center gap-1 text-xs font-bold text-gold-300 mt-4 group-hover:translate-x-1 transition-transform">
                Pay in 10 Seconds <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION */}
      <section className="block max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-3 sm:mb-6">
          <div>
            <h2 className="text-base sm:text-2xl font-extrabold text-slate-900">
              Explore Categories
            </h2>
            <p className="hidden sm:block text-sm text-slate-500 mt-0.5">
              Everything you need across multi-vendor retail, dining &amp; utility services
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-700 hover:text-brand-900 shrink-0"
          >
            View More <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-9 gap-2.5 sm:gap-3.5">
          {[...adminCategories]
            .sort((a, b) => {
              const aUtil = /recharge|bill/i.test(`${a.name} ${a.slug}`) ? 1 : 0;
              const bUtil = /recharge|bill/i.test(`${b.name} ${b.slug}`) ? 1 : 0;
              return aUtil - bUtil;
            })
            .slice(0, 9)
            .map((cat) => {
            const target =
              cat.slug === 'recharge-bills' ? '/recharge-bills' : `/category/${cat.slug}`;
            return (
              <Link
                key={cat.slug}
                to={target}
                className="group bg-white rounded-2xl border border-slate-100 overflow-hidden sm:p-3 shadow-card hover:shadow-card-hover hover:border-brand-200 hover:-translate-y-0.5 transition-all flex flex-col items-center text-center"
              >
                <div className="w-full h-16 sm:w-16 sm:h-16 sm:rounded-2xl overflow-hidden sm:mb-3 sm:ring-2 sm:ring-brand-50 group-hover:ring-brand-200 transition-all">
                  <SmartImage
                    src={cat.image}
                    alt={cat.shortName || cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="px-1 py-1.5 sm:p-0 text-[10.5px] sm:text-sm font-bold text-slate-900 group-hover:text-brand-700 leading-tight line-clamp-2">
                  {cat.shortName || cat.name}
                </h3>
                <p className="hidden sm:block text-[11px] text-slate-400 mt-1 line-clamp-1">{cat.itemCount}</p>
              </Link>
            );
          })}
        </div>

        {/* Mobile Deals for You (Live Vendor Products) */}
        {popularProducts.length > 0 && (
          <div className="sm:hidden mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Deals for You</h2>
              <Link to="/offers" className="text-xs font-bold text-brand-700">
                View All &gt;
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {popularProducts.slice(0, 3).map((deal) => {
                const saved = isInWishlist(deal.id);
                const discountPct =
                  deal.originalPrice > deal.price
                    ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
                    : 0;
                return (
                  <Link
                    key={deal.id}
                    to={`/product/${deal.id}`}
                    className="bg-white rounded-2xl border border-slate-100 shadow-card p-2 flex flex-col relative"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(deal.id);
                      }}
                      aria-label="Toggle wishlist"
                      className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center shadow-sm"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          saved ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                        }`}
                      />
                    </button>
                    <div className="aspect-square rounded-xl overflow-hidden bg-slate-50 mb-2">
                      <SmartImage src={deal.images?.[0] || ''} alt={deal.name} className="w-full h-full" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2 min-h-[28px]">
                      {deal.name}
                    </p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                        ₹{deal.price.toLocaleString('en-IN')}
                      </span>
                      {deal.originalPrice > deal.price && (
                        <span className="text-[9.5px] text-slate-400 line-through tabular-nums">
                          ₹{deal.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    {discountPct > 0 && (
                      <span className="mt-1.5 inline-block text-center bg-gradient-to-r from-amber-300 to-gold-400 text-slate-950 text-[9.5px] font-extrabold py-0.5 px-1.5 rounded-full">
                        {discountPct}% OFF
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. POPULAR PRODUCTS (Desktop/Tablet) */}
      <section className="hidden sm:block max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
              Deals for You
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              Popular Products
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. POPULAR RESTAURANTS */}
      <section className="bg-gradient-to-b from-brand-50/70 to-transparent py-4 sm:py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-3 sm:mb-5">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-amber-700">
                <Utensils className="w-3.5 h-3.5" /> Hot &amp; Fresh Delivery
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                Popular Restaurants Near You
              </h2>
            </div>
            <Link
              to="/category/food"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
            >
              Explore Food <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {homeRestaurants.map((rest) => (
              <Link
                key={rest.id}
                to="/category/food"
                className="group bg-white rounded-2xl sm:rounded-3xl border border-slate-100 overflow-hidden shadow-card hover:shadow-card-hover transition-all flex flex-col"
              >
                <div className="relative h-20 sm:h-28 bg-slate-100 overflow-hidden">
                  <SmartImage
                    src={rest.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 sm:p-3">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 group-hover:text-brand-700 truncate">
                    {rest.name}
                  </h3>
                  <p className="text-xs font-bold text-brand-700 truncate mt-0.5">{rest.category}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRENDING / BEST SELLERS (Matches Featured / Popular Products Layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 mb-3 sm:mb-5">
          <div className="flex items-end justify-between w-full sm:w-auto">
            <div>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-rose-600">
                <Flame className="w-3.5 h-3.5" /> Best Sellers
              </span>
              <h2 className="text-base sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/search"
              className="sm:hidden text-xs font-bold text-brand-700"
            >
              View All &gt;
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'electronics', label: 'Electronics' },
              { id: 'grocery', label: 'Grocery' },
              { id: 'automobiles', label: 'Automobiles' },
              { id: 'fashion', label: 'Fashion' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTrendingTab(tab.id as typeof trendingTab)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  trendingTab === tab.id
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <Link
              to="/search"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900 ml-2 shrink-0"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Mobile 2-Column Vertical Grid (All Best Sellers) */}
        <div className="sm:hidden grid grid-cols-2 gap-3">
          {trendingProducts.map((product) => {
            const saved = isInWishlist(product.id);
            const discount = Math.round(
              ((product.originalPrice - product.price) / product.originalPrice) * 100
            );
            return (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="bg-white rounded-2xl border border-slate-100 shadow-card p-2 flex flex-col relative"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label="Toggle wishlist"
                  className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center shadow-sm"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      saved ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                    }`}
                  />
                </button>

                <div className="aspect-square rounded-xl overflow-hidden bg-slate-50 mb-2">
                  <SmartImage src={product.images[0]} alt={product.name} className="w-full h-full" />
                </div>

                <p className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2 min-h-[28px]">
                  {product.name}
                </p>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-[9.5px] text-slate-400 line-through tabular-nums">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {discount > 0 && (
                  <span className="mt-1.5 inline-block text-center bg-gradient-to-r from-amber-300 to-gold-400 text-slate-950 text-[9.5px] font-extrabold py-0.5 px-1.5 rounded-full">
                    {discount}% OFF
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop/Tablet 6-Column Grid (Matches Popular Products) */}
        <div className="hidden sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. VERIFIED MARKETPLACE VENDORS */}
      {verifiedVendors.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900">
                Verified Marketplace Vendors
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Trusted stores powering VARAHI multi-vendor fulfillment
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {verifiedVendors.map((vendor) => (
              <Link
                key={vendor.id}
                to={`/category/${vendor.category || 'electronics'}`}
                className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex items-center gap-2.5 sm:gap-4"
              >
                <SmartImage
                  src={vendor.logo}
                  alt={vendor.name}
                  className="w-11 h-11 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <h3 className="text-xs sm:text-base font-bold text-slate-900 truncate">{vendor.name}</h3>
                    {vendor.verified && <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />}
                  </div>
                  {vendor.location && (
                    <p className="text-[10px] sm:text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <Store className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                      <span className="truncate">{vendor.location}</span>
                    </p>
                  )}
                  {(vendor.rating > 0 || vendor.responseTime) && (
                    <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2 text-[10px] sm:text-xs">
                      {vendor.rating > 0 && (
                        <span className="inline-flex items-center gap-0.5 sm:gap-1 font-bold text-slate-800">
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-gold-400 text-gold-400" />
                          {vendor.rating} ({vendor.reviewCount})
                        </span>
                      )}
                      {vendor.responseTime && (
                        <span className="text-brand-700 font-semibold truncate">{vendor.responseTime}</span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 7. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Why Millions Shop &amp; Dine with VARAHI
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Built for speed, transparency, and reliable service across every category.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {[
            {
              icon: Store,
              title: 'Multiple Verified Vendors',
              desc: 'Quality-checked local stores & national brands in one cart.',
              bg: 'bg-brand-50 text-brand-700',
            },
            {
              icon: MousePointerClick,
              title: 'Easy Ordering',
              desc: 'Seamless search, variant selection & 3-step checkout.',
              bg: 'bg-amber-50 text-amber-700',
            },
            {
              icon: ShieldCheck,
              title: 'Secure Payments',
              desc: 'UPI, Cards, NetBanking, Wallet & Cash on Delivery.',
              bg: 'bg-emerald-50 text-emerald-700',
            },
            {
              icon: Truck,
              title: 'Fast Delivery',
              desc: '15-min grocery, hot food & live GPS rider tracking.',
              bg: 'bg-sky-50 text-sky-700',
            },
            {
              icon: Headphones,
              title: '24/7 Customer Support',
              desc: 'Instant ticket resolution & hassle-free returns.',
              bg: 'bg-rose-50 text-rose-700',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-100 p-3.5 sm:p-5 shadow-card text-center flex flex-col items-center"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl ${item.bg} flex items-center justify-center mb-2.5 sm:mb-3`}>
                <item.icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">{item.title}</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
