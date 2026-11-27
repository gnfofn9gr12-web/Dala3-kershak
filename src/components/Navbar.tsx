import React, { useState } from 'react';
import {
  Home,
  Menu as MenuIcon,
  Phone,
  Search,
  ShoppingCart,
  Tag,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { BrandImage } from './BrandImage';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_ITEMS = [
  { path: '/', label: 'الرئيسية', icon: Home },
  { path: '/menu', label: 'المنيو', icon: UtensilsCrossed },
  { path: '/offers', label: 'العروض', icon: Tag },
  { path: '/about', label: 'من نحن', icon: Users },
  { path: '/contact', label: 'اتصل بنا', icon: Phone },
] as const;

export function Navbar() {
  const {
    currentPath,
    navigate,
    totals,
    setCartDrawerOpen,
    globalSearch,
    setGlobalSearch,
    settings,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    navigate(q ? `/menu?q=${encodeURIComponent(q)}` : '/menu');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#21120D]/95 backdrop-blur-md border-b border-[#FFC928]/20 shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928] rounded-xl"
          aria-label={`${settings.brandName} - الصفحة الرئيسية`}
        >
          <div className="w-11 h-11 md:w-13 md:h-13 rounded-full overflow-hidden border-2 border-[#FFC928] shadow-md bg-[#21120D] shrink-0">
            <BrandImage
              src={BRAND_ASSETS.logoEmblem}
              alt={`شعار ${settings.brandName}`}
              className="w-full h-full object-cover scale-[1.16]"
            />
          </div>
          <span className="font-display text-xl md:text-2xl font-black text-[#FFC928] tracking-tight whitespace-nowrap shrink-0 group-hover:text-white transition-colors">
            {settings.brandName}
          </span>
        </a>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-2 lg:gap-3"
          aria-label="التنقل الرئيسي"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-display font-bold text-sm transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#FFC928] text-[#21120D] shadow-sm'
                    : 'text-[#FFF2D9] hover:text-[#FFC928] hover:bg-[#32130D]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search + Cart Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <form
            onSubmit={handleSearchSubmit}
            className="hidden xl:flex items-center relative"
            role="search"
          >
            <label htmlFor="header-search-input" className="sr-only">
              ابحث عن طبقك المفضل
            </label>
            <input
              id="header-search-input"
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="ابحث عن طبقك المفضل..."
              className="w-52 bg-[#32130D] border border-[#FFC928]/35 focus:border-[#FFC928] rounded-full py-2 pr-4 pl-10 text-xs text-[#FFF2D9] placeholder:text-[#FFF2D9]/60 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              aria-label="بحث في المنيو"
              className="absolute left-2.5 text-[#FFC928] hover:text-white transition-colors p-1"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="hidden sm:flex items-center">
            <PWAInstallButton variant="header" />
          </div>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label={`فتح سلة الطلبات (${totals.itemCount} أصناف)`}
            data-testid="navbar-cart-button"
            className="relative w-11 h-11 rounded-full bg-[#C91D16] hover:bg-[#E0241C] text-white flex items-center justify-center shadow-md border-2 border-[#FFC928]/50 transition-transform active:scale-95 cursor-pointer shrink-0"
          >
            <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            {totals.itemCount > 0 && (
              <span
                data-testid="cart-badge-count"
                className="absolute -top-1.5 -left-1.5 min-w-5 h-5 px-1 rounded-full bg-[#FFC928] text-[#21120D] font-display font-black text-xs flex items-center justify-center tabular-nums shadow"
              >
                {totals.itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-11 h-11 rounded-xl bg-[#32130D] border border-[#FFC928]/30 text-[#FFC928] flex items-center justify-center"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#2A110B] border-t border-[#FFC928]/20 px-4 py-4 space-y-3 shadow-2xl">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <label htmlFor="mobile-search-input" className="sr-only">
              ابحث في المنيو
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="ابحث عن طبقك المفضل..."
              className="w-full bg-[#21120D] border border-[#FFC928]/35 rounded-xl py-2.5 pr-4 pl-10 text-sm text-[#FFF2D9] placeholder:text-[#FFF2D9]/60 focus:outline-none focus:border-[#FFC928]"
            />
            <button
              type="submit"
              aria-label="بحث"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FFC928]"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <nav className="grid grid-cols-2 gap-2" aria-label="قائمة الجوال">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-display font-bold text-sm ${
                    isActive
                      ? 'bg-[#FFC928] text-[#21120D]'
                      : 'bg-[#32130D] text-[#FFF2D9]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
            <a
              href="/cart"
              onClick={(e) => {
                e.preventDefault();
                navigate('/cart');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-display font-bold text-sm bg-[#C91D16] text-white"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>السلة ({totals.itemCount})</span>
            </a>
          </nav>

          <PWAInstallButton
            variant="mobile"
            onAfterClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
