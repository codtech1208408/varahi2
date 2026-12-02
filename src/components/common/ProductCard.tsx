import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart, Plus, Minus, Store, Clock } from 'lucide-react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { cart, addToCart, updateCartQuantity, isInWishlist, toggleWishlist } = useStore();
  const wishlisted = isInWishlist(product.id);

  const defaultVariant = product.variants?.[0];
  const displayPrice = defaultVariant ? defaultVariant.price : product.price;
  const displayOriginal = defaultVariant ? defaultVariant.originalPrice : product.originalPrice;
  const discountPercent =
    displayOriginal > displayPrice
      ? Math.round(((displayOriginal - displayPrice) / displayOriginal) * 100)
      : 0;

  const cartItemId = `${product.id}__${defaultVariant?.label || 'default'}`;
  const inCart = cart.find((c) => c.id === cartItemId);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      itemType: 'product',
      productId: product.id,
      name: product.name,
      image: product.images[0],
      price: displayPrice,
      originalPrice: displayOriginal,
      vendorId: product.vendorId,
      vendorName: product.vendorName,
      variantLabel: defaultVariant?.label,
      category: product.category,
    });
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden">
      {/* Image Area */}
      <Link to={`/product/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-50">
        <SmartImage
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-gradient-to-r from-brand-700 to-brand-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
            wishlisted
              ? 'bg-rose-500 text-white scale-105'
              : 'bg-white/90 text-slate-500 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Delivery ETA Pill */}
        {!compact && (
          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
            <Clock className="w-3 h-3 text-brand-600" />
            {product.deliveryEta}
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md truncate">
            <Store className="w-3 h-3 shrink-0" />
            <span className="truncate">{product.vendorName}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 shrink-0">
            <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400 font-normal">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="font-semibold text-slate-900 text-sm sm:text-[15px] leading-snug line-clamp-2 hover:text-brand-700 transition-colors mb-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2 flex items-end justify-between gap-2 border-t border-slate-50">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {displayOriginal > displayPrice && (
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  ₹{displayOriginal.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.stock <= 10 && (
              <p className="text-[11px] font-semibold text-amber-600">Only {product.stock} left</p>
            )}
          </div>

          {inCart ? (
            <div className="inline-flex items-center bg-brand-700 text-white rounded-xl overflow-hidden shadow-sm">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  updateCartQuantity(cartItemId, -1);
                }}
                className="p-2 hover:bg-brand-800 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs font-bold tabular-nums">{inCart.quantity}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  updateCartQuantity(cartItemId, 1);
                }}
                className="p-2 hover:bg-brand-800 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 bg-brand-50 hover:bg-brand-700 text-brand-800 hover:text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all border border-brand-200 hover:border-brand-700"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
