import React, { createContext, useContext, useState, useCallback } from 'react';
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

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState(INITIAL_ADMIN_CUSTOMERS);
  const [vendors, setVendors] = useState(INITIAL_ADMIN_VENDORS);
  const [riders, setRiders] = useState(INITIAL_ADMIN_RIDERS);
  const [categories, setCategories] = useState(INITIAL_ADMIN_CATEGORIES);
  const [products, setProducts] = useState(INITIAL_ADMIN_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ADMIN_ORDERS);
  const [transactions] = useState(INITIAL_ADMIN_TRANSACTIONS);
  const [payouts, setPayouts] = useState(INITIAL_ADMIN_PAYOUTS);
  const [refunds, setRefunds] = useState(INITIAL_ADMIN_REFUNDS);
  const [banners, setBanners] = useState(INITIAL_ADMIN_BANNERS);
  const [offers, setOffers] = useState(INITIAL_ADMIN_OFFERS);
  const [coupons, setCoupons] = useState(INITIAL_ADMIN_COUPONS);
  const [operators, setOperators] = useState(INITIAL_RECHARGE_OPERATORS);
  const [rechargeTxs] = useState(INITIAL_ADMIN_RECHARGE_TX);
  const [notificationLogs, setNotificationLogs] = useState(INITIAL_NOTIFICATION_LOGS);
  const [tickets, setTickets] = useState(INITIAL_SUPPORT_TICKETS);
  const [cmsPages, setCmsPages] = useState(INITIAL_CMS_PAGES);
  const [roles, setRoles] = useState(INITIAL_ADMIN_ROLES);
  const [settings, setSettings] = useState<AdminSettings>({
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

  return (
    <AdminContext.Provider
      value={{
        customers,
        setCustomers,
        vendors,
        setVendors,
        riders,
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
