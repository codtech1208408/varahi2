import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Plus, Minus, Star } from 'lucide-react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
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
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 p-2.5 sm:p-3 flex flex-col">
      {/* Square Image Area + Wishlist Heart */}
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-square rounded-xl overflow-hidden bg-slate-50 mb-2.5"
      >
        <SmartImage
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
        />

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-sm transition-all ${
            wishlisted
              ? 'bg-white text-rose-500 scale-105'
              : 'bg-white/95 text-slate-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      {/* Title */}
      <Link
        to={`/product/${product.id}`}
        className="font-bold text-slate-900 text-xs sm:text-[13px] leading-snug line-clamp-2 min-h-[34px] hover:text-brand-700 transition-colors"
      >
        {product.name}
      </Link>

      {/* Price + Rating */}
      <div className="flex items-center justify-between gap-1 mt-1.5">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
            ₹{displayPrice.toLocaleString('en-IN')}
          </span>
          {displayOriginal > displayPrice && (
            <span className="text-[11px] text-slate-400 line-through tabular-nums truncate">
              ₹{displayOriginal.toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-600 shrink-0">
          <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
          {product.rating.toFixed(1)}
        </span>
      </div>

      {/* Yellow Discount Pill (Matches Reference Card) */}
      {discountPercent > 0 && (
        <div className="mt-2 bg-gradient-to-r from-amber-300 to-gold-400 text-slate-950 text-[10.5px] sm:text-[11px] font-extrabold py-1 px-2 rounded-full text-center tracking-wide">
          {discountPercent}% OFF
        </div>
      )}

      {/* Compact Add to Cart Action */}
      <div className="mt-2 pt-2 border-t border-slate-50">
        {inCart ? (
          <div className="w-full inline-flex items-center justify-between bg-brand-700 text-white rounded-xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                updateCartQuantity(cartItemId, -1);
              }}
              className="px-3 py-1.5 hover:bg-brand-800 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold tabular-nums">{inCart.quantity} in cart</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                updateCartQuantity(cartItemId, 1);
              }}
              className="px-3 py-1.5 hover:bg-brand-800 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-brand-50 hover:bg-brand-700 text-brand-800 hover:text-white font-bold text-[11px] sm:text-xs py-1.5 px-3 rounded-xl transition-all border border-brand-100 hover:border-brand-700"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
};
