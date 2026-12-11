import { PRODUCTS } from '../data/products';
import { RESTAURANTS } from '../data/restaurants';
import { VENDORS, COUPONS } from '../data/vendors';
import { Product, Restaurant, Vendor, Coupon, Order, RechargeTransaction } from '../types';

/**
 * VARAHI API Integration Layer
 * --------------------------------------------------------------------------
 * Clearly structured service endpoints for backend integration.
 * Currently backed by curated realistic sample data when API_BASE_URL is not configured.
 * Replace the body of each method with `fetch(`${API_BASE_URL}/...`)` calls when
 * connecting to the production backend without modifying any UI component contracts.
 */
export const API_CONFIG = {
  baseUrl:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1'),
  useMockFallback: true,
};

export const ApiService = {
  // Catalog & Search
  async getProducts(category?: string): Promise<Product[]> {
    if (!category || category === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === category);
  },

  async getProductById(id: string): Promise<Product | undefined> {
    return PRODUCTS.find((p) => p.id === id);
  },

  async getRestaurants(): Promise<Restaurant[]> {
    return RESTAURANTS;
  },

  async getRestaurantById(id: string): Promise<Restaurant | undefined> {
    return RESTAURANTS.find((r) => r.id === id);
  },

  async getVendors(): Promise<Vendor[]> {
    return VENDORS;
  },

  async getCoupons(): Promise<Coupon[]> {
    return COUPONS;
  },

  // Orders & Checkout Integration Point
  async submitOrder(order: Order): Promise<{ success: boolean; order: Order }> {
    // Integration point: POST `${API_CONFIG.baseUrl}/orders`
    return { success: true, order };
  },

  // Recharge & Utility Bill Integration Point
  async processBillPayment(tx: RechargeTransaction): Promise<{ success: boolean; transaction: RechargeTransaction }> {
    // Integration point: POST `${API_CONFIG.baseUrl}/bills/pay`
    return { success: true, transaction: tx };
  },

  // Authentication Integration Point
  async requestOtp(phone: string): Promise<{ sent: boolean; demoOtp: string }> {
    // Integration point: POST `${API_CONFIG.baseUrl}/auth/otp/request`
    return { sent: true, demoOtp: '123456' };
  },
};
