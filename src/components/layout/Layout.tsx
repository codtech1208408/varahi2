import React, { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, ShoppingCart, ClipboardList, User } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ToastContainer } from '../common/ToastContainer';
import { useStore } from '../../context/StoreContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cartCount } = useStore();
  const { pathname } = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isStandaloneRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/partner') ||
    pathname === '/auth' ||
    pathname === '/login' ||
    pathname === '/register';

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo(0, 0);
    }
  }, [pathname]);

  if (isStandaloneRoute) {
    return (
      <div className="h-dvh w-full overflow-hidden bg-[#F8F7FC] flex flex-col">
        {children}
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#F8F7FC]">
      {/* Fixed Non-Moving Header */}
      <Header />

      {/* Independently Scrollable Page Content + Footer */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain flex flex-col"
      >
        <main className="flex-1">{children}</main>
        <Footer />
      </div>

      <ToastContainer />

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden shrink-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/categories', label: 'Categories', icon: LayoutGrid },
          { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: cartCount },
          { to: '/track-order', label: 'Orders', icon: ClipboardList },
          { to: '/account', label: 'Profile', icon: User },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold transition-colors ${
                isActive ? 'text-brand-800 font-bold' : 'text-slate-500 hover:text-brand-700'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 ${isActive && item.to === '/' ? 'fill-brand-700 text-brand-700' : ''}`} />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute top-0 right-1.5 min-w-[16px] h-4 px-1 bg-gold-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-sm">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
