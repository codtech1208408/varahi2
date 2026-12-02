import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Clock,
  MapPin,
  Search,
  Plus,
  Minus,
  ShoppingBag,
  Tag,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';

export const RestaurantMenuPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { cart, cartSubtotal, addToCart, updateCartQuantity } = useStore();

  const restaurant = RESTAURANTS.find((r) => r.id === id) || RESTAURANTS[0];

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [menuQuery, setMenuQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const filteredMenu = useMemo(() => {
    return restaurant.menu.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        menuQuery.trim() &&
        !item.name.toLowerCase().includes(menuQuery.toLowerCase()) &&
        !item.description.toLowerCase().includes(menuQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [restaurant.menu, activeCategory, vegOnly, menuQuery]);

  const restaurantCartItems = cart.filter((c) => c.vendorId === restaurant.id);
  const restaurantCartTotal = restaurantCartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Restaurant Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl">
        <div className="h-56 sm:h-72 relative">
          <SmartImage
            src={restaurant.bannerImage}
            alt={restaurant.name}
            className="w-full h-full opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 -mt-28 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-emerald-500 text-white text-xs font-extrabold px-2.5 py-1 rounded-full">
                {restaurant.isOpen ? 'Open Now' : 'Closed'}
              </span>
              {restaurant.offerText && (
                <span className="inline-flex items-center gap-1 bg-gold-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full">
                  <Tag className="w-3 h-3" /> {restaurant.offerText}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold">{restaurant.name}</h1>
            <p className="text-sm text-slate-200">{restaurant.cuisines.join(' • ')}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200 pt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gold-400" />
                {restaurant.location} ({restaurant.distance})
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gold-400" />
                {restaurant.deliveryTime}
              </span>
              <span>₹{restaurant.costForTwo} for two</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shrink-0">
            <div className="inline-flex items-center gap-1 text-xl font-extrabold text-gold-300">
              <Star className="w-5 h-5 fill-gold-400 text-gold-400" />
              {restaurant.rating.toFixed(1)}
            </div>
            <p className="text-[11px] text-slate-200 mt-0.5">
              {restaurant.reviewCount.toLocaleString('en-IN')}+ ratings
            </p>
          </div>
        </div>
      </div>

      {/* Controls + Menu + Cart Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Menu Search & Filters */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  placeholder="Search dishes in menu..."
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
                  vegOnly
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {vegOnly ? '✓ Pure Veg Only' : 'Veg Only Filter'}
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {['All', ...restaurant.menuCategories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    activeCategory === cat
                      ? 'bg-brand-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items */}
          <div className="space-y-4">
            {filteredMenu.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                <p className="font-bold text-slate-800">No menu items match your search.</p>
              </div>
            ) : (
              filteredMenu.map((item) => {
                const cartId = `${item.id}__default`;
                const inCart = cart.find((c) => c.id === cartId);

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card flex flex-col sm:flex-row gap-4 justify-between ${
                      !item.available ? 'opacity-70' : ''
                    }`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`w-4 h-4 rounded-sm border flex items-center justify-center ${
                            item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                        </span>
                        {item.isBestseller && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                            <Flame className="w-3 h-3" /> Bestseller
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                          <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                          {item.rating}
                        </span>
                        {!item.available && (
                          <span className="text-[11px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-md">
                            Currently Unavailable
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {item.name}
                      </h3>

                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-slate-900 tabular-nums">
                          ₹{item.price}
                        </span>
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            ₹{item.originalPrice}
                          </span>
                        )}
                        {item.calories && (
                          <span className="text-xs text-slate-400 ml-2">• {item.calories}</span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-3 shrink-0">
                      <SmartImage
                        src={item.image}
                        alt={item.name}
                        className="w-28 h-24 sm:w-32 sm:h-28 rounded-2xl"
                      />

                      {!item.available ? (
                        <span className="text-xs font-bold text-slate-400 px-4 py-2 rounded-xl bg-slate-100">
                          Sold Out
                        </span>
                      ) : inCart ? (
                        <div className="inline-flex items-center bg-brand-700 text-white rounded-xl overflow-hidden shadow">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(cartId, -1)}
                            className="p-2 hover:bg-brand-800"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-extrabold">{inCart.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(cartId, 1)}
                            className="p-2 hover:bg-brand-800"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              itemType: 'food',
                              productId: item.id,
                              name: item.name,
                              image: item.image,
                              price: item.price,
                              originalPrice: item.originalPrice || item.price,
                              vendorId: restaurant.id,
                              vendorName: restaurant.name,
                              isVeg: item.isVeg,
                              category: 'food',
                            })
                          }
                          className="bg-white hover:bg-brand-700 text-brand-700 hover:text-white border-2 border-brand-700 font-extrabold text-xs px-6 py-2 rounded-xl shadow-sm transition-colors"
                        >
                          ADD
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sticky Cart Summary Sidebar */}
        <aside className="lg:col-span-4 sticky top-28 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-700" />
              Cart Summary
            </h2>
            <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
              {cart.reduce((s, c) => s + c.quantity, 0)} items
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Your cart is empty. Add delicious items from {restaurant.name} to begin!
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {cart.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-800 truncate">{c.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{c.vendorName}</p>
                    </div>
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(c.id, -1)}
                        className="px-2 py-1 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="px-1.5 font-bold">{c.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(c.id, 1)}
                        className="px-2 py-1 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-bold text-slate-900 w-14 text-right tabular-nums">
                      ₹{(c.price * c.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {restaurantCartItems.length > 0 && (
                <div className="text-xs bg-brand-50 text-brand-800 px-3 py-2 rounded-xl font-semibold">
                  From {restaurant.name}: ₹{restaurantCartTotal.toLocaleString('en-IN')}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between font-extrabold text-slate-900">
                <span>Cart Subtotal</span>
                <span className="tabular-nums">₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/cart"
                  className="text-center py-2.5 rounded-xl border border-brand-200 text-brand-800 font-bold text-xs hover:bg-brand-50"
                >
                  View Full Cart
                </Link>
                <Link
                  to="/checkout"
                  className="inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs"
                >
                  Checkout <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
