import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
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
import { AdminPage } from './pages/AdminPage';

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
            <Route path="/partner" element={<PartnerPortalPage />} />
            <Route path="/partner/vendor" element={<PartnerVendorPage />} />
            <Route path="/partner/rider" element={<PartnerRiderPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
