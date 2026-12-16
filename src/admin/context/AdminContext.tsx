import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  AdminCustomer,
  AdminVendor,
  AdminRider,
  AdminCategory,
  AdminProduct,
  AdminOrder,
  AdminTransaction,
  AdminPayout,
  AdminRefund,
  AdminBanner,
  AdminOffer,
  AdminCoupon,
  RechargeOperator,
  AdminRechargeTx,
  AdminNotificationLog,
  SupportTicket,
  CmsPageItem,
  AdminRole,
} from '../types';
import {
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_ADMIN_VENDORS,
  INITIAL_ADMIN_RIDERS,
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_TRANSACTIONS,
  INITIAL_ADMIN_PAYOUTS,
  INITIAL_ADMIN_REFUNDS,
  INITIAL_ADMIN_BANNERS,
  INITIAL_ADMIN_OFFERS,
  INITIAL_ADMIN_COUPONS,
  INITIAL_RECHARGE_OPERATORS,
  INITIAL_ADMIN_RECHARGE_TX,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_CMS_PAGES,
  INITIAL_ADMIN_ROLES,
} from '../data/adminMockData';

interface AdminToast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
}

interface AdminSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  defaultCommissionPercent: number;
  baseDeliveryCharge: number;
  freeDeliveryAbove: number;
  rechargeMarginPercent: number;
  paymentMethods: {
    upi: boolean;
    cards: boolean;
    netBanking: boolean;
    cod: boolean;
    wallet: boolean;
  };
  adminName: string;
  adminEmail: string;
}

interface AdminContextValue {
  customers: AdminCustomer[];
  setCustomers: React.Dispatch<React.SetStateAction<AdminCustomer[]>>;
  vendors: AdminVendor[];
  setVendors: React.Dispatch<React.SetStateAction<AdminVendor[]>>;
  riders: AdminRider[];
  setRiders: React.Dispatch<React.SetStateAction<AdminRider[]>>;
  categories: AdminCategory[];
  setCategories: React.Dispatch<React.SetStateAction<AdminCategory[]>>;
  products: AdminProduct[];
  setProducts: React.Dispatch<React.SetStateAction<AdminProduct[]>>;
  orders: AdminOrder[];
  setOrders: React.Dispatch<React.SetStateAction<AdminOrder[]>>;
  transactions: AdminTransaction[];
  payouts: AdminPayout[];
  setPayouts: React.Dispatch<React.SetStateAction<AdminPayout[]>>;
  refunds: AdminRefund[];
  setRefunds: React.Dispatch<React.SetStateAction<AdminRefund[]>>;
  banners: AdminBanner[];
  setBanners: React.Dispatch<React.SetStateAction<AdminBanner[]>>;
  offers: AdminOffer[];
  setOffers: React.Dispatch<React.SetStateAction<AdminOffer[]>>;
  coupons: AdminCoupon[];
  setCoupons: React.Dispatch<React.SetStateAction<AdminCoupon[]>>;
  operators: RechargeOperator[];
  setOperators: React.Dispatch<React.SetStateAction<RechargeOperator[]>>;
  rechargeTxs: AdminRechargeTx[];
  notificationLogs: AdminNotificationLog[];
  setNotificationLogs: React.Dispatch<React.SetStateAction<AdminNotificationLog[]>>;
  tickets: SupportTicket[];
  setTickets: React.Dispatch<React.SetStateAction<SupportTicket[]>>;
  cmsPages: CmsPageItem[];
  setCmsPages: React.Dispatch<React.SetStateAction<CmsPageItem[]>>;
  roles: AdminRole[];
  setRoles: React.Dispatch<React.SetStateAction<AdminRole[]>>;
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
  toasts: AdminToast[];
  notify: (message: string, type?: AdminToast['type']) => void;
  confirmDialog: ConfirmDialogState | null;
  askConfirm: (opts: Omit<ConfirmDialogState, 'open'>) => void;
  closeConfirm: () => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

function usePersistedAdminState<T>(key: string, initialValue: T) {
  const storageKey = `varahi_admin_${key}`;
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors (e.g., large base64 images)
    }
  }, [storageKey, state]);

  return [state, setState] as const;
}

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = usePersistedAdminState('customers', INITIAL_ADMIN_CUSTOMERS);
  const [vendors, setVendors] = useState<AdminVendor[]>([]);
  const safeVendors = vendors.map((v) => ({
    ...v,
    approvalStatus: v.approvalStatus || ((v.status as string) === 'Pending' ? 'Pending' : 'Approved'),
    status: (v.status as string) === 'Pending' ? ('Inactive' as const) : v.status,
    idProofDoc: v.idProofDoc || 'Uploaded',
    totalProducts: v.totalProducts ?? 0,
    totalOrders: v.totalOrders ?? 0,
    totalSales: v.totalSales ?? 0,
    commissionRate: v.commissionRate ?? 10,
    netEarnings: v.netEarnings ?? 0,
  }));
  const [riders, setRiders] = useState<AdminRider[]>([]);
  const safeRiders = riders.map((r) => ({
    ...r,
    city: r.city || (r as unknown as { zone?: string }).zone || 'Thrissur',
    onlineStatus: r.onlineStatus || 'Offline',
    status: r.status || 'Inactive',
    kycDocs: r.kycDocs || 'Uploaded',
    completedDeliveries: r.completedDeliveries ?? 0,
    pendingDeliveries: r.pendingDeliveries ?? 0,
    earnings: r.earnings ?? 0,
    incentives: r.incentives ?? 0,
  }));
  const [categories, setCategories] = usePersistedAdminState('categories', INITIAL_ADMIN_CATEGORIES);
  const [catsLoaded, setCatsLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_categories')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value) && res.value.length > 0) {
          setCategories(res.value);
        }
      })
      .catch(() => {})
      .finally(() => setCatsLoaded(true));
  }, [setCategories]);

  useEffect(() => {
    if (!catsLoaded) return;
    fetch('/api/v1/store/varahi_admin_categories', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: categories }),
    }).catch(() => {});
  }, [categories, catsLoaded]);
  const [products, setProducts] = usePersistedAdminState('products', INITIAL_ADMIN_PRODUCTS);
  const [orders, setOrders] = usePersistedAdminState('orders', INITIAL_ADMIN_ORDERS);
  const [transactions] = useState(INITIAL_ADMIN_TRANSACTIONS);
  const [payouts, setPayouts] = usePersistedAdminState('payouts', INITIAL_ADMIN_PAYOUTS);
  const [refunds, setRefunds] = usePersistedAdminState('refunds', INITIAL_ADMIN_REFUNDS);
  const [banners, setBanners] = usePersistedAdminState('banners', INITIAL_ADMIN_BANNERS);
  const [bannersLoaded, setBannersLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_banners')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setBanners(res.value);
        }
      })
      .catch(() => {})
      .finally(() => setBannersLoaded(true));
  }, []);

  useEffect(() => {
    if (!bannersLoaded) return;
    fetch('/api/v1/store/varahi_admin_banners', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: banners }),
    }).catch(() => {});
  }, [banners, bannersLoaded]);
  const [offers, setOffers] = usePersistedAdminState('offers', INITIAL_ADMIN_OFFERS);
  const [coupons, setCoupons] = usePersistedAdminState('coupons', INITIAL_ADMIN_COUPONS);
  const [couponsLoaded, setCouponsLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/v1/store/varahi_admin_coupons')
      .then((r) => r.json())
      .then((res) => {
        if (res?.ok && Array.isArray(res.value)) {
          setCoupons(res.value);
        }
      })
      .catch(() => {})
      .finally(() => setCouponsLoaded(true));
  }, []);

  useEffect(() => {
    if (!couponsLoaded) return;
    fetch('/api/v1/store/varahi_admin_coupons', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: coupons }),
    }).catch(() => {});
  }, [coupons, couponsLoaded]);
  const [operators, setOperators] = usePersistedAdminState('operators', INITIAL_RECHARGE_OPERATORS);
  const [rechargeTxs] = useState(INITIAL_ADMIN_RECHARGE_TX);
  const [notificationLogs, setNotificationLogs] = usePersistedAdminState('notificationLogs', INITIAL_NOTIFICATION_LOGS);
  const [tickets, setTickets] = usePersistedAdminState('tickets', INITIAL_SUPPORT_TICKETS);
  const [cmsPages, setCmsPages] = usePersistedAdminState('cmsPages', INITIAL_CMS_PAGES);
  const [roles, setRoles] = usePersistedAdminState('roles', INITIAL_ADMIN_ROLES);
  const [settings, setSettings] = usePersistedAdminState<AdminSettings>('settings', {
    siteName: 'VARAHI Marketplace',
    supportEmail: 'support@varahimart.in',
    supportPhone: '1800-419-8274',
    address: 'VARAHI Commerce Towers, MG Road, Thrissur, Kerala 680001',
    defaultCommissionPercent: 8,
    baseDeliveryCharge: 39,
    freeDeliveryAbove: 499,
    rechargeMarginPercent: 2.5,
    paymentMethods: {
      upi: true,
      cards: true,
      netBanking: true,
      cod: true,
      wallet: true,
    },
    adminName: 'Harish Kumar',
    adminEmail: 'admin@varahimart.in',
  });

  const [toasts, setToasts] = useState<AdminToast[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  const notify = useCallback((message: string, type: AdminToast['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const askConfirm = useCallback((opts: Omit<ConfirmDialogState, 'open'>) => {
    setConfirmDialog({ ...opts, open: true });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  // Sync cross-device Vendor & Rider onboarding applications from PostgreSQL
  useEffect(() => {
    const syncApplications = () => {
      fetch('/api/v1/onboarding/applications')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: { applications?: Array<{ id: string; role: string; status: string; payload: Record<string, unknown> }> } | Array<{ id: string; role: string; status: string; payload: Record<string, unknown> }>) => {
        const rows = Array.isArray(data) ? data : (data?.applications || []);
        if (!Array.isArray(rows) || rows.length === 0) return;
        const dbVendors = rows
          .filter((r) => r.role === 'vendor')
          .map((r) => ({
            ...(r.payload as unknown as AdminVendor),
            id: r.id,
            status: (r.status === 'Blocked' ? 'Blocked' : r.status === 'Approved' ? 'Active' : 'Inactive') as AdminVendor['status'],
            approvalStatus: (r.status === 'Approved' || r.status === 'Blocked' ? 'Approved' : r.status === 'Rejected' ? 'Rejected' : 'Pending') as AdminVendor['approvalStatus'],
          }));
        setVendors(dbVendors);
        const dbRiders = rows
          .filter((r) => r.role === 'rider')
          .map((r) => ({ ...(r.payload as unknown as AdminRider), id: r.id, kycStatus: (r.status === 'Verified' ? 'Verified' : r.status === 'Rejected' ? 'Rejected' : 'Pending') as AdminRider['kycStatus'] }));
        setRiders(dbRiders);
      })
      .catch(() => {});
    };
    syncApplications();
    window.addEventListener('focus', syncApplications);
    return () => window.removeEventListener('focus', syncApplications);
  }, [setVendors, setRiders]);

  return (
    <AdminContext.Provider
      value={{
        customers,
        setCustomers,
        vendors: safeVendors,
        setVendors,
        riders: safeRiders,
        setRiders,
        categories,
        setCategories,
        products,
        setProducts,
        orders,
        setOrders,
        transactions,
        payouts,
        setPayouts,
        refunds,
        setRefunds,
        banners,
        setBanners,
        offers,
        setOffers,
        coupons,
        setCoupons,
        operators,
        setOperators,
        rechargeTxs,
        notificationLogs,
        setNotificationLogs,
        tickets,
        setTickets,
        cmsPages,
        setCmsPages,
        roles,
        setRoles,
        settings,
        setSettings,
        toasts,
        notify,
        confirmDialog,
        askConfirm,
        closeConfirm,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
