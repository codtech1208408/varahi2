import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CartItem,
  Address,
  Order,
  RechargeTransaction,
  WalletTransaction,
  NotificationItem,
  UserProfile,
  Coupon,
} from '../types';
import { INITIAL_ADDRESSES, DELIVERY_LOCATIONS, COUPONS, getLiveCoupons } from '../data/vendors';
import {
  INITIAL_ORDERS,
  INITIAL_RECHARGE_HISTORY,
  INITIAL_WALLET_TRANSACTIONS,
  INITIAL_NOTIFICATIONS,
} from '../data/recharge';
import { PRODUCTS } from '../data/products';

interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  // User & Auth
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginUser: (profile?: Partial<UserProfile>) => void;
  logoutUser: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Location
  selectedLocation: (typeof DELIVERY_LOCATIONS)[0];
  setSelectedLocation: (loc: (typeof DELIVERY_LOCATIONS)[0]) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  deliveryCharge: number;
  platformFee: number;
  cartTotal: number;
  addToCart: (item: Omit<CartItem, 'id' | 'quantity'>, qty?: number) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Addresses
  addresses: Address[];
  addAddress: (addr: Omit<Address, 'id'>) => Address;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Orders
  orders: Order[];
  placeOrder: (params: {
    address: Address;
    paymentMethod: Order['paymentMethod'];
  }) => Order;
  advanceOrderStage: (orderId: string, stageIndex?: number) => void;

  // Wallet & Recharge
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  addWalletMoney: (amount: number) => void;
  rechargeHistory: RechargeTransaction[];
  addRechargeTransaction: (tx: Omit<RechargeTransaction, 'id' | 'date'>) => RechargeTransaction;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (title: string, type?: ToastMessage['type']) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const DEFAULT_USER: UserProfile = {
  id: 'USR-88412',
  name: 'Arjun Menon',
  email: 'arjun.menon@varahi.in',
  phone: '',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  joinedDate: 'Jan 2024',
  membershipTier: 'VARAHI Plus',
};

const INITIAL_CART: CartItem[] = [
  {
    id: 'prod-elec-2__Matte Obsidian',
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
  {
    id: 'prod-groc-1__5 kg Pack',
    itemType: 'product',
    productId: 'prod-groc-1',
    name: 'Aashirvaad Superior MP Sharbati Atta (5 kg)',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
    price: 249,
    originalPrice: 310,
    quantity: 2,
    vendorId: 'VND20188',
    vendorName: 'GreenBasket Fresh Mart',
    variantLabel: '5 kg Pack',
    category: 'grocery',
  },
];

function loadStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window !== 'undefined' && !localStorage.getItem('varahi_clean_v1')) {
      ['varahi_orders', 'varahi_wallet_bal', 'varahi_wallet_tx', 'varahi_recharge_tx', 'varahi_notifs', 'varahi_wishlist'].forEach((k) =>
        localStorage.removeItem(k)
      );
      localStorage.setItem('varahi_clean_v1', '1');
    }
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => loadStorage('varahi_user', null));
  const [selectedLocation, setSelectedLocation] = useState(() =>
    loadStorage('varahi_location', DELIVERY_LOCATIONS[0])
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('varahi_cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadStorage('varahi_wishlist', ['prod-elec-1', 'prod-auto-1'])
  );
  const [addresses, setAddresses] = useState<Address[]>(() =>
    loadStorage<Address[]>('varahi_addresses', []).filter((a) => a.fullName !== 'Arjun Menon')
  );
  const [orders, setOrders] = useState<Order[]>(() => loadStorage('varahi_orders', []));
  const [walletBalance, setWalletBalance] = useState<number>(() => loadStorage('varahi_wallet_bal', 0));
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(() =>
    loadStorage('varahi_wallet_tx', [])
  );
  const [rechargeHistory, setRechargeHistory] = useState<RechargeTransaction[]>(() =>
    loadStorage('varahi_recharge_tx', [])
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStorage('varahi_notifs', [])
  );
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() =>
    loadStorage('varahi_coupon', COUPONS[0])
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem('varahi_user', JSON.stringify(user));
      localStorage.setItem('varahi_location', JSON.stringify(selectedLocation));
      localStorage.setItem('varahi_cart', JSON.stringify(cart));
      localStorage.setItem('varahi_wishlist', JSON.stringify(wishlist));
      localStorage.setItem('varahi_addresses', JSON.stringify(addresses));
      localStorage.setItem('varahi_orders', JSON.stringify(orders));
      localStorage.setItem('varahi_wallet_bal', JSON.stringify(walletBalance));
      localStorage.setItem('varahi_wallet_tx', JSON.stringify(walletTransactions));
      localStorage.setItem('varahi_recharge_tx', JSON.stringify(rechargeHistory));
      localStorage.setItem('varahi_notifs', JSON.stringify(notifications));
      localStorage.setItem('varahi_coupon', JSON.stringify(appliedCoupon));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    user,
    selectedLocation,
    cart,
    wishlist,
    addresses,
    orders,
    walletBalance,
    walletTransactions,
    rechargeHistory,
    notifications,
    appliedCoupon,
  ]);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_products')
      .then((r) => r.json())
      .then((res) => {
        const serverProds = res?.ok && Array.isArray(res.value) ? res.value : [];
        const validIds = new Set([
          ...PRODUCTS.map((p) => p.id),
          ...serverProds.map((p: { id: string }) => p.id),
        ]);
        setCart((prev) => {
          const filtered = prev.filter((item) => validIds.has(item.productId));
          return filtered.length === prev.length ? prev : filtered;
        });
      })
      .catch(() => {});
  }, []);

  const showToast = useCallback((title: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const loginUser = useCallback(
    (profile?: Partial<UserProfile>) => {
      setUser({ ...DEFAULT_USER, ...profile });
      showToast('Welcome back to VARAHI!');
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setUser((prev) => (prev ? { ...prev, ...updates } : { ...DEFAULT_USER, ...updates }));
      showToast('Profile updated successfully');
    },
    [showToast]
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, 'id' | 'quantity'>, qty = 1) => {
      const id = `${item.productId}__${item.variantLabel || 'default'}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.id === id);
        if (existing) {
          return prev.map((c) => (c.id === id ? { ...c, quantity: c.quantity + qty } : c));
        }
        return [...prev, { ...item, id, quantity: qty }];
      });
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => prev.filter((c) => c.id !== cartItemId));
      showToast('Item removed from cart', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const couponDiscount = (() => {
    if (!appliedCoupon || cartSubtotal < appliedCoupon.minOrderValue) return 0;
    if (appliedCoupon.discountType === 'flat') return appliedCoupon.discountValue;
    const raw = Math.round((cartSubtotal * appliedCoupon.discountValue) / 100);
    return appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw;
  })();

  const deliveryCharge = cart.reduce((sum, item) => sum + ((item as { deliveryFee?: number }).deliveryFee || 0), 0);
  const platformFee = cart.reduce((sum, item) => sum + ((item as { gstFee?: number }).gstFee || 0), 0);
  const cartTotal = Math.max(0, cartSubtotal - couponDiscount + deliveryCharge + platformFee);

  const applyCoupon = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const found = getLiveCoupons().find((c) => c.code === normalized);
      if (!found) {
        return { ok: false, message: 'Invalid coupon code. Try VARAHI50, FOODIE25, or MEGA15.' };
      }
      if (cartSubtotal < found.minOrderValue) {
        return {
          ok: false,
          message: `Add ₹${(found.minOrderValue - cartSubtotal).toLocaleString('en-IN')} more to unlock ${found.code}.`,
        };
      }
      setAppliedCoupon(found);
      showToast(`Coupon ${found.code} applied!`);
      return { ok: true, message: `${found.code} applied successfully!` };
    },
    [cartSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const prod = PRODUCTS.find((p) => p.id === productId);
        showToast(
          exists
            ? `Removed ${prod?.name || 'item'} from wishlist`
            : `Saved ${prod?.name || 'item'} to wishlist`,
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const addAddress = useCallback(
    (addr: Omit<Address, 'id'>) => {
      const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
      setAddresses((prev) => {
        const base = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [newAddr, ...base];
      });
      showToast('New delivery address saved');
      return newAddr;
    },
    [showToast]
  );

  const removeAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed', 'info');
    },
    [showToast]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
      showToast('Default delivery address updated');
    },
    [showToast]
  );

  const placeOrder = useCallback(
    ({ address, paymentMethod }: { address: Address; paymentMethod: Order['paymentMethod'] }) => {
      const orderId = `VH${Math.floor(50000 + Math.random() * 49999)}`;
      const newOrder: Order = {
        id: orderId,
        createdAt: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        items: [...cart],
        subtotal: cartSubtotal,
        deliveryFee: deliveryCharge,
        discount: couponDiscount,
        platformFee,
        total: cartTotal,
        couponCode: appliedCoupon?.code,
        paymentMethod,
        paymentStatus: paymentMethod === 'COD' ? 'Pending on Delivery' : 'Paid',
        address,
        currentStageIndex: 1,
        pickupOtp: String(Math.floor(1000 + Math.random() * 9000)),
        deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
        vendorStatus: 'Placed',
        estimatedDelivery: cart.some((i) => i.itemType === 'food')
          ? 'Arriving in 25–30 mins'
          : 'Arriving Tomorrow by 2 PM',
        rider: {
          id: 'RID10456',
          name: 'Rahul Krishnan',
          phone: '+91 98950 44210',
          rating: 4.9,
          vehicle: 'KL-08-BX-4920 • Electric Scooter',
          avatar:
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        },
      };

      if (paymentMethod === 'Wallet' && walletBalance >= cartTotal) {
        setWalletBalance((b) => b - cartTotal);
        setWalletTransactions((prev) => [
          {
            id: `WLT-${Date.now().toString().slice(-4)}`,
            title: `Order Payment #${orderId}`,
            date: 'Just now',
            amount: cartTotal,
            type: 'debit',
            reference: orderId,
          },
          ...prev,
        ]);
      }

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        fetch('/api/v1/store/varahi_orders', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: next }),
        }).catch(() => {});
        return next;
      });
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Order #${orderId} Confirmed!`,
          message: `Your order of ₹${cartTotal.toLocaleString('en-IN')} has been placed and sent to the vendor.`,
          time: 'Just now',
          read: false,
          category: 'order',
        },
        ...prev,
      ]);
      clearCart();
      return newOrder;
    },
    [
      cart,
      cartSubtotal,
      deliveryCharge,
      couponDiscount,
      platformFee,
      cartTotal,
      appliedCoupon,
      walletBalance,
      clearCart,
    ]
  );

  const advanceOrderStage = useCallback((orderId: string, stageIndex?: number) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextStage =
          typeof stageIndex === 'number' ? stageIndex : Math.min(5, o.currentStageIndex + 1);
        return {
          ...o,
          currentStageIndex: nextStage,
          estimatedDelivery: nextStage === 5 ? 'Delivered' : o.estimatedDelivery,
        };
      })
    );
  }, []);

  const addWalletMoney = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      setWalletBalance((prev) => prev + amount);
      setWalletTransactions((prev) => [
        {
          id: `WLT-${Date.now().toString().slice(-4)}`,
          title: 'Added Money to VARAHI Wallet',
          date: 'Just now',
          amount,
          type: 'credit',
          reference: `UPI${Math.floor(100000 + Math.random() * 899999)}`,
        },
        ...prev,
      ]);
      showToast(`₹${amount.toLocaleString('en-IN')} added to VARAHI Wallet`);
    },
    [showToast]
  );

  const addRechargeTransaction = useCallback(
    (tx: Omit<RechargeTransaction, 'id' | 'date'>) => {
      const created: RechargeTransaction = {
        ...tx,
        id: `TXN${Math.floor(983000 + Math.random() * 16000)}`,
        date: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setRechargeHistory((prev) => [created, ...prev]);
      if (created.cashback && created.cashback > 0) {
        setWalletBalance((b) => b + created.cashback!);
        setWalletTransactions((prev) => [
          {
            id: `WLT-${Date.now().toString().slice(-4)}`,
            title: `Cashback • ${created.type}`,
            date: 'Just now',
            amount: created.cashback!,
            type: 'credit',
            reference: created.id,
          },
          ...prev,
        ]);
      }
      showToast(`${created.type} of ₹${created.amount} successful!`);
      return created;
    },
    [showToast]
  );

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loginUser,
        logoutUser,
        updateProfile,
        selectedLocation,
        setSelectedLocation,
        cart,
        cartCount,
        cartSubtotal,
        appliedCoupon,
        couponDiscount,
        deliveryCharge,
        platformFee,
        cartTotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        wishlist,
        toggleWishlist,
        isInWishlist,
        addresses,
        addAddress,
        removeAddress,
        setDefaultAddress,
        orders,
        placeOrder,
        advanceOrderStage,
        walletBalance,
        walletTransactions,
        addWalletMoney,
        rechargeHistory,
        addRechargeTransaction,
        notifications,
        unreadNotificationCount,
        markAllNotificationsRead,
        toasts,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
