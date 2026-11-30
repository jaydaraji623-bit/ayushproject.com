import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import type { AppPage } from '../types.ts';

const NAV_ITEMS: { label: string; page: AppPage }[] = [
  { label: 'Shop', page: 'shop' },
  { label: '3D Studio', page: 'studio' },
  { label: 'Customize', page: 'customize' },
  { label: 'AR View', page: 'ar' },
  { label: 'Account', page: 'account' },
];

export function Navbar() {
  const { page, navigate, cartCount, setCartOpen, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (target: AppPage) => {
    setMobileMenuOpen(false);
    if (target === 'account' && !user) {
      navigate('auth');
      return;
    }
    if (target === 'account' && user?.role === 'admin') {
      navigate('admin');
      return;
    }
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-6 sm:px-6">
        {/* Zone 1: Logo Emblem + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group flex min-w-0 items-center gap-2 text-left sm:gap-3 shrink-0"
        >
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/60 bg-white shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-11-30_at_8.36.11_PM_de76bcd8.jpeg"
              alt="Shreeji Accessories Logo"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[234%] w-auto max-w-none -translate-x-[13.91%] -translate-y-1/2 select-none"
            />
          </span>
          <span className="font-display truncate text-sm font-semibold tracking-[0.09em] text-[#F5F3EE] transition-colors group-hover:text-[#D4AF37] whitespace-nowrap sm:text-xl sm:tracking-[0.14em]">
            SHREEJI ACCESSORIES
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text links (desktop & landscape tablet) */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV_ITEMS.map((item) => {
            const active =
              page === item.page ||
              (item.page === 'account' && (page === 'auth' || page === 'admin'));
            const displayLabel =
              item.page === 'account' && user?.role === 'admin'
                ? 'Admin'
                : item.page === 'account' && user
                  ? user.name.split(' ')[0]
                  : item.label;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#E5C56B]' : 'text-[#C7C2B8] hover:text-[#F5F3EE]'
                }`}
              >
                {displayLabel}
                {active && (
                  <span className="absolute right-0 -bottom-0.5 left-0 h-px bg-[#D4AF37]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu trigger */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-2.5 py-2 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-[#E5C56B] whitespace-nowrap shrink-0 sm:gap-2 sm:px-4"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#F5F3EE] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Portrait Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-white/10 bg-[#0F0F12] px-4 py-4 sm:max-h-[calc(100vh-4rem)] sm:px-6 lg:hidden">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                page === item.page ||
                (item.page === 'account' && (page === 'auth' || page === 'admin'));
              const displayLabel =
                item.page === 'account' && user?.role === 'admin'
                  ? 'Admin Dashboard'
                  : item.page === 'account' && user
                    ? `${user.name.split(' ')[0]}'s Account`
                    : item.label;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#D4AF37]/15 text-[#E5C56B]'
                      : 'text-[#F5F3EE] hover:bg-white/5'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs text-[#A39E93] sm:col-span-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleNav('track')}
                className="rounded-lg border border-white/10 px-3 py-2 text-left hover:text-[#E5C56B]"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => handleNav('about')}
                className="rounded-lg border border-white/10 px-3 py-2 text-left hover:text-[#E5C56B]"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="rounded-lg border border-white/10 px-3 py-2 text-left hover:text-[#E5C56B]"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-left text-[#E5C56B]"
              >
                Admin Console
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
