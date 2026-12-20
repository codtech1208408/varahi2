export type CategorySlug =
  | 'electronics'
  | 'grocery'
  | 'automobiles'
  | 'food'
  | 'fashion'
  | 'home-living'
  | 'beauty'
  | 'recharge-bills';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  itemCount: string;
  badge?: string;
  image: string;
  accentBg: string;
  accentText: string;
  subcategories: string[];
  bannerGradient: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: CategorySlug;
  rating: number;
  reviewCount: number;
  location: string;
  verified: boolean;
  joinedYear: number;
  responseTime: string;
  badge?: string;
  logo: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  originalPrice: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: CategorySlug;
  subcategory: string;
  brand: string;
  vendorId: string;
  vendorName: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  images: string[];
  description: string;
  highlights: string[];
  stock: number;
  variants?: ProductVariant[];
  specs?: Record<string, string>;
  deliveryFee?: number;
  gstFee?: number;
  isTrending?: boolean;
  isPopular?: boolean;
  deliveryEta: string;
  tags: string[];
  reviews: ProductReview[];
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  isVeg: boolean;
  isBestseller?: boolean;
  available: boolean;
  rating: number;
  calories?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  costForTwo: number;
  distance: string;
  location: string;
  isOpen: boolean;
  offerText?: string;
  image: string;
  bannerImage: string;
  menuCategories: string[];
  menu: FoodItem[];
}

export interface CartItem {
  id: string;
  itemType: 'product' | 'food';
  productId: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  quantity: number;
  vendorId: string;
  vendorName: string;
  variantLabel?: string;
  isVeg?: boolean;
  category: string;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  maxDiscount?: number;
  minOrderValue: number;
  categoryLabel: string;
  expiry: string;
}

export type OrderStage =
  | 'Order Placed'
  | 'Vendor Accepted'
  | 'Rider Assigned'
  | 'Order Picked Up'
  | 'On the Way'
  | 'Delivered';

export interface OrderRider {
  id: string;
  name: string;
  phone: string;
  rating: number;
  vehicle: string;
  avatar: string;
}

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  platformFee: number;
  total: number;
  couponCode?: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'COD' | 'Wallet';
  paymentStatus: 'Paid' | 'Pending on Delivery';
  address: Address;
  currentStageIndex: number;
  pickupOtp?: string;
  deliveryOtp?: string;
  vendorStatus?: string;
  estimatedDelivery: string;
  rider?: OrderRider;
}

export interface RechargeTransaction {
  id: string;
  type: 'Mobile Prepaid' | 'Mobile Postpaid' | 'DTH' | 'Electricity' | 'Broadband' | 'Water' | 'Gas' | 'FASTag';
  operator: string;
  identifier: string;
  amount: number;
  status: 'Success' | 'Pending' | 'Failed';
  date: string;
  planSummary: string;
  cashback?: number;
}

export interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'credit' | 'debit';
  reference: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  category: 'order' | 'offer' | 'wallet' | 'system';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  joinedDate: string;
  membershipTier: 'VARAHI Plus' | 'Standard';
}
