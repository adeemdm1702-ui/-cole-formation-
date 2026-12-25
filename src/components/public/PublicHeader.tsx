import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { SCHOOL_LOGO_SRC, translations } from '../../i18n/translations';
import { PWAInstallButton } from '../shared/PWAControls';

interface PublicHeaderProps {
  onOpenAdmin: () => void;
  onScrollTo: (sectionId: string) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ onOpenAdmin, onScrollTo }) => {
  const { lang, setLang } = useApp();
  const t = translations[lang];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'specialties', label: t.nav.programs, action: () => onScrollTo('specialties') },
    { id: 'offers', label: t.nav.offers, action: () => onScrollTo('offers') },
    { id: 'campuses', label: t.nav.campuses, action: () => onScrollTo('campuses') },
    { id: 'contact', label: t.nav.contact, action: () => onScrollTo('contact') },
    { id: 'admin', label: t.nav.admin, action: onOpenAdmin },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#060D1A]/95 backdrop-blur-md border-b border-[#C9A24B]/20'
          : 'bg-[#060D1A]/60 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand mark (single-line) */}
        <button
          type="button"
          onClick={() => onScrollTo('hero')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span className="h-10 w-10 overflow-hidden rounded-md border border-[#C9A24B]/40 bg-[#0A1628] shrink-0">
            <img
              src={SCHOOL_LOGO_SRC}
              alt={t.brandFull}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          </span>
          <span
            className={`text-base sm:text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 ${
              lang === 'fr' ? 'font-display-fr tracking-wide text-xl' : ''
            }`}
          >
            {t.brandName}
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#DFBE6F] ${
                item.id === 'admin' ? 'text-[#DFBE6F]' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language toggle + Primary CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#C9A24B]/50 hover:text-[#DFBE6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Switch language"
          >
            {lang === 'ar' ? 'FR' : 'عربي'}
          </button>
          <button
            type="button"
            onClick={() => onScrollTo('register')}
            className="rounded-md bg-[#C9A24B] px-5 py-2 text-xs font-bold text-[#060D1A] hover:bg-[#DFBE6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.register}
          </button>
        </div>

        {/* Mobile actions */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'ar' ? 'FR' : 'عربي'}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-slate-100 cursor-pointer"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[#C9A24B]/20 bg-[#060D1A] px-5 py-5 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                item.action();
              }}
              className={`block w-full rounded-md px-3 py-2.5 text-start text-sm font-medium transition-colors cursor-pointer ${
                item.id === 'admin'
                  ? 'text-[#DFBE6F] hover:bg-[#C9A24B]/10'
                  : 'text-slate-200 hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 flex items-center gap-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onScrollTo('register');
              }}
              className="flex-1 rounded-md bg-[#C9A24B] py-2.5 text-sm font-bold text-[#060D1A] cursor-pointer"
            >
              {t.nav.register}
            </button>
            <PWAInstallButton variant="dark" />
          </div>
        </div>
      )}
    </header>
  );
};
