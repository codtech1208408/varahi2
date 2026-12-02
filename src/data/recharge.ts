import { RechargeTransaction, Order, WalletTransaction, NotificationItem } from '../types';

export const TELECOM_OPERATORS = [
  { id: 'jio', name: 'Jio True 5G', badge: '5G Ready', color: 'bg-blue-600' },
  { id: 'airtel', name: 'Airtel 5G Plus', badge: 'Popular', color: 'bg-red-600' },
  { id: 'vi', name: 'Vi (Vodafone Idea)', badge: 'Hero Unlimited', color: 'bg-amber-600' },
  { id: 'bsnl', name: 'BSNL Bharat', badge: 'Value', color: 'bg-emerald-600' },
];

export const DTH_OPERATORS = [
  { id: 'tata', name: 'Tata Play', color: 'bg-purple-700' },
  { id: 'airtel-dth', name: 'Airtel Digital TV', color: 'bg-red-600' },
  { id: 'dish', name: 'Dish TV', color: 'bg-orange-600' },
  { id: 'sun', name: 'Sun Direct', color: 'bg-amber-500' },
];

export const ELECTRICITY_BOARDS = [
  'KSEB — Kerala State Electricity Board',
  'BESCOM — Bangalore Electricity Supply Co.',
  'TANGEDCO — Tamil Nadu Generation & Distribution',
  'MSEDCL — Mahavitaran Maharashtra',
  'Tata Power — Mumbai',
];

export interface RechargePlan {
  id: string;
  amount: number;
  validity: string;
  data: string;
  calls: string;
  category: 'Unlimited' | 'Data' | 'Yearly' | 'Top-up';
  tag?: string;
  benefits: string;
}

export const MOBILE_PLANS: RechargePlan[] = [
  {
    id: 'plan-1',
    amount: 299,
    validity: '28 Days',
    data: '1.5 GB/day',
    calls: 'Unlimited',
    category: 'Unlimited',
    tag: 'Bestseller',
    benefits: 'Unlimited True 5G Data + 100 SMS/day',
  },
  {
    id: 'plan-2',
    amount: 349,
    validity: '28 Days',
    data: '2 GB/day',
    calls: 'Unlimited',
    category: 'Unlimited',
    tag: 'True 5G',
    benefits: 'Unlimited 5G + OTT Mobile Pack + 100 SMS/day',
  },
  {
    id: 'plan-3',
    amount: 799,
    validity: '84 Days',
    data: '1.5 GB/day',
    calls: 'Unlimited',
    category: 'Unlimited',
    tag: 'Most Popular',
    benefits: '84 Days uninterrupted Unlimited Calls & Data',
  },
  {
    id: 'plan-4',
    amount: 2999,
    validity: '365 Days',
    data: '2.5 GB/day',
    calls: 'Unlimited',
    category: 'Yearly',
    tag: 'Best Value',
    benefits: 'Full Year Pack + Prime Video Mobile + 5G Unlimited',
  },
  {
    id: 'plan-5',
    amount: 148,
    validity: '28 Days',
    data: '10 GB High-Speed',
    calls: 'Data Only',
    category: 'Data',
    benefits: '10 GB Data + 12 OTT Apps Subscription',
  },
  {
    id: 'plan-6',
    amount: 100,
    validity: 'NA',
    data: 'Talktime ₹81.75',
    calls: 'Standard Rates',
    category: 'Top-up',
    benefits: 'Main balance talktime for international & roaming calls',
  },
];

export const INITIAL_RECHARGE_HISTORY: RechargeTransaction[] = [
  {
    id: 'TXN982341',
    type: 'Mobile Prepaid',
    operator: 'Jio True 5G',
    identifier: '98470 55120',
    amount: 349,
    status: 'Success',
    date: '29 Nov 2026, 10:15 AM',
    planSummary: '2 GB/day • 28 Days • Unlimited 5G',
    cashback: 15,
  },
  {
    id: 'TXN982118',
    type: 'Electricity',
    operator: 'KSEB — Kerala State Electricity Board',
    identifier: 'Cons. No: 11548920341',
    amount: 1420,
    status: 'Success',
    date: '21 Nov 2026, 04:40 PM',
    planSummary: 'Bi-monthly Home Bill • Nov 2026',
    cashback: 25,
  },
  {
    id: 'TXN981702',
    type: 'DTH',
    operator: 'Tata Play',
    identifier: 'Sub ID: 1094827112',
    amount: 425,
    status: 'Success',
    date: '14 Nov 2026, 07:12 PM',
    planSummary: 'South Sports HD Monthly Pack',
    cashback: 10,
  },
  {
    id: 'TXN981205',
    type: 'Broadband',
    operator: 'ACT Fibernet',
    identifier: 'Acct: 102938475',
    amount: 999,
    status: 'Pending',
    date: '02 Dec 2026, 02:10 PM',
    planSummary: '300 Mbps Unlimited Fiber',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'VH48291',
    createdAt: '02 Dec 2026, 04:55 PM',
    items: [
      {
        id: 'cart-demo-1',
        itemType: 'food',
        productId: 'food-101',
        name: 'Thalassery Chicken Dum Biryani',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
        price: 279,
        originalPrice: 340,
        quantity: 1,
        vendorId: 'rest-1',
        vendorName: 'Spice Garden Kitchen',
        isVeg: false,
        category: 'food',
      },
      {
        id: 'cart-demo-2',
        itemType: 'food',
        productId: 'food-104',
        name: 'Classic Malabar Mango Lassi',
        image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=700&q=80',
        price: 99,
        originalPrice: 99,
        quantity: 1,
        vendorId: 'rest-1',
        vendorName: 'Spice Garden Kitchen',
        isVeg: true,
        category: 'food',
      },
    ],
    subtotal: 378,
    deliveryFee: 0,
    discount: 50,
    platformFee: 10,
    total: 338,
    couponCode: 'FOODIE25',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    address: {
      id: 'addr-1',
      label: 'Home',
      fullName: 'Arjun Menon',
      phone: '+91 98470 55120',
      line1: 'Kumar Residence, 14B Palace View',
      line2: 'Near Vadakkumnathan Temple, Chembukkavu',
      city: 'Thrissur',
      state: 'Kerala',
      pincode: '680020',
      isDefault: true,
    },
    currentStageIndex: 4,
    estimatedDelivery: 'Arriving in 12 mins',
    rider: {
      id: 'RID10456',
      name: 'Rahul Krishnan',
      phone: '+91 98950 44210',
      rating: 4.9,
      vehicle: 'KL-08-BX-4920 • Electric Scooter',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
  },
  {
    id: 'VH47904',
    createdAt: '27 Nov 2026, 11:20 AM',
    items: [
      {
        id: 'cart-demo-3',
        itemType: 'product',
        productId: 'prod-elec-2',
        name: 'SoundPulse Pro ANC Wireless Headphones',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        price: 3499,
        originalPrice: 6999,
        quantity: 1,
        vendorId: 'VND10234',
        vendorName: 'Varahi Electronics Hub',
        variantLabel: 'Matte Obsidian',
        category: 'electronics',
      },
    ],
    subtotal: 3499,
    deliveryFee: 0,
    discount: 250,
    platformFee: 0,
    total: 3249,
    couponCode: 'VARAHI50',
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    address: {
      id: 'addr-1',
      label: 'Home',
      fullName: 'Arjun Menon',
      phone: '+91 98470 55120',
      line1: 'Kumar Residence, 14B Palace View',
      line2: 'Near Vadakkumnathan Temple, Chembukkavu',
      city: 'Thrissur',
      state: 'Kerala',
      pincode: '680020',
      isDefault: true,
    },
    currentStageIndex: 5,
    estimatedDelivery: 'Delivered on 28 Nov 2026',
    rider: {
      id: 'RID10219',
      name: 'Vivek Das',
      phone: '+91 97450 88219',
      rating: 4.8,
      vehicle: 'KL-08-AZ-1102',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    },
  },
];

export const INITIAL_WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'WLT-501',
    title: 'Cashback • KSEB Electricity Bill',
    date: '21 Nov 2026',
    amount: 25,
    type: 'credit',
    reference: 'TXN982118',
  },
  {
    id: 'WLT-502',
    title: 'Added Money via UPI',
    date: '19 Nov 2026',
    amount: 2000,
    type: 'credit',
    reference: 'UPI4420192',
  },
  {
    id: 'WLT-503',
    title: 'Paid for Grocery Order #VH47510',
    date: '16 Nov 2026',
    amount: 540,
    type: 'debit',
    reference: 'VH47510',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Your Order #VH48291 is On the Way!',
    message: 'Rider Rahul Krishnan has picked up your order from Spice Garden Kitchen and is 1.1 km away.',
    time: '5 mins ago',
    read: false,
    category: 'order',
  },
  {
    id: 'notif-2',
    title: 'Mega Shopping Sale: Extra ₹250 OFF',
    message: 'Use code VARAHI50 on orders above ₹1,499 across Electronics & Automobiles.',
    time: '2 hours ago',
    read: false,
    category: 'offer',
  },
  {
    id: 'notif-3',
    title: '₹15 Cashback Credited',
    message: 'Cashback for your Jio True 5G recharge of ₹349 has been added to your VARAHI Wallet.',
    time: '3 days ago',
    read: true,
    category: 'wallet',
  },
];
