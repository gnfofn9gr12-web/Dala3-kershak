/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OffersPage } from './pages/OffersPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';

function AppShell() {
  const { currentPath, toast } = useStore();

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return <HomePage />;
    }
    if (currentPath === '/menu') {
      return <MenuPage />;
    }
    if (currentPath.startsWith('/product/')) {
      const productId = decodeURIComponent(
        currentPath.slice('/product/'.length),
      );
      return <ProductDetailsPage productId={productId} />;
    }
    if (currentPath === '/cart') {
      return <CartPage />;
    }
    if (currentPath === '/checkout') {
      return <CheckoutPage />;
    }
    if (currentPath === '/offers') {
      return <OffersPage />;
    }
    if (currentPath === '/about') {
      return <AboutPage />;
    }
    if (currentPath === '/contact') {
      return <ContactPage />;
    }
    if (currentPath === '/admin') {
      return <AdminDashboardPage />;
    }
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#21120D] text-[#FFF2D9]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <OfflineIndicator />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-5 z-50 px-5 py-3 rounded-2xl font-display font-extrabold text-sm shadow-2xl border-2 transition-all ${
            toast.tone === 'red'
              ? 'bg-[#C91D16] text-white border-[#FFC928]'
              : toast.tone === 'green'
                ? 'bg-[#1D8A4E] text-white border-[#FFC928]'
                : 'bg-[#FFC928] text-[#21120D] border-[#32130D]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
