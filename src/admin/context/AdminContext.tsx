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
  const [customers, setCustomers] = usePersistedAdminState<typeof INITIAL_ADMIN_CUSTOMERS>('customers', []);
  useEffect(() => {
    if (!localStorage.getItem('varahi_mock_cleared_v1')) {
      ['customers', 'vendors', 'riders', 'orders', 'payouts', 'refunds', 'notificationLogs', 'tickets'].forEach((k) => {
        localStorage.removeItem(`varahi_admin_${k}`);
      });
      localStorage.setItem('varahi_mock_cleared_v1', '1');
      window.location.reload();
    }
  }, []);
  const [vendors, setVendors] = usePersistedAdminState<typeof INITIAL_ADMIN_VENDORS>('vendors', []);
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
  const [riders, setRiders] = usePersistedAdminState<typeof INITIAL_ADMIN_RIDERS>('riders', []);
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
  const [products, setProducts] = usePersistedAdminState('products', INITIAL_ADMIN_PRODUCTS);
  const [orders, setOrders] = usePersistedAdminState<typeof INITIAL_ADMIN_ORDERS>('orders', []);
  const [transactions] = useState<typeof INITIAL_ADMIN_TRANSACTIONS>([]);
  const [payouts, setPayouts] = usePersistedAdminState<typeof INITIAL_ADMIN_PAYOUTS>('payouts', []);
  const [refunds, setRefunds] = usePersistedAdminState<typeof INITIAL_ADMIN_REFUNDS>('refunds', []);
  const [banners, setBanners] = usePersistedAdminState('banners', INITIAL_ADMIN_BANNERS);
  const [offers, setOffers] = usePersistedAdminState('offers', INITIAL_ADMIN_OFFERS);
  const [coupons, setCoupons] = usePersistedAdminState('coupons', INITIAL_ADMIN_COUPONS);
  const [operators, setOperators] = usePersistedAdminState('operators', INITIAL_RECHARGE_OPERATORS);
  const [rechargeTxs] = useState<typeof INITIAL_ADMIN_RECHARGE_TX>([]);
  const [notificationLogs, setNotificationLogs] = usePersistedAdminState<typeof INITIAL_NOTIFICATION_LOGS>('notificationLogs', []);
  const [tickets, setTickets] = usePersistedAdminState<typeof INITIAL_SUPPORT_TICKETS>('tickets', []);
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
    fetch('/api/v1/onboarding/applications')
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: Array<{ id: string; role: string; status: string; payload: Record<string, unknown> }>) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        const dbVendors = rows
          .filter((r) => r.role === 'vendor')
          .map((r) => ({
            ...(r.payload as unknown as AdminVendor),
            status: (r.status === 'Blocked' ? 'Blocked' : r.status === 'Approved' ? 'Active' : 'Inactive') as AdminVendor['status'],
            approvalStatus: (r.status === 'Approved' || r.status === 'Blocked' ? 'Approved' : r.status === 'Rejected' ? 'Rejected' : 'Pending') as AdminVendor['approvalStatus'],
          }));
        if (dbVendors.length > 0) {
          setVendors((prev) => {
            const ids = new Set(dbVendors.map((v) => v.id));
            return [...dbVendors, ...prev.filter((v) => !ids.has(v.id))];
          });
        }
        const dbRiders = rows
          .filter((r) => r.role === 'rider')
          .map((r) => ({ ...(r.payload as unknown as AdminRider), kycStatus: (r.status === 'Verified' ? 'Verified' : r.status === 'Rejected' ? 'Rejected' : 'Pending') as AdminRider['kycStatus'] }));
        if (dbRiders.length > 0) {
          setRiders((prev) => {
            const ids = new Set(dbRiders.map((r) => r.id));
            return [...dbRiders, ...prev.filter((r) => !ids.has(r.id))];
          });
        }
      })
      .catch(() => {});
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
