import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, ArrowRight, Star } from 'lucide-react';
import { getLiveProducts } from '../data/products';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const savedProducts = getLiveProducts().filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
            My Wishlist
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'} ready to move to cart
          </p>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-900"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-card max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Your Wishlist is Empty</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-6 py-3 rounded-xl"
          >
            Explore Deals <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {savedProducts.map((product) => {
            const discount = Math.round(
              ((product.originalPrice - product.price) / product.originalPrice) * 100
            );
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-card p-2.5 sm:p-3 flex flex-col"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="relative aspect-square rounded-xl overflow-hidden bg-slate-50 mb-2.5 block"
                >
                  <SmartImage src={product.images[0]} alt={product.name} className="w-full h-full" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label="Remove from wishlist"
                    className="absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-rose-500 flex items-center justify-center shadow-sm"
                  >
                    <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                  </button>
                </Link>
                <div className="flex flex-col flex-1">
                  <Link
                    to={`/product/${product.id}`}
                    className="font-bold text-xs sm:text-[13px] text-slate-900 line-clamp-2 min-h-[34px] hover:text-brand-700"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-slate-400 line-through tabular-nums">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-600">
                      <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
                      {product.rating}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="mt-2 bg-gradient-to-r from-amber-300 to-gold-400 text-slate-950 text-[10.5px] font-extrabold py-1 px-2 rounded-full text-center">
                      {discount}% OFF
                    </div>
                  )}
                  <div className="mt-2 pt-2 border-t border-slate-50 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          itemType: 'product',
                          productId: product.id,
                          name: product.name,
                          image: product.images[0],
                          price: product.price,
                          originalPrice: product.originalPrice,
                          vendorId: product.vendorId,
                          vendorName: product.vendorName,
                          variantLabel: product.variants?.[0]?.label,
                          category: product.category,
                        });
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1 bg-brand-700 hover:bg-brand-800 text-white text-[11px] font-bold py-1.5 rounded-xl"
                    >
                      <ShoppingCart className="w-3 h-3" /> Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Remove from wishlist"
                      className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
