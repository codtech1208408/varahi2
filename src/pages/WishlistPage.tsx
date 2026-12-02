import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, ArrowRight, Star } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {savedProducts.map((product) => {
            const discount = Math.round(
              ((product.originalPrice - product.price) / product.originalPrice) * 100
            );
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden flex flex-col"
              >
                <Link to={`/product/${product.id}`} className="relative aspect-[4/3] block">
                  <SmartImage src={product.images[0]} alt={product.name} className="w-full h-full" />
                  {discount > 0 && (
                    <span className="absolute top-3 left-3 bg-brand-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      {discount}% OFF
                    </span>
                  )}
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="truncate">{product.vendorName}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                      <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                      {product.rating}
                    </span>
                  </div>
                  <Link
                    to={`/product/${product.id}`}
                    className="font-bold text-sm text-slate-900 line-clamp-2 hover:text-brand-700 mb-3"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-auto space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex gap-2">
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
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold py-2.5 rounded-xl"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Remove from wishlist"
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
