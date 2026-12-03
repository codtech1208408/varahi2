import { CategorySlug, OrderStage } from '../types';

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  registeredDate: string;
  totalOrders: number;
  totalSpent: number;
  status: 'Active' | 'Blocked';
  city: string;
}

export interface AdminVendor {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  category: CategorySlug;
  address: string;
  gstNumber: string;
  licenseDoc: string;
  idProofDoc: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  approvalStatus: 'Approved' | 'Pending' | 'Rejected';
  totalProducts: number;
  totalOrders: number;
  totalSales: number;
  commissionRate: number;
  netEarnings: number;
  joinedDate: string;
}

export interface AdminRider {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  vehicle: string;
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  kycDocs: string;
  status: 'Active' | 'Inactive';
  onlineStatus: 'Online' | 'Offline';
  assignedDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  earnings: number;
  incentives: number;
  rating: number;
}

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  status: 'Enabled' | 'Disabled';
  subcategories: string[];
  productCount: number;
}

export interface AdminProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  vendorId: string;
  vendorName: string;
  price: number;
  discountPrice: number;
  variants: string;
  stock: number;
  available: boolean;
  approvalStatus: 'Approved' | 'Pending' | 'Rejected';
  image: string;
}

export type AdminOrderStatus =
  | 'New'
  | 'Pending'
  | 'Accepted'
  | 'Processing'
  | 'Ready for Pickup'
  | 'Assigned'
  | 'Picked Up'
  | 'On the Way'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export interface AdminOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  vendorId: string;
  vendorName: string;
  riderId?: string;
  riderName?: string;
  itemsSummary: string;
  amount: number;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'COD' | 'Wallet';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded' | 'Failed';
  deliveryAddress: string;
  pickupAddress: string;
  dateTime: string;
  status: AdminOrderStatus;
  stageIndex: number;
}

export interface AdminTransaction {
  id: string;
  orderId: string;
  customerName: string;
  method: 'UPI' | 'Card' | 'NetBanking' | 'COD' | 'Wallet';
  amount: number;
  date: string;
  status: 'Success' | 'Failed' | 'Pending';
}

export interface AdminPayout {
  id: string;
  partnerType: 'Vendor' | 'Rider';
  partnerId: string;
  partnerName: string;
  grossAmount: number;
  commissionDeducted: number;
  netPayable: number;
  requestDate: string;
  reference: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
}

export interface AdminRefund {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  reason: string;
  requestDate: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Processed';
}

export interface AdminBanner {
  id: string;
  title: string;
  image: string;
  redirectLink: string;
  displayOrder: number;
  enabled: boolean;
}

export interface AdminOffer {
  id: string;
  title: string;
  discountLabel: string;
  targetType: 'Category' | 'Product';
  targetName: string;
  validity: string;
  active: boolean;
}

export interface AdminCoupon {
  code: string;
  discountType: 'Percent' | 'Flat';
  discountValue: number;
  minOrder: number;
  maxDiscount: number;
  validity: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface RechargeOperator {
  id: string;
  name: string;
  service: 'Mobile Prepaid' | 'Mobile Postpaid' | 'DTH' | 'Electricity' | 'Utility';
  commissionPercent: number;
  enabled: boolean;
}

export interface AdminRechargeTx {
  id: string;
  customerName: string;
  service: 'Mobile Prepaid' | 'Mobile Postpaid' | 'DTH' | 'Electricity' | 'Broadband';
  consumerNumber: string;
  operatorName: string;
  amount: number;
  commissionEarned: number;
  date: string;
  status: 'Success' | 'Pending' | 'Failed';
}

export interface AdminNotificationLog {
  id: string;
  title: string;
  message: string;
  audience: 'Customers' | 'Vendors' | 'Riders' | 'All Users';
  sentAt: string;
  recipientsCount: number;
}

export interface SupportTicket {
  id: string;
  requesterType: 'Customer' | 'Vendor' | 'Rider';
  requesterName: string;
  subject: string;
  description: string;
  date: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedStaff: string;
  reply?: string;
}

export interface CmsPageItem {
  slug: string;
  title: string;
  lastUpdated: string;
  content: string;
}

export interface AdminRole {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  permissions: string[];
}
