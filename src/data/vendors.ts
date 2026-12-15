import { Vendor, Coupon, Address } from '../types';

export const VENDORS: Vendor[] = [];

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
