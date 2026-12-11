import { Product } from '../types';

export const PRODUCTS: Product[] = [
  // ELECTRONICS
  {
    id: 'prod-elec-1',
    name: 'NovaPhone X5 5G (128 GB, Midnight Violet)',
    category: 'electronics',
    subcategory: 'Smartphones',
    brand: 'NovaTech',
    vendorId: 'VND10234',
    vendorName: 'Varahi Electronics Hub',
    price: 18999,
    originalPrice: 24999,
    rating: 4.8,
    reviewCount: 1284,
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Experience flagship 5G performance with a 120Hz AMOLED display, 64MP OIS triple camera array, and 5000mAh all-day battery with 67W turbo charging.',
    highlights: [
      '6.67" FHD+ 120Hz AMOLED Display with Gorilla Glass 5',
      'Snapdragon 7s Gen 2 5G Octa-Core Processor',
      '64MP OIS Main + 8MP Ultra-Wide + 16MP Selfie Camera',
      '1 Year Official Manufacturer Warranty & 7-Day Replacement',
    ],
    stock: 18,
    variants: [
      { id: 'v1', label: '128 GB • Midnight Violet', price: 18999, originalPrice: 24999, stock: 18 },
      { id: 'v2', label: '256 GB • Midnight Violet', price: 21999, originalPrice: 27999, stock: 9 },
      { id: 'v3', label: '256 GB • Arctic Silver', price: 21999, originalPrice: 27999, stock: 5 },
    ],
    isPopular: true,
    isTrending: true,
    deliveryEta: 'Tomorrow by 11 AM',
    tags: ['5G', 'Smartphone', 'AMOLED', 'Bestseller'],
    reviews: [
      {
        id: 'rev-1',
        author: 'Karthik Nair',
        rating: 5,
        date: '24 Nov 2026',
        title: 'Best 5G phone under 20k!',
        comment: 'Display is super crisp, battery easily lasts 1.5 days, and Varahi delivered it next morning.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-2',
        author: 'Sneha Krishnan',
        rating: 5,
        date: '18 Nov 2026',
        title: 'Camera quality surprised me',
        comment: 'Night mode photos are sharp and zero heating issues while gaming.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'prod-elec-2',
    name: 'SoundPulse Pro ANC Wireless Headphones',
    category: 'electronics',
    subcategory: 'Audio & Headphones',
    brand: 'SoundPulse',
    vendorId: 'VND10234',
    vendorName: 'Varahi Electronics Hub',
    price: 3499,
    originalPrice: 6999,
    rating: 4.7,
    reviewCount: 842,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Studio-grade 40mm dynamic drivers with Hybrid Active Noise Cancellation up to 42dB, 55-hour playback, and dual-device Bluetooth 5.3 connectivity.',
    highlights: [
      '42dB Hybrid Active Noise Cancellation + Transparency Mode',
      'Up to 55 Hours Playback with Fast Type-C Charge',
      'Memory Foam Ear Cushions for All-Day Comfort',
    ],
    stock: 34,
    variants: [
      { id: 'v1', label: 'Matte Obsidian', price: 3499, originalPrice: 6999, stock: 34 },
      { id: 'v2', label: 'Royal Purple', price: 3699, originalPrice: 6999, stock: 12 },
    ],
    isPopular: true,
    isTrending: true,
    deliveryEta: 'Same Day Delivery',
    tags: ['ANC', 'Headphones', 'Bluetooth', 'Audio'],
    reviews: [
      {
        id: 'rev-3',
        author: 'Rohan Varma',
        rating: 5,
        date: '20 Nov 2026',
        title: 'Unbeatable ANC at this price',
        comment: 'Blocks out office and metro noise completely. Bass is punchy without muddying vocals.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'prod-elec-3',
    name: 'AeroBook Pro 14 Ultra-Slim Laptop (16GB / 512GB SSD)',
    category: 'electronics',
    subcategory: 'Laptops',
    brand: 'AeroCompute',
    vendorId: 'VND10412',
    vendorName: 'Digital Pulse Superstore',
    price: 54990,
    originalPrice: 72990,
    rating: 4.9,
    reviewCount: 416,
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Featherweight 1.28 kg anodized aluminum ultrabook powered by 13th Gen Core i5, 2.8K IPS anti-glare display, backlit keyboard, and Thunderbolt 4.',
    highlights: [
      '14" 2.8K 100% sRGB Anti-Glare IPS Display',
      '16GB LPDDR5 RAM + 512GB NVMe Gen4 SSD',
      '12-Hour Battery + Fingerprint Power Key',
    ],
    stock: 7,
    variants: [
      { id: 'v1', label: '16GB / 512GB • Space Grey', price: 54990, originalPrice: 72990, stock: 7 },
      { id: 'v2', label: '16GB / 1TB • Space Grey', price: 61990, originalPrice: 79990, stock: 4 },
    ],
    isPopular: true,
    deliveryEta: 'Tomorrow by 2 PM',
    tags: ['Laptop', 'Ultrabook', 'Work', 'SSD'],
    reviews: [],
  },
  {
    id: 'prod-elec-4',
    name: 'ChronoFit Ultra AMOLED Smartwatch (BT Calling)',
    category: 'electronics',
    subcategory: 'Smartwatches',
    brand: 'ChronoFit',
    vendorId: 'VND10412',
    vendorName: 'Digital Pulse Superstore',
    price: 2799,
    originalPrice: 5499,
    rating: 4.6,
    reviewCount: 965,
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      '1.43" Always-On AMOLED circular dial with zinc alloy bezel, SpO2, 24/7 heart rate tracking, 110+ sports modes, and IP68 water resistance.',
    highlights: [
      '1.43" 600-Nits Always-On AMOLED Display',
      'Crystal-clear Single-Chip Bluetooth Calling',
      'Up to 10 Days Battery Life',
    ],
    stock: 29,
    isTrending: true,
    deliveryEta: 'Today in 3 hrs',
    tags: ['Smartwatch', 'Fitness', 'AMOLED'],
    reviews: [],
  },

  // GROCERY
  {
    id: 'prod-groc-1',
    name: 'Aashirvaad Superior MP Sharbati Atta (5 kg)',
    category: 'grocery',
    subcategory: 'Atta, Rice & Dal',
    brand: 'Aashirvaad',
    vendorId: 'VND20188',
    vendorName: 'GreenBasket Fresh Mart',
    price: 249,
    originalPrice: 310,
    rating: 4.9,
    reviewCount: 4280,
    images: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      '100% pure whole wheat chakki atta crafted from Madhya Pradesh Sharbati grains for soft, fluffy rotis that stay fresh for hours.',
    highlights: [
      '0% Maida — 100% Whole Wheat Chakki Ground',
      'Rich in Natural Dietary Fibre & Protein',
      'Hygienically Packed & Sealed',
    ],
    stock: 92,
    variants: [
      { id: 'v1', label: '5 kg Pack', price: 249, originalPrice: 310, stock: 92 },
      { id: 'v2', label: '10 kg Family Pack', price: 479, originalPrice: 595, stock: 45 },
    ],
    isPopular: true,
    isTrending: true,
    deliveryEta: '15 Mins Express',
    tags: ['Grocery', 'Atta', 'Staples', 'Daily'],
    reviews: [
      {
        id: 'rev-4',
        author: 'Lakshmi Menon',
        rating: 5,
        date: '28 Nov 2026',
        title: 'Fresh stock & delivered in 14 mins',
        comment: 'Very soft rotis and fresh manufacturing date.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'prod-groc-2',
    name: 'Organic Malabar Arabica Roast Coffee (250g)',
    category: 'grocery',
    subcategory: 'Snacks & Beverages',
    brand: 'Malabar Brew',
    vendorId: 'VND20509',
    vendorName: 'Kerala Harvest Organic',
    price: 349,
    originalPrice: 450,
    rating: 4.8,
    reviewCount: 615,
    images: [
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Single-origin shade-grown Wayanad Arabica beans medium-roasted in small batches for rich chocolatey crema and aromatic notes.',
    highlights: [
      '100% Single-Origin Wayanad Arabica',
      'Zero Chicory • Freshly Ground to Order',
      'Resealable Aroma-Lock Pouch',
    ],
    stock: 41,
    variants: [
      { id: 'v1', label: '250g Ground', price: 349, originalPrice: 450, stock: 41 },
      { id: 'v2', label: '250g Whole Beans', price: 349, originalPrice: 450, stock: 22 },
    ],
    isPopular: true,
    deliveryEta: '25 Mins Express',
    tags: ['Coffee', 'Organic', 'Kerala'],
    reviews: [],
  },
  {
    id: 'prod-groc-3',
    name: 'Farm-Fresh Hass Avocados & Exotic Greens Combo',
    category: 'grocery',
    subcategory: 'Fruits & Vegetables',
    brand: 'GreenBasket Farm',
    vendorId: 'VND20188',
    vendorName: 'GreenBasket Fresh Mart',
    price: 299,
    originalPrice: 399,
    rating: 4.7,
    reviewCount: 530,
    images: [
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Handpicked ripe avocados (2 pcs) paired with baby spinach, cherry tomatoes & hydroponic lettuce harvested this morning.',
    highlights: [
      'Pesticide-Free Hydroponic Harvest',
      'Cold-Chain Delivered Within 20 Minutes',
    ],
    stock: 26,
    isTrending: true,
    deliveryEta: '15 Mins Express',
    tags: ['Vegetables', 'Salad', 'Fresh'],
    reviews: [],
  },
  {
    id: 'prod-groc-4',
    name: 'Cold-Pressed Virgin Coconut Oil (1 Litre)',
    category: 'grocery',
    subcategory: 'Organic Staples',
    brand: 'Kerala Harvest',
    vendorId: 'VND20509',
    vendorName: 'Kerala Harvest Organic',
    price: 420,
    originalPrice: 540,
    rating: 4.9,
    reviewCount: 1120,
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Pure unrefined virgin coconut oil extracted from fresh Thrissur coconuts using traditional wooden cold-press methods.',
    highlights: ['100% Pure & Unrefined', 'Zero Preservatives or Hexane', 'Rich in Lauric Acid'],
    stock: 60,
    isPopular: true,
    deliveryEta: '20 Mins Express',
    tags: ['Oil', 'Organic', 'Cooking'],
    reviews: [],
  },

  // AUTOMOBILES
  {
    id: 'prod-auto-1',
    name: 'Vortex Carbon-Shell Full-Face Riding Helmet (ISI & DOT)',
    category: 'automobiles',
    subcategory: 'Helmets & Riding Gear',
    brand: 'Vortex Moto',
    vendorId: 'VND30911',
    vendorName: 'Apex Auto & Pitstop',
    price: 3299,
    originalPrice: 4499,
    rating: 4.8,
    reviewCount: 482,
    images: [
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Aerodynamic ABS polycarbonate shell with anti-scratch dual visor, Pinlock-ready shield, removable washable cheek pads, and quick-release D-ring strap.',
    highlights: [
      'Dual Certified: ISI 4151 & DOT FMVSS 218',
      'Integrated Tinted Sun Visor + Anti-Fog Clear Shield',
      'Multi-Channel Air Intake Ventilation',
    ],
    stock: 15,
    variants: [
      { id: 'v1', label: 'Medium (58cm) • Matte Black', price: 3299, originalPrice: 4499, stock: 15 },
      { id: 'v2', label: 'Large (60cm) • Matte Black', price: 3299, originalPrice: 4499, stock: 8 },
    ],
    isPopular: true,
    isTrending: true,
    deliveryEta: 'Tomorrow by 4 PM',
    tags: ['Helmet', 'Motorcycle', 'Safety'],
    reviews: [],
  },
  {
    id: 'prod-auto-2',
    name: 'RoadEye 4K Dual-Channel Car Dashcam with GPS & Wi-Fi',
    category: 'automobiles',
    subcategory: 'Car Electronics',
    brand: 'RoadEye',
    vendorId: 'VND30911',
    vendorName: 'Apex Auto & Pitstop',
    price: 6499,
    originalPrice: 9999,
    rating: 4.7,
    reviewCount: 318,
    images: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Sony STARVIS night-vision sensor captures razor-sharp 4K front & 1080p rear footage with G-sensor impact lock and smartphone app sync.',
    highlights: [
      'True 4K Ultra-HD + 170° Wide-Angle Lens',
      'Supercapacitor Power (Heat-Resistant for Indian Summers)',
      '24-Hour Parking Surveillance Support',
    ],
    stock: 11,
    isPopular: true,
    deliveryEta: 'Tomorrow by 1 PM',
    tags: ['Dashcam', 'Car', 'Accessories'],
    reviews: [],
  },
  {
    id: 'prod-auto-3',
    name: 'TorqueMax 10W-40 Fully Synthetic Engine Oil (4L) + Car Care Kit',
    category: 'automobiles',
    subcategory: 'Oils & Fluids',
    brand: 'TorqueMax',
    vendorId: 'VND30911',
    vendorName: 'Apex Auto & Pitstop',
    price: 1899,
    originalPrice: 2599,
    rating: 4.6,
    reviewCount: 245,
    images: [
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'High-performance API SP synthetic motor oil engineered for smoother acceleration, thermal stability, and sludge prevention, bundled with microfiber towels.',
    highlights: ['API SP / ACEA A3/B4 Certified', 'Suitable for Petrol & Turbo Engines', 'Includes 2 Plush Microfiber Cloths'],
    stock: 27,
    deliveryEta: 'Same Day Delivery',
    tags: ['Engine Oil', 'Car Care', 'Maintenance'],
    reviews: [],
  },
  {
    id: 'prod-auto-4',
    name: 'TurboAir Digital Portable Tyre Inflator with LED Emergency Light',
    category: 'automobiles',
    subcategory: 'Car Care & Detailing',
    brand: 'TurboAir',
    vendorId: 'VND30911',
    vendorName: 'Apex Auto & Pitstop',
    price: 1599,
    originalPrice: 2499,
    rating: 4.8,
    reviewCount: 740,
    images: [
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Auto shut-off 150 PSI digital air compressor for cars, bikes, and SUVs with braided heat-resistant hose and 12V DC / USB-C dual power.',
    highlights: ['Inflates Car Tyre in Under 4 Mins', 'Auto-Stop at Preset PSI', 'Compact Trunk Storage Pouch'],
    stock: 22,
    isTrending: true,
    deliveryEta: 'Same Day Delivery',
    tags: ['Inflator', 'Car', 'Bike'],
    reviews: [],
  },

  // FASHION & LIFESTYLE
  {
    id: 'prod-fash-1',
    name: 'Aura Urban Streetwear Oversized Polo & Sneaker Bundle',
    category: 'fashion',
    subcategory: 'Men Apparel',
    brand: 'Aura Studio',
    vendorId: 'VND40120',
    vendorName: 'Aura Lifestyle Studio',
    price: 1499,
    originalPrice: 2499,
    rating: 4.7,
    reviewCount: 612,
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Breathable 240 GSM combed cotton pique polo crafted for effortless comfort and modern silhouette.',
    highlights: ['100% Bio-Washed Combed Cotton', 'Pre-Shrunk Colorfast Fabric', '14-Day Easy Size Exchange'],
    stock: 40,
    variants: [
      { id: 'v1', label: 'Size M • Coral Rose', price: 1499, originalPrice: 2499, stock: 16 },
      { id: 'v2', label: 'Size L • Coral Rose', price: 1499, originalPrice: 2499, stock: 14 },
      { id: 'v3', label: 'Size XL • Midnight Navy', price: 1499, originalPrice: 2499, stock: 10 },
    ],
    isPopular: true,
    isTrending: true,
    deliveryEta: '2 Days Delivery',
    tags: ['Fashion', 'Polo', 'Streetwear'],
    reviews: [],
  },
  {
    id: 'prod-fash-2',
    name: 'Strider Air-Cushion Running Sneakers (UltraLight)',
    category: 'fashion',
    subcategory: 'Sneakers & Footwear',
    brand: 'Strider',
    vendorId: 'VND40120',
    vendorName: 'Aura Lifestyle Studio',
    price: 2299,
    originalPrice: 3999,
    rating: 4.8,
    reviewCount: 890,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Engineered breathable flyknit upper with responsive EVA foam midsole for daily runs, gym workouts, and all-day city walking.',
    highlights: ['230g Featherlight Construction', 'High-Traction Rubber Outsole', 'Ortholite Cushion Insole'],
    stock: 25,
    variants: [
      { id: 'v1', label: 'UK 8', price: 2299, originalPrice: 3999, stock: 9 },
      { id: 'v2', label: 'UK 9', price: 2299, originalPrice: 3999, stock: 11 },
      { id: 'v3', label: 'UK 10', price: 2299, originalPrice: 3999, stock: 5 },
    ],
    isPopular: true,
    deliveryEta: 'Tomorrow by 6 PM',
    tags: ['Sneakers', 'Shoes', 'Running'],
    reviews: [],
  },

  // HOME & BEAUTY
  {
    id: 'prod-home-1',
    name: 'BrewMaster Espresso & Cappuccino Maker (15-Bar)',
    category: 'home-living',
    subcategory: 'Kitchen Appliances',
    brand: 'BrewMaster',
    vendorId: 'VND10412',
    vendorName: 'Digital Pulse Superstore',
    price: 8999,
    originalPrice: 13499,
    rating: 4.8,
    reviewCount: 312,
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Italian 15-bar pressure pump with stainless steel steam wand for café-quality espresso, lattes, and frothy cappuccinos at home.',
    highlights: ['15-Bar High-Pressure Extraction', 'Removable 1.5L Water Tank', '2-Year Brand Warranty'],
    stock: 9,
    isTrending: true,
    deliveryEta: 'Tomorrow by 5 PM',
    tags: ['Kitchen', 'Coffee', 'Appliance'],
    reviews: [],
  },
  {
    id: 'prod-beauty-1',
    name: 'Botanica Vitamin C + Hyaluronic Glow Serum Trio',
    category: 'beauty',
    subcategory: 'Skincare',
    brand: 'Botanica Pure',
    vendorId: 'VND40120',
    vendorName: 'Aura Lifestyle Studio',
    price: 899,
    originalPrice: 1499,
    rating: 4.7,
    reviewCount: 745,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Dermatologist-tested brightening serum infused with 15% Vitamin C, Niacinamide, and plant-derived Hyaluronic Acid for radiant skin.',
    highlights: ['Paraben & Sulfate Free', 'Suitable for All Skin Types', 'Cruelty-Free Vegan Formula'],
    stock: 52,
    deliveryEta: 'Same Day Delivery',
    tags: ['Skincare', 'Serum', 'Beauty'],
    reviews: [],
  },
];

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
        image?: string;
      }>;
      if (Array.isArray(adminList)) {
        const baseMap = new Map(PRODUCTS.map((p) => [p.id, p]));
        baseList = adminList
          .filter((ap) => ap.available !== false && ap.approvalStatus !== 'Rejected')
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
              deliveryEta: 'Same Day Delivery',
              tags: [ap.category],
              reviews: [],
            };
          });
      }
    }

    const vendorRaw = localStorage.getItem('varahi_vendor_products');
    if (vendorRaw) {
      const vendorList = JSON.parse(vendorRaw) as Product[];
      if (Array.isArray(vendorList) && vendorList.length > 0) {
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
