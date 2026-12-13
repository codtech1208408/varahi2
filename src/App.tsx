import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/layout/Layout';
import { SplashScreen } from './components/common/SplashScreen';
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryListingPage } from './pages/CategoryListingPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { RestaurantMenuPage } from './pages/RestaurantMenuPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AccountPage } from './pages/AccountPage';
import { RechargeBillsPage } from './pages/RechargeBillsPage';
import { AuthPage } from './pages/AuthPage';
import { OffersPage } from './pages/OffersPage';
import { InfoPage } from './pages/InfoPage';
import { PartnerPortalPage } from './pages/PartnerPortalPage';
import { PartnerVendorPage } from './pages/PartnerVendorPage';
import { PartnerRiderPage } from './pages/PartnerRiderPage';
import { VendorOnboardingPage } from './pages/VendorOnboardingPage';
import { RiderOnboardingPage } from './pages/RiderOnboardingPage';
import { AdminProvider } from './admin/context/AdminContext';
import { AdminLayout } from './admin/components/AdminLayout';
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage';
import { AdminCustomersPage } from './admin/pages/AdminCustomersPage';
import { AdminPartnersPage } from './admin/pages/AdminPartnersPage';
import { AdminCatalogPage } from './admin/pages/AdminCatalogPage';
import { AdminOrdersPage } from './admin/pages/AdminOrdersPage';
import { AdminFinancePage } from './admin/pages/AdminFinancePage';
import { AdminPromotionsPage } from './admin/pages/AdminPromotionsPage';
import { AdminRechargePage } from './admin/pages/AdminRechargePage';
import { AdminReportsPage } from './admin/pages/AdminReportsPage';
import { AdminEngagementPage } from './admin/pages/AdminEngagementPage';
import { AdminSettingsPage } from './admin/pages/AdminSettingsPage';
import { AdminLoginPage } from './admin/pages/AdminLoginPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <StoreProvider>
      <SplashScreen />
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/category/:slug" element={<CategoryListingPage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/restaurant/:id" element={<RestaurantMenuPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
            <Route path="/track-order" element={<OrderTrackingPage />} />
            <Route path="/track-order/:orderId" element={<OrderTrackingPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/recharge-bills" element={<RechargeBillsPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
            <Route path="/about" element={<InfoPage pageType="about" />} />
            <Route path="/contact" element={<InfoPage pageType="contact" />} />
            <Route path="/support" element={<InfoPage pageType="support" />} />
            <Route path="/policy/:type" element={<InfoPage pageType="policy" />} />
            <Route path="/partner" element={<Navigate to="/auth?view=partner&role=vendor" replace />} />
            <Route path="/partner/vendor" element={<PartnerVendorPage />} />
            <Route path="/partner/vendor/onboarding" element={<VendorOnboardingPage />} />
            <Route path="/partner/rider" element={<PartnerRiderPage />} />
            <Route path="/partner/rider/onboarding" element={<RiderOnboardingPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin/*"
              element={
                <AdminProvider>
                  <AdminLayout>
                    <Routes>
                      <Route index element={<AdminDashboardPage />} />
                      <Route path="customers" element={<AdminCustomersPage />} />
                      <Route path="partners" element={<AdminPartnersPage />} />
                      <Route path="catalog" element={<AdminCatalogPage />} />
                      <Route path="finance" element={<AdminFinancePage />} />
                      <Route path="promotions" element={<AdminPromotionsPage />} />
                      <Route path="recharge" element={<AdminRechargePage />} />
                      <Route path="reports" element={<AdminReportsPage />} />
                      <Route path="engagement" element={<AdminEngagementPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                      <Route path="*" element={<AdminDashboardPage />} />
                    </Routes>
                  </AdminLayout>
                </AdminProvider>
              }
            />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
