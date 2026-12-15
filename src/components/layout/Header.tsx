import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  Heart,
  ShoppingCart,
  User,
  ChevronDown,
  Menu,
  X,
  Bell,
  LogIn,
  Package,
  Wallet,
  LogOut,
  Check,
  Store,
  Utensils,
  Sparkles,
  Mic,
} from 'lucide-react';
import { VarahiLogo } from '../common/VarahiLogo';
import { useStore } from '../../context/StoreContext';
import { MAPBOX_TOKEN } from '../MapboxMap';
import { DELIVERY_LOCATIONS, VENDORS } from '../../data/vendors';
import { PRODUCTS } from '../../data/products';
import { RESTAURANTS } from '../../data/restaurants';

const BASE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'All Categories', to: '/categories' },
];

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const [detectedAddress, setDetectedAddress] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('varahi_detected_address') || '' : '')
  );
  const [navLinks, setNavLinks] = useState(BASE_NAV_LINKS);
  const [topBannerText, setTopBannerText] = useState(
    'Mega Shopping Sale: Up to 70% OFF + Free Delivery on orders above ₹499 • Use code VARAHI50'
  );

  useEffect(() => {
    fetch('/api/v1/store/varahi_top_banner')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && typeof res.value === 'string' && res.value.trim()) {
          setTopBannerText(res.value);
        }
      })
      .catch(() => {});
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          const catLinks = res.value
            .filter((c: { enabled?: boolean }) => c.enabled !== false)
            .map((c: { shortName?: string; name?: string; slug?: string }) => ({
              label: c.shortName || c.name || '',
              to: c.slug === 'recharge-bills' ? '/recharge-bills' : `/category/${c.slug}`,
            }))
            .filter((c: { label: string }) => c.label);
          setNavLinks([...BASE_NAV_LINKS, ...catLinks]);
        }
      })
      .catch(() => {});
  }, []);

  const {
    user,
    isAuthenticated,
    logoutUser,
    selectedLocation,
    setSelectedLocation,
    cartCount,
    wishlist,
    unreadNotificationCount,
    showToast,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [customPincode, setCustomPincode] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { products: [], restaurants: [], vendors: [] };
    return {
      products: PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      ).slice(0, 4),
      restaurants: RESTAURANTS.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.menu.some((m) => m.name.toLowerCase().includes(q))
      ).slice(0, 3),
      vendors: VENDORS.filter((v) => v.name.toLowerCase().includes(q)).slice(0, 2),
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleCustomPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPincode.trim().length < 6) {
      showToast('Please enter a valid 6-digit pincode', 'error');
      return;
    }
    setSelectedLocation({
      city: `Pincode ${customPincode.trim()}`,
      area: 'Express Serviceable Zone',
      eta: '20-35 mins',
    });
    setCustomPincode('');
    setLocationModalOpen(false);
    showToast(`Delivery location updated to ${customPincode.trim()}`);
  };

  return (
    <div className="shrink-0 z-40 w-full">
      {/* Top Announcement Bar (Desktop/Tablet) */}
      <div className="hidden sm:block bg-gradient-to-r from-brand-950 via-brand-800 to-brand-900 text-white text-xs py-1.5 px-4 lg:px-8">
        <div className="w-full flex items-center justify-between gap-4">
          <p className="flex items-center gap-1.5 font-medium truncate">
            <Sparkles className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            <span>{topBannerText}</span>
          </p>
          <div className="hidden md:flex items-center gap-4 text-brand-100 shrink-0">
            <Link to="/track-order" className="hover:text-white transition-colors">
              Track Order
            </Link>
            <Link to="/support" className="hover:text-white transition-colors">
              24/7 Support
            </Link>
          </div>
        </div>
      </div>

      {/* Main Fixed Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-header">
        <div className="w-full px-2.5 sm:px-6 lg:px-8">
          <div className="h-14 sm:h-[92px] flex items-center justify-between gap-2 lg:gap-6">
            {/* Left: Mobile Menu + Logo + Location */}
            <div className="flex items-center gap-1 sm:gap-4 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 -ml-1 rounded-xl text-slate-700 hover:bg-brand-50 hover:text-brand-700 shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <Link to="/" className="shrink-0 flex items-center">
                <VarahiLogo size="md" />
              </Link>

              {/* Location Selector */}
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="hidden md:flex md:ml-5 lg:ml-8 items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-xl bg-brand-50/70 hover:bg-brand-100/70 border border-brand-100 transition-colors text-left max-w-[210px]"
              >
                <MapPin className="w-4 h-4 text-brand-700 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 leading-none">
                    Deliver to
                  </div>
                  <div className="text-xs font-bold text-slate-900 truncate mt-0.5 max-w-[180px]">
                    {detectedAddress || selectedLocation.city}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>
            </div>

            {/* Center: Search Bar */}
            <div ref={searchRef} className="hidden sm:block flex-1 max-w-xl relative">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search for electronics, groceries, biryani, restaurants, vendors..."
                  className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-xl pl-10 pr-24 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors"
                >
                  Search
                </button>
              </form>

              {/* Live Search Suggestions */}
              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-100 shadow-2xl p-3 z-50 max-h-[420px] overflow-y-auto">
                  {searchSuggestions.products.length === 0 &&
                  searchSuggestions.restaurants.length === 0 &&
                  searchSuggestions.vendors.length === 0 ? (
                    <div className="py-6 text-center text-sm text-slate-500">
                      No instant matches for "<span className="font-semibold text-slate-800">{searchQuery}</span>". Press Enter to search all results.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {searchSuggestions.products.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Products
                          </p>
                          {searchSuggestions.products.map((p) => (
                            <Link
                              key={p.id}
                              to={`/product/${p.id}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-brand-50 transition-colors"
                            >
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                                <p className="text-xs text-slate-500">{p.vendorName}</p>
                              </div>
                              <span className="text-sm font-bold text-brand-700">
                                ₹{p.price.toLocaleString('en-IN')}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}

                      {searchSuggestions.restaurants.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Restaurants &amp; Food
                          </p>
                          {searchSuggestions.restaurants.map((r) => (
                            <Link
                              key={r.id}
                              to={`/restaurant/${r.id}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-amber-50 transition-colors"
                            >
                              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                                <Utensils className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-900 truncate">{r.name}</p>
                                <p className="text-xs text-slate-500 truncate">{r.cuisines.join(', ')}</p>
                              </div>
                              <span className="text-xs font-semibold text-emerald-700">{r.deliveryTime}</span>
                            </Link>
                          ))}
                        </div>
                      )}

                      {searchSuggestions.vendors.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Verified Vendors
                          </p>
                          {searchSuggestions.vendors.map((v) => (
                            <Link
                              key={v.id}
                              to={`/category/${v.category}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                              <Store className="w-4 h-4 text-brand-700 ml-1" />
                              <span className="text-sm font-semibold text-slate-800">{v.name}</span>
                              <span className="text-xs text-slate-400 ml-auto">{v.location}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              {/* Mobile Actions (Wishlist + Notifications) */}
              <Link
                to="/wishlist"
                className="sm:hidden relative p-1 text-slate-700"
                aria-label="Wishlist"
              >
                <Heart className="w-[18px] h-[18px]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <Link
                to="/account?tab=notifications"
                className="sm:hidden relative p-1 text-slate-700"
                aria-label="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
                )}
              </Link>

              {/* Notifications (Desktop) */}
              <Link
                to="/account?tab=notifications"
                className="relative p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors hidden sm:flex"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="hidden sm:flex relative p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="hidden sm:inline-flex relative items-center gap-2 p-2 sm:px-3 sm:py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 font-semibold text-sm transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden md:inline text-xs font-bold">Cart</span>
                <span className="min-w-[20px] h-5 px-1.5 bg-brand-700 text-white text-[11px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              </Link>

              {/* User Profile Icon (only shown when signed in, clean icon without Account pill) */}
              {isAuthenticated && (
                <div ref={profileRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((v) => !v)}
                    className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors flex items-center justify-center"
                    aria-label="User Profile"
                  >
                    <User className="w-5 h-5" />
                  </button>

                  {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-100 shadow-2xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold bg-gold-100 text-amber-800 px-2 py-0.5 rounded-full">
                        {user?.membershipTier}
                      </span>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      to="/account?tab=orders"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      to="/account?tab=wallet"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                    >
                      <Wallet className="w-4 h-4" /> My Wallet
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                    >
                      <Heart className="w-4 h-4" /> Wishlist ({wishlist.length})
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        logoutUser();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                  )}
                </div>
              )}

              {/* Login Button at the End of Header */}
              {!isAuthenticated && (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1 sm:gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-[11px] sm:text-sm font-semibold px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shadow-sm transition-colors shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Location + Pill Search Strip (Matches Mobile App Reference) */}
          <div className="md:hidden pb-3 space-y-2.5">
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" />
              <span>Deliver to</span>
              <strong className="text-slate-900 font-bold truncate max-w-[220px]">
                {localStorage.getItem('varahi_detected_address') || selectedLocation.city}
              </strong>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            <form onSubmit={handleSearchSubmit} className="sm:hidden relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products, restaurants, stores..."
                className="w-full bg-slate-50 border border-brand-100 focus:border-brand-500 focus:bg-white rounded-full pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none shadow-sm"
              />
              <button
                type="button"
                onClick={() => showToast('Voice search ready — type or speak a product name', 'info')}
                aria-label="Voice search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-700"
              >
                <Mic className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Desktop Category Navigation Bar */}
        <nav className="hidden lg:block border-t border-slate-100 bg-white">
          <div className="w-full px-6 lg:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                    isActive
                      ? 'border-brand-700 text-brand-800 bg-brand-50/40'
                      : 'border-transparent text-slate-600 hover:text-brand-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-brand-900 text-white">
              <VarahiLogo size="sm" inverted />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 space-y-1 flex-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="my-2 border-t border-slate-100" />
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Track Order
              </Link>
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                My Account &amp; Wallet
              </Link>
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                {isAuthenticated ? 'Switch / Manage Account' : 'Login / Register'}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Location Selector Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Choose Delivery Location</h3>
                <p className="text-xs text-slate-500">
                  Prices, restaurant availability &amp; express ETA update by location
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!navigator.geolocation) {
                  showToast('Geolocation is not supported by your browser', 'error');
                  return;
                }
                showToast('Detecting your current location...', 'info');
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    const [detectedAddress, setDetectedAddress] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('varahi_detected_address') || '' : '')
  );
  const [navLinks, setNavLinks] = useState(BASE_NAV_LINKS);
  const [topBannerText, setTopBannerText] = useState(
    'Mega Shopping Sale: Up to 70% OFF + Free Delivery on orders above ₹499 • Use code VARAHI50'
  );

  useEffect(() => {
    fetch('/api/v1/store/varahi_top_banner')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && typeof res.value === 'string' && res.value.trim()) {
          setTopBannerText(res.value);
        }
      })
      .catch(() => {});
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          const catLinks = res.value
            .filter((c: { enabled?: boolean }) => c.enabled !== false)
            .map((c: { shortName?: string; name?: string; slug?: string }) => ({
              label: c.shortName || c.name || '',
              to: c.slug === 'recharge-bills' ? '/recharge-bills' : `/category/${c.slug}`,
            }))
            .filter((c: { label: string }) => c.label);
          setNavLinks([...BASE_NAV_LINKS, ...catLinks]);
        }
      })
      .catch(() => {});
  }, []);

  const { latitude, longitude } = pos.coords;
                    const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
                    try {
                      const [nomRes, mbRes] = await Promise.allSettled([
                        fetch(
                          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
                        ).then((r) => r.json()),
                        fetch(
                          `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}`
                        ).then((r) => r.json()),
                      ]);
                      const nomData = nomRes.status === 'fulfilled' ? nomRes.value : null;
                      const mbData = mbRes.status === 'fulfilled' ? mbRes.value : null;
                      const feat = mbData?.features?.[0];
                      const ctx: { id: string; text: string }[] = feat?.context || [];

                      const addrObj = nomData?.address || {};
                      const detailedParts = [
                        addrObj.house_number,
                        addrObj.road,
                        addrObj.neighbourhood || addrObj.residential,
                        addrObj.suburb || addrObj.city_district,
                        addrObj.city || addrObj.town || addrObj.village,
                        addrObj.state,
                        addrObj.postcode,
                      ].filter(Boolean);

                      const fullAddress =
                        detailedParts.length >= 3
                          ? detailedParts.join(', ')
                          : nomData?.display_name ||
                            feat?.place_name ||
                            `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

                      const pincode =
                        addrObj.postcode ||
                        ctx.find((c) => c.id.startsWith('postcode'))?.text ||
                        customPincode ||
                        '500001';
                      const city =
                        addrObj.city ||
                        addrObj.town ||
                        ctx.find((c) => c.id.startsWith('place'))?.text ||
                        'Hyderabad';
                      const area =
                        addrObj.suburb ||
                        addrObj.neighbourhood ||
                        ctx.find((c) => c.id.startsWith('locality') || c.id.startsWith('neighborhood'))?.text ||
                        fullAddress.split(',')[0] ||
                        city;

                      setCustomPincode(pincode);
                      setSelectedLocation({
                        city,
                        area: `${area} • ${pincode}`,
                        eta: '15–25 mins',
                      });
                      localStorage.setItem('varahi_detected_address', fullAddress);
                      localStorage.setItem('varahi_detected_map_link', mapLink);
                      setDetectedAddress(fullAddress);
                      setLocationModalOpen(false);
                      showToast(`Location set: ${fullAddress}`, 'success');
                    } catch {
                      showToast('Could not fetch address from Mapbox', 'error');
                    }
                  },
                  async (err) => {
                    try {
                      const ipRes = await fetch('https://ipwho.is/').then((r) => r.json());
                      if (ipRes?.success) {
                        const fullAddress = [ipRes.city, ipRes.region, ipRes.postal].filter(Boolean).join(', ');
                        setSelectedLocation({
                          city: ipRes.city || 'Hyderabad',
                          area: `${ipRes.region || ''} • ${ipRes.postal || '500001'}`,
                          eta: '15–25 mins',
                        });
                        localStorage.setItem('varahi_detected_address', fullAddress);
                        setDetectedAddress(fullAddress);
                        setLocationModalOpen(false);
                        showToast(`Location set: ${fullAddress}`, 'success');
                        return;
                      }
                    } catch {
                      // ignore
                    }
                    setLocationModalOpen(false);
                    if (err?.code === 1) {
                      showToast('Location permission is blocked. Click the location icon in your browser address bar and set Location to Allow.', 'error');
                    } else {
                      showToast('Could not get GPS location. Please try again.', 'error');
                    }
                  },
                  { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
                );
              }}
              className="w-full mb-4 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-sm font-bold transition-colors"
            >
              <MapPin className="w-4 h-4" /> Locate Me (Use Current GPS Location)
            </button>

            {localStorage.getItem('varahi_detected_address') && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <p className="text-slate-800 font-medium leading-relaxed">
                    {localStorage.getItem('varahi_detected_address')}
                  </p>
                </div>
                {localStorage.getItem('varahi_detected_map_link') && (
                  <a
                    href={localStorage.getItem('varahi_detected_map_link') || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-brand-700 font-bold underline pl-6 break-all"
                  >
                    {localStorage.getItem('varahi_detected_map_link')}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {cartCount > 0 && location.pathname !== '/cart' && location.pathname !== '/checkout' && (
        <Link
          to="/cart"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm px-5 py-3 rounded-full shadow-2xl border border-white/20 transition-transform active:scale-95"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>
            {cartCount} {cartCount === 1 ? 'Item' : 'Items'} • View Cart →
          </span>
        </Link>
      )}
    </div>
  );
};
