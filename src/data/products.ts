import { Product } from '../types';

export const PRODUCTS: Product[] = [];

export function getLiveProducts(): Product[] {
  try {
    let baseList = PRODUCTS;
    const raw = localStorage.getItem('varahi_admin_products');
    if (raw) {
      const adminList = JSON.parse(raw) as Array<{
        id: string;
        name: string;
        description?: string;
        category: string;
        subcategory?: string;
        vendorId?: string;
        vendorName?: string;
        price: number;
        discountPrice?: number;
        stock?: number;
        available?: boolean;
        approvalStatus?: string;
        isTrending?: boolean;
        image?: string;
      }>;
      if (Array.isArray(adminList)) {
        const baseMap = new Map(PRODUCTS.map((p) => [p.id, p]));
        baseList = adminList
          .filter((ap) => !ap.id.startsWith('prod-') && !ap.id.startsWith('prd-') && ap.available !== false && ap.approvalStatus !== 'Rejected')
          .map((ap) => {
            const existing = baseMap.get(ap.id);
            if (existing) {
              return {
                ...existing,
                name: ap.name,
                description: ap.description ?? existing.description,
                price: ap.discountPrice || ap.price,
                originalPrice: ap.price,
                stock: ap.stock ?? existing.stock,
                isTrending: Boolean(ap.isTrending),
                images: ap.image ? [ap.image] : existing.images,
              };
            }
            return {
              id: ap.id,
              name: ap.name,
              category: ap.category as Product['category'],
              subcategory: ap.subcategory || 'General',
              brand: ap.vendorName || 'VARAHI',
              vendorId: ap.vendorId || 'VND10234',
              vendorName: ap.vendorName || 'VARAHI Partner',
              price: ap.discountPrice || ap.price,
              originalPrice: ap.price,
              rating: 4.7,
              reviewCount: 12,
              images: [ap.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'],
              description: ap.description || ap.name,
              highlights: ['Verified Seller', 'Fast Delivery'],
              stock: ap.stock ?? 20,
              isPopular: true,
              isTrending: Boolean(ap.isTrending),
              deliveryEta: 'Same Day Delivery',
              tags: [ap.category],
              reviews: [],
            };
          });
      }
    }

    const vendorRaw = localStorage.getItem('varahi_vendor_products');
    if (vendorRaw) {
      const parsedVendor = JSON.parse(vendorRaw) as Product[];
      const vendorList = Array.isArray(parsedVendor)
        ? parsedVendor.filter((vp) => vp?.id && !vp.id.startsWith('prod-') && !vp.id.startsWith('prd-'))
        : [];
      if (vendorList.length > 0) {
        const vendorMap = new Map(vendorList.map((vp) => [vp.id, vp]));
        const newVendorItems = vendorList.filter((vp) => !baseList.some((bp) => bp.id === vp.id));
        const merged = baseList.map((bp) => vendorMap.get(bp.id) || bp);
        return [...newVendorItems, ...merged];
      }
    }

    return baseList;
  } catch {
    return PRODUCTS;
  }
}
