import { Vendor, Coupon, Address } from '../types';

export const VENDORS: Vendor[] = [
  {
    id: 'VND10234',
    name: 'Varahi Electronics Hub',
    category: 'electronics',
    rating: 4.8,
    reviewCount: 3420,
    location: 'MG Road, Thrissur',
    verified: true,
    joinedYear: 2022,
    responseTime: 'Usually ships in 2 hrs',
    badge: 'Top Tech Seller',
    logo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'VND10412',
    name: 'Digital Pulse Superstore',
    category: 'electronics',
    rating: 4.7,
    reviewCount: 1890,
    location: 'Edappally, Kochi',
    verified: true,
    joinedYear: 2023,
    responseTime: 'Same-day dispatch',
    badge: 'Authorized Dealer',
    logo: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'VND20188',
    name: 'GreenBasket Fresh Mart',
    category: 'grocery',
    rating: 4.9,
    reviewCount: 5120,
    location: 'Chembukkavu, Thrissur',
    verified: true,
    joinedYear: 2021,
    responseTime: '15-min express dispatch',
    badge: 'Farm Fresh Certified',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'VND20509',
    name: 'Kerala Harvest Organic',
    category: 'grocery',
    rating: 4.7,
    reviewCount: 1260,
    location: 'Palarivattom, Kochi',
    verified: true,
    joinedYear: 2023,
    responseTime: '30-min dispatch',
    logo: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'VND30911',
    name: 'Apex Auto & Pitstop',
    category: 'automobiles',
    rating: 4.8,
    reviewCount: 980,
    location: 'Poonkunnam, Thrissur',
    verified: true,
    joinedYear: 2022,
    responseTime: 'Ships within 4 hrs',
    badge: 'OEM Certified',
    logo: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'VND40120',
    name: 'Aura Lifestyle Studio',
    category: 'fashion',
    rating: 4.6,
    reviewCount: 2140,
    location: 'Indiranagar, Bengaluru',
    verified: true,
    joinedYear: 2023,
    responseTime: 'Ships in 24 hrs',
    badge: 'Trending Brand',
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80',
  },
];

export const COUPONS: Coupon[] = [
  {
    code: 'VARAHI50',
    title: 'Flat ₹250 OFF on Marketplace',
    description: 'Applicable on Electronics, Automobiles & Fashion orders above ₹1,499.',
    discountType: 'flat',
    discountValue: 250,
    minOrderValue: 1499,
    categoryLabel: 'All Shopping',
    expiry: 'Valid till 31 Dec 2026',
  },
  {
    code: 'FOODIE25',
    title: '25% OFF on Food & Dining',
    description: 'Save up to ₹150 on top restaurants. Minimum cart value ₹299.',
    discountType: 'percent',
    discountValue: 25,
    maxDiscount: 150,
    minOrderValue: 299,
    categoryLabel: 'Food & Restaurants',
    expiry: 'Valid till 31 Dec 2026',
  },
  {
    code: 'FRESH100',
    title: '₹100 OFF on Fresh Grocery',
    description: 'Instant savings on fruits, veggies & staples above ₹699.',
    discountType: 'flat',
    discountValue: 100,
    minOrderValue: 699,
    categoryLabel: 'Grocery',
    expiry: 'Valid this weekend',
  },
  {
    code: 'MEGA15',
    title: '15% OFF Storewide (Max ₹750)',
    description: 'Extra 15% discount on orders above ₹2,999 across all vendors.',
    discountType: 'percent',
    discountValue: 15,
    maxDiscount: 750,
    minOrderValue: 2999,
    categoryLabel: 'Mega Sale',
    expiry: 'Limited Period Offer',
  },
];

export const INITIAL_ADDRESSES: Address[] = [
  {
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
  {
    id: 'addr-2',
    label: 'Work',
    fullName: 'Arjun Menon',
    phone: '+91 98470 55120',
    line1: 'Floor 4, Infopark Tech Tower',
    line2: 'Koratty Campus',
    city: 'Thrissur',
    state: 'Kerala',
    pincode: '680308',
    isDefault: false,
  },
];

export const DELIVERY_LOCATIONS = [
  { city: 'Thrissur, Kerala', area: 'Chembukkavu • 680020', eta: '15-25 mins' },
  { city: 'Kochi, Kerala', area: 'Edappally • 682024', eta: '20-30 mins' },
  { city: 'Bengaluru, Karnataka', area: 'Indiranagar • 560038', eta: '20-35 mins' },
  { city: 'Chennai, Tamil Nadu', area: 'Adyar • 600020', eta: '25-40 mins' },
  { city: 'Mumbai, Maharashtra', area: 'Bandra West • 400050', eta: '25-40 mins' },
];

export function getLiveCoupons(): Coupon[] {
  try {
    const raw = localStorage.getItem('varahi_admin_coupons');
    if (!raw) return COUPONS;
    const adminList = JSON.parse(raw) as Array<{
      code: string;
      discountType: 'Percent' | 'Flat';
      discountValue: number;
      minOrder: number;
      maxDiscount: number;
      validity: string;
      active: boolean;
    }>;
    if (!Array.isArray(adminList)) return COUPONS;

    const baseMap = new Map(COUPONS.map((c) => [c.code, c]));
    return adminList
      .filter((ac) => ac.active !== false)
      .map((ac) => {
        const existing = baseMap.get(ac.code);
        if (existing) {
          return {
            ...existing,
            discountType: ac.discountType === 'Percent' ? 'percent' : 'flat',
            discountValue: ac.discountValue,
            maxDiscount: ac.maxDiscount,
            minOrderValue: ac.minOrder,
            expiry: ac.validity ? `Valid till ${ac.validity}` : existing.expiry,
          };
        }
        return {
          code: ac.code,
          title:
            ac.discountType === 'Percent'
              ? `${ac.discountValue}% OFF (Max ₹${ac.maxDiscount})`
              : `₹${ac.discountValue} OFF`,
          description: `Save on orders above ₹${ac.minOrder}.`,
          discountType: ac.discountType === 'Percent' ? 'percent' : 'flat',
          discountValue: ac.discountValue,
          maxDiscount: ac.maxDiscount,
          minOrderValue: ac.minOrder,
          categoryLabel: 'All Categories',
          expiry: ac.validity ? `Valid till ${ac.validity}` : 'Limited Time',
        };
      });
  } catch {
    return COUPONS;
  }
}
