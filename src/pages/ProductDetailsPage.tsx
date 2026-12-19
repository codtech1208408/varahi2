import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  RotateCcw,
  Store,
  Plus,
  Minus,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { getLiveProducts } from '../data/products';
import { VENDORS } from '../data/vendors';
import { ProductCard } from '../components/common/ProductCard';
import { SmartImage } from '../components/common/SmartImage';
import { useStore } from '../context/StoreContext';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, selectedLocation, showToast } = useStore();

  const [dbProducts, setDbProducts] = useState(() => getLiveProducts());
  const [loadingProduct, setLoadingProduct] = useState(true);

  useEffect(() => {
    fetch('/api/v1/store/varahi_vendor_products')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          const base = getLiveProducts();
          const map = new Map(base.map((p) => [p.id, p]));
          res.value.forEach((p: typeof base[number]) => {
            if (p && p.id) map.set(p.id, p);
          });
          setDbProducts(Array.from(map.values()));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingProduct(false));
  }, [id]);

  const product = dbProducts.find((p) => p.id === id) || dbProducts[0];
  const vendor = product ? VENDORS.find((v) => v.id === product.vendorId) : undefined;
  const relatedProducts = product
    ? dbProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
    : [];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('680020');
  const [pincodeChecked, setPincodeChecked] = useState(true);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedVariantIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        {loadingProduct ? (
          <p className="text-slate-500 font-medium">Loading product details...</p>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-slate-900">Product not found</h1>
            <p className="text-sm text-slate-500">This product may have been removed or is unavailable.</p>
            <Link to="/" className="inline-block px-5 py-2.5 rounded-xl bg-brand-700 text-white font-bold text-sm">
              Back to Home
            </Link>
          </>
        )}
      </div>
    );
  }

  const activeVariant = product.variants?.[selectedVariantIdx];
  const currentPrice = activeVariant ? activeVariant.price : product.price;
  const originalPrice = activeVariant ? activeVariant.originalPrice : product.originalPrice;
  const currentStock = activeVariant ? activeVariant.stock : product.stock;
  const discountPct =
    originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(
      {
        itemType: 'product',
        productId: product.id,
        name: product.name,
        image: product.images[0],
        price: currentPrice,
        originalPrice,
        vendorId: product.vendorId,
        vendorName: product.vendorName,
        variantLabel: activeVariant?.label,
        category: product.category,
      },
      quantity
    );
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6 space-y-4 sm:space-y-12">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span>/</span>
        <Link to={`/category/${product.category}`} className="capitalize hover:text-brand-700">
          {product.category.replace('-', ' ')}
        </Link>
        <span>/</span>
        <span className="text-slate-900 truncate max-w-xs sm:max-w-md">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative h-52 sm:h-auto sm:aspect-square sm:max-h-[360px] w-full max-w-md mx-auto rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-card">
            <SmartImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full"
            />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 bg-brand-700 text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow">
                {discountPct}% OFF
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle Wishlist"
              className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center shadow-md transition-all ${
                wishlisted
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/95 text-slate-600 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {(product.images || []).length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {(product.images || []).map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImageIdx === idx
                      ? 'border-brand-700 ring-2 ring-brand-200'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Purchase Info */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 p-4 sm:p-8 shadow-card space-y-3.5 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 px-3 py-1 rounded-full">
                {product.brand}
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  currentStock > 5
                    ? 'bg-emerald-50 text-emerald-700'
                    : currentStock > 0
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {currentStock > 0 ? `In Stock (${currentStock} available)` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            {/* Rating Summary */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg text-xs">
                {product.rating.toFixed(1)} <Star className="w-3.5 h-3.5 fill-white" />
              </span>
              <span className="font-semibold text-slate-600">
                {product.reviewCount.toLocaleString('en-IN')} Verified Ratings &amp; Reviews
              </span>
            </div>

            {/* Price Block */}
            <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  ₹{currentPrice.toLocaleString('en-IN')}
                </span>
                {originalPrice > currentPrice && (
                  <>
                    <span className="text-base text-slate-400 line-through tabular-nums">
                      ₹{originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-700">
                      Save ₹{(originalPrice - currentPrice).toLocaleString('en-IN')} ({discountPct}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes • Extra cashback with VARAHI Wallet</p>
            </div>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Select Option
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedVariantIdx === idx
                          ? 'border-brand-700 bg-brand-700 text-white shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-slate-200/70 rounded-l-xl"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-extrabold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                    className="p-2.5 hover:bg-slate-200/70 rounded-r-xl"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={currentStock === 0}
                  className="inline-flex items-center justify-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-800 border-2 border-brand-700 font-extrabold text-sm py-3.5 px-6 rounded-2xl transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={currentStock === 0}
                  className="inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm py-3.5 px-6 rounded-2xl shadow-lg transition-colors"
                >
                  <Zap className="w-4 h-4 text-gold-300" />
                  Buy Now
                </button>
              </div>
            </div>

            {/* Delivery Checker */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand-700" />
                  Delivering to {selectedLocation.city}
                </span>
                <span className="text-xs font-bold text-emerald-700">{product.deliveryEta}</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter pincode"
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-brand-600"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPincodeChecked(true);
                    showToast(`Express delivery available at ${pincode}`);
                  }}
                  className="text-xs font-bold text-brand-700 px-4 py-2 rounded-xl bg-brand-50 hover:bg-brand-100"
                >
                  Check
                </button>
              </div>
              {pincodeChecked && (
                <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Free delivery available • Cash on Delivery eligible
                </p>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] font-semibold text-slate-700">
                <Truck className="w-4 h-4 text-brand-700 mx-auto mb-1" />
                Express Dispatch
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] font-semibold text-slate-700">
                <RotateCcw className="w-4 h-4 text-brand-700 mx-auto mb-1" />
                {/(food|restaurant)/i.test(product.category || '') ? 'No Returns on Food' : '7-Day Returns'}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] font-semibold text-slate-700">
                <ShieldCheck className="w-4 h-4 text-brand-700 mx-auto mb-1" />
                100% Genuine
              </div>
            </div>
          </div>

          {/* Vendor Information Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-800 flex items-center justify-center shrink-0">
                  <Store className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-slate-900">{product.vendorName}</h3>
                    <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                      Verified Seller
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {vendor?.location || 'Thrissur, Kerala'} • {vendor?.responseTime || 'Fast shipping'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1 font-extrabold text-sm text-slate-900">
                  <Star className="w-4 h-4 fill-gold-400 text-gold-400" />
                  {vendor?.rating || 4.8}
                </div>
                <p className="text-[11px] text-slate-400">Seller Rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description, Highlights & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-card space-y-5">
          <h2 className="text-xl font-extrabold text-slate-900">Product Overview &amp; Highlights</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
          <ul className="space-y-2.5 pt-2">
            {(product.highlights || []).map((hl) => (
              <li key={hl} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Customer Reviews</h2>
            <span className="text-xs font-bold text-brand-700">{product.rating} / 5.0</span>
          </div>
          {(product.reviews || []).length === 0 ? (
            <div className="p-5 rounded-2xl bg-slate-50 text-center text-sm text-slate-500">
              Rated {product.rating}★ across {product.reviewCount} verified purchases. Be the first
              to write a detailed review after delivery!
            </div>
          ) : (
            <div className="space-y-4">
              {(product.reviews || []).map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">{rev.author}</span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-700">
                      {rev.rating} <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-800">{rev.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-slate-400 pt-1">
                    {rev.date} • Verified Purchase
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-5">
            Related Products You May Like
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
