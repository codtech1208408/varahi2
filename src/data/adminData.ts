export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  walletBalance: number;
  tier: 'VARAHI Plus' | 'Standard';
  status: 'Active' | 'Blocked';
  joinedDate: string;
}

export interface PartnerApplication {
  id: string;
  partnerType: 'Vendor' | 'Rider';
  name: string;
  ownerOrPhone: string;
  categoryOrVehicle: string;
  location: string;
  documentsStatus: 'Verified' | 'Under Review';
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
}

export interface ProductApprovalItem {
  id: string;
  name: string;
  vendorName: string;
  category: string;
  price: number;
  stock: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
  image: string;
}

export interface CommissionRule {
  category: string;
  commissionPercent: number;
  minOrderFee: number;
  active: boolean;
}

export interface DeliverySettings {
  baseFee: number;
  freeDeliveryAbove: number;
  perKmBeyond5Km: number;
  expressSurgeFee: number;
  platformPackagingFee: number;
}

export interface HeroBannerConfig {
  id: string;
  badge: string;
  title: string;
  highlight: string;
  active: boolean;
}

export interface PayoutRequest {
  id: string;
  recipientName: string;
  recipientType: 'Vendor' | 'Rider';
  accountMask: string;
  amount: number;
  requestedAt: string;
  status: 'Pending' | 'Settled' | 'On Hold';
}

export interface TransactionRecord {
  id: string;
  orderId: string;
  customerName: string;
  type: 'Order Payment' | 'Refund' | 'Vendor Settlement' | 'Recharge';
  method: string;
  amount: number;
  status: 'Completed' | 'Refund Pending' | 'Refunded';
  date: string;
}

export interface OperatorConfig {
  id: string;
  name: string;
  type: 'Prepaid / Postpaid' | 'Prepaid';
  commissionPercent: number;
  active: boolean;
  dailyVolume: number;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  subject: string;
  category: 'Order Issue' | 'Refund' | 'Payment' | 'Vendor Feedback';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  rating?: number;
  lastMessage: string;
}

export interface CmsPageItem {
  slug: string;
  title: string;
  lastUpdated: string;
  content: string;
}

export type AdminPermission =
  | 'dashboard'
  | 'users'
  | 'approvals'
  | 'catalog'
  | 'orders'
  | 'finance'
  | 'marketing'
  | 'recharge'
  | 'support'
  | 'rbac';

export interface AdminRoleMember {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Operations Manager' | 'Finance Lead' | 'Catalog Moderator' | 'Support Lead';
  active: boolean;
  permissions: AdminPermission[];
}

export const INITIAL_ADMIN_CUSTOMERS: AdminCustomer[] = [
  {
    id: 'USR-88412',
    name: 'Arjun Menon',
    email: 'arjun.menon@varahi.in',
    phone: '+91 98470 55120',
    city: 'Thrissur, Kerala',
    ordersCount: 24,
    totalSpent: 48920,
    walletBalance: 2485,
    tier: 'VARAHI Plus',
    status: 'Active',
    joinedDate: 'Jan 2024',
  },
  {
    id: 'USR-88419',
    name: 'Sneha Krishnan',
    email: 'sneha.k@gmail.com',
    phone: '+91 97450 22910',
    city: 'Kochi, Kerala',
    ordersCount: 16,
    totalSpent: 29450,
    walletBalance: 640,
    tier: 'VARAHI Plus',
    status: 'Active',
    joinedDate: 'Apr 2024',
  },
  {
    id: 'USR-88435',
    name: 'Karthik Nair',
    email: 'karthik.nair@outlook.com',
    phone: '+91 98950 11842',
    city: 'Bengaluru, Karnataka',
    ordersCount: 9,
    totalSpent: 19800,
    walletBalance: 150,
    tier: 'Standard',
    status: 'Active',
    joinedDate: 'Aug 2025',
  },
  {
    id: 'USR-88451',
    name: 'Meera Thomas',
    email: 'meera.t@yahoo.com',
    phone: '+91 94470 88211',
    city: 'Thrissur, Kerala',
    ordersCount: 4,
    totalSpent: 3420,
    walletBalance: 0,
    tier: 'Standard',
    status: 'Blocked',
    joinedDate: 'Oct 2026',
  },
];

export const INITIAL_PARTNER_APPLICATIONS: PartnerApplication[] = [
  {
    id: 'APP-V401',
    partnerType: 'Vendor',
    name: 'Malabar Spice Roasters',
    ownerOrPhone: 'Pradeep Kumar • +91 98460 77310',
    categoryOrVehicle: 'Grocery & Spices • GSTIN Verified',
    location: 'Swaraj Round, Thrissur',
    documentsStatus: 'Verified',
    status: 'Pending',
    submittedAt: '2 hours ago',
  },
  {
    id: 'APP-R209',
    partnerType: 'Rider',
    name: 'Akhil Raj',
    ownerOrPhone: '+91 96330 44129',
    categoryOrVehicle: 'EV Scooter • DL & RC Verified',
    location: 'Chembukkavu, Thrissur',
    documentsStatus: 'Verified',
    status: 'Pending',
    submittedAt: '3 hours ago',
  },
  {
    id: 'APP-V402',
    partnerType: 'Vendor',
    name: 'TechZone Accessories',
    ownerOrPhone: 'Nikhil Menon • +91 99470 55123',
    categoryOrVehicle: 'Electronics • Trade License Pending',
    location: 'Edappally, Kochi',
    documentsStatus: 'Under Review',
    status: 'Pending',
    submittedAt: 'Yesterday',
  },
  {
    id: 'APP-R198',
    partnerType: 'Rider',
    name: 'Rahul Krishnan (RID10456)',
    ownerOrPhone: '+91 98950 44210',
    categoryOrVehicle: 'KL-08-BX-4920 • Electric Scooter',
    location: 'Thrissur Central',
    documentsStatus: 'Verified',
    status: 'Approved',
    submittedAt: '12 Nov 2026',
  },
];

export const INITIAL_PRODUCT_APPROVALS: ProductApprovalItem[] = [
  {
    id: 'PRD-APR-1',
    name: 'Sony WH-CH720N Wireless ANC Headphones',
    vendorName: 'Varahi Electronics Hub',
    category: 'Electronics',
    price: 8990,
    stock: 22,
    status: 'Pending',
    submittedAt: 'Today, 04:15 PM',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'PRD-APR-2',
    name: 'Organic Wayanad Black Pepper (500g)',
    vendorName: 'Kerala Harvest Organic',
    category: 'Grocery',
    price: 499,
    stock: 65,
    status: 'Pending',
    submittedAt: 'Today, 01:40 PM',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'PRD-APR-3',
    name: 'Steelbird SBA-7 Flip-Up Helmet',
    vendorName: 'Apex Auto & Pitstop',
    category: 'Automobiles',
    price: 2150,
    stock: 14,
    status: 'Approved',
    submittedAt: 'Yesterday',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=200&q=80',
  },
];

export const INITIAL_COMMISSIONS: CommissionRule[] = [
  { category: 'Electronics', commissionPercent: 8, minOrderFee: 0, active: true },
  { category: 'Grocery', commissionPercent: 5, minOrderFee: 10, active: true },
  { category: 'Automobiles', commissionPercent: 10, minOrderFee: 0, active: true },
  { category: 'Food & Restaurants', commissionPercent: 18, minOrderFee: 15, active: true },
  { category: 'Fashion & Lifestyle', commissionPercent: 14, minOrderFee: 0, active: true },
  { category: 'Home & Kitchen', commissionPercent: 11, minOrderFee: 0, active: true },
];

export const INITIAL_DELIVERY_SETTINGS: DeliverySettings = {
  baseFee: 39,
  freeDeliveryAbove: 499,
  perKmBeyond5Km: 10,
  expressSurgeFee: 15,
  platformPackagingFee: 10,
};

export const INITIAL_BANNERS: HeroBannerConfig[] = [
  {
    id: 'BNR-1',
    badge: 'MEGA SHOPPING SALE',
    title: 'Up to 70% OFF Across Electronics, Fashion & Auto',
    highlight: 'Extra ₹250 OFF with code VARAHI50',
    active: true,
  },
  {
    id: 'BNR-2',
    badge: 'EXPRESS FOOD DELIVERY',
    title: 'Craving Something Delicious? Delivered in 25 Mins!',
    highlight: '25% OFF on Food • Code FOODIE25',
    active: true,
  },
  {
    id: 'BNR-3',
    badge: 'RECHARGE HUB',
    title: 'Zero-Fee Mobile Prepaid & Postpaid Recharge',
    highlight: 'Up to ₹15 Cashback to VAARAHI Wallet',
    active: true,
  },
];

export const INITIAL_PAYOUTS: PayoutRequest[] = [
  {
    id: 'PAY-9012',
    recipientName: 'Varahi Electronics Hub',
    recipientType: 'Vendor',
    accountMask: 'HDFC •••• 4821',
    amount: 24500,
    requestedAt: 'Today, 05:10 PM',
    status: 'Pending',
  },
  {
    id: 'PAY-9009',
    recipientName: 'Spice Garden Kitchen',
    recipientType: 'Vendor',
    accountMask: 'ICICI •••• 1904',
    amount: 18200,
    requestedAt: 'Today, 02:30 PM',
    status: 'Pending',
  },
  {
    id: 'PAY-9004',
    recipientName: 'Rahul Krishnan (RID10456)',
    recipientType: 'Rider',
    accountMask: 'UPI • rahul@okaxis',
    amount: 3450,
    requestedAt: 'Yesterday',
    status: 'Settled',
  },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'TXN-70124',
    orderId: 'VH48291',
    customerName: 'Arjun Menon',
    type: 'Order Payment',
    method: 'UPI (GPay)',
    amount: 338,
    status: 'Completed',
    date: '02 Dec 2026',
  },
  {
    id: 'TXN-70119',
    orderId: 'VH48188',
    customerName: 'Sneha Krishnan',
    type: 'Refund',
    method: 'Original Card',
    amount: 1499,
    status: 'Refund Pending',
    date: '02 Dec 2026',
  },
  {
    id: 'TXN-70110',
    orderId: 'VH47904',
    customerName: 'Arjun Menon',
    type: 'Order Payment',
    method: 'Visa Card',
    amount: 3249,
    status: 'Completed',
    date: '27 Nov 2026',
  },
  {
    id: 'TXN-70098',
    orderId: 'PAY-9004',
    customerName: 'Rahul Krishnan',
    type: 'Vendor Settlement',
    method: 'IMPS Payout',
    amount: 3450,
    status: 'Completed',
    date: '01 Dec 2026',
  },
];

export const INITIAL_OPERATORS: OperatorConfig[] = [
  { id: 'jio', name: 'Jio True 5G', type: 'Prepaid / Postpaid', commissionPercent: 1.8, active: true, dailyVolume: 84200 },
  { id: 'airtel', name: 'Airtel 5G Plus', type: 'Prepaid / Postpaid', commissionPercent: 1.6, active: true, dailyVolume: 62500 },
  { id: 'vi', name: 'Vi (Vodafone Idea)', type: 'Prepaid / Postpaid', commissionPercent: 2.2, active: true, dailyVolume: 28900 },
  { id: 'bsnl', name: 'BSNL Bharat', type: 'Prepaid', commissionPercent: 2.5, active: true, dailyVolume: 14300 },
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'SUP-4092',
    customerName: 'Sneha Krishnan',
    subject: 'Refund status for returned headphones #VH48188',
    category: 'Refund',
    priority: 'High',
    status: 'Open',
    createdAt: '25 mins ago',
    rating: 4,
    lastMessage: 'Pickup was completed yesterday; awaiting bank credit.',
  },
  {
    id: 'SUP-4088',
    customerName: 'Karthik Nair',
    subject: 'Rider arrived early — great packaging!',
    category: 'Vendor Feedback',
    priority: 'Low',
    status: 'Resolved',
    createdAt: '3 hours ago',
    rating: 5,
    lastMessage: 'Spice Garden Kitchen biryani arrived piping hot.',
  },
  {
    id: 'SUP-4081',
    customerName: 'Arjun Menon',
    subject: 'Prepaid recharge cashback confirmation',
    category: 'Payment',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: 'Yesterday',
    rating: 5,
    lastMessage: 'Checking wallet credit TXN982341.',
  },
];

export const INITIAL_CMS_PAGES: CmsPageItem[] = [
  {
    slug: 'about',
    title: 'About Us',
    lastUpdated: '01 Dec 2026',
    content:
      'VAARAHI connects customers with verified retail stores, fresh grocery partners, automobile accessories, restaurants, and instant mobile recharges.',
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    lastUpdated: '28 Nov 2026',
    content:
      'Orders placed on VAARAHI are fulfilled by verified multi-vendor partners. Prices include applicable GST unless noted otherwise.',
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: '28 Nov 2026',
    content:
      'Customer addresses, phone numbers, and payment tokens are encrypted and used strictly for order fulfillment and support.',
  },
  {
    slug: 'returns',
    title: 'Return & Refund Policy',
    lastUpdated: '25 Nov 2026',
    content:
      'Eligible electronics, fashion, and auto products carry a 7-day replacement/refund window. Grocery and food issues are refunded instantly to VAARAHI Wallet.',
  },
];

export const INITIAL_ADMIN_ROLES: AdminRoleMember[] = [
  {
    id: 'ADM-01',
    name: 'Santhosh Kumar',
    email: 'admin@vaarahi.in',
    role: 'Super Admin',
    active: true,
    permissions: ['dashboard', 'users', 'approvals', 'catalog', 'orders', 'finance', 'marketing', 'recharge', 'support', 'rbac'],
  },
  {
    id: 'ADM-02',
    name: 'Divya Menon',
    email: 'ops@vaarahi.in',
    role: 'Operations Manager',
    active: true,
    permissions: ['dashboard', 'approvals', 'orders', 'support'],
  },
  {
    id: 'ADM-03',
    name: 'Ramesh Nair',
    email: 'finance@vaarahi.in',
    role: 'Finance Lead',
    active: true,
    permissions: ['dashboard', 'finance', 'recharge'],
  },
  {
    id: 'ADM-04',
    name: 'Ananya Das',
    email: 'catalog@vaarahi.in',
    role: 'Catalog Moderator',
    active: true,
    permissions: ['dashboard', 'catalog', 'marketing'],
  },
];

export const AVAILABLE_RIDERS = [
  { id: 'RID10456', name: 'Rahul Krishnan', phone: '+91 98950 44210', vehicle: 'KL-08-BX-4920 • EV Scooter', rating: 4.9 },
  { id: 'RID10219', name: 'Vivek Das', phone: '+91 97450 88219', vehicle: 'KL-08-AZ-1102 • Scooter', rating: 4.8 },
  { id: 'RID10502', name: 'Suresh Babu', phone: '+91 94460 33190', vehicle: 'KL-08-CD-7741 • EV Bike', rating: 4.7 },
];
