import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    shortName: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    status: { type: String, default: 'Enabled' },
    enabled: { type: Boolean, default: true },
    subcategories: { type: [String], default: [] },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    subcategory: { type: String, default: '' },
    vendorId: { type: String, default: '', index: true },
    vendorName: { type: String, default: '' },
    price: { type: Number, required: true, default: 0 },
    originalPrice: { type: Number, default: 0 },
    variants: { type: mongoose.Schema.Types.Mixed, default: [] },
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
    stock: { type: Number, required: true, default: 0 },
    available: { type: Boolean, default: true },
    approvalStatus: { type: String, default: 'Approved' },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 4.7 },
    reviewCount: { type: Number, default: 0 },
    isPopular: { type: Boolean, default: true },
    isTrending: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const customerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, default: '', index: true },
    phone: { type: String, default: '' },
    status: { type: String, default: 'Active' },
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const vendorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    businessName: { type: String, required: true },
    ownerName: { type: String, default: '' },
    email: { type: String, default: '', index: true },
    phone: { type: String, default: '' },
    category: { type: String, default: '' },
    foodBanner: { type: String, default: '' },
    status: { type: String, default: 'Active' },
    approvalStatus: { type: String, default: 'Approved' },
    commissionRate: { type: Number, default: 10 },
  },
  { timestamps: true }
);

const riderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '', index: true },
    vehicleType: { type: String, default: 'Bike' },
    kycStatus: { type: String, default: 'Pending' },
    online: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, default: '', index: true },
    customerName: { type: String, required: true },
    vendorId: { type: String, default: '', index: true },
    vendorName: { type: String, default: '' },
    riderId: { type: String, default: '', index: true },
    riderName: { type: String, default: '' },
    items: { type: mongoose.Schema.Types.Mixed, default: [] },
    totalAmount: { type: Number, required: true, default: 0 },
    paymentMethod: { type: String, default: 'UPI' },
    paymentStatus: { type: String, default: 'Paid' },
    status: { type: String, default: 'New', index: true },
    deliveryAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

const bannerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    image: { type: String, default: '' },
    redirectLink: { type: String, default: '/' },
    displayOrder: { type: Number, default: 1, index: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    discountType: { type: String, default: 'Percent' },
    discountValue: { type: Number, default: 10 },
    minOrder: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 100 },
    usedCount: { type: Number, default: 0 },
    validity: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const offerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    discountLabel: { type: String, default: '' },
    targetType: { type: String, default: 'Category' },
    targetName: { type: String, default: '' },
    validity: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const partnerApplicationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    role: { type: String, required: true, index: true },
    status: { type: String, default: 'Pending', index: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const authAccountSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    role: { type: String, default: 'customer', index: true },
    name: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    status: { type: String, default: 'Active' },
    phone: { type: String, default: '' },
    provider: { type: String, default: 'email' },
  },
  { timestamps: true }
);
authAccountSchema.index({ email: 1, role: 1 }, { unique: true });

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);
export const Vendor = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema);
export const Rider = mongoose.models.Rider || mongoose.model('Rider', riderSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
export const Offer = mongoose.models.Offer || mongoose.model('Offer', offerSchema);
export const PartnerApplication =
  mongoose.models.PartnerApplication || mongoose.model('PartnerApplication', partnerApplicationSchema);
export const AuthAccount =
  mongoose.models.AuthAccount || mongoose.model('AuthAccount', authAccountSchema);
export const AppSetting =
  mongoose.models.AppSetting || mongoose.model('AppSetting', appSettingSchema);
