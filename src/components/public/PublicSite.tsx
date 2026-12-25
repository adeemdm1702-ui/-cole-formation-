import React, { useState } from 'react';
import { useApp } from '../../data/store';
import { SCHOOL_LOGO_SRC, SCHOOL_PHONES, translations } from '../../i18n/translations';
import type { AdminModule, CampusId } from '../../types';
import { PublicHeader } from './PublicHeader';
import { HeroSection } from './HeroSection';
import { SpecialtiesSection } from './SpecialtiesSection';
import { OffersAndCampuses } from './OffersAndCampuses';
import { RegistrationSection } from './RegistrationSection';

interface PublicSiteProps {
  onOpenAdmin: (initialModule?: AdminModule) => void;
}

export const PublicSite: React.FC<PublicSiteProps> = ({ onOpenAdmin }) => {
  const { lang } = useApp();
  const t = translations[lang];
  const [preselect, setPreselect] = useState<{
    specialtyId?: string;
    campusId?: CampusId;
    moduleName?: string;
  }>({});

  const scrollTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRegisterWithPreselect = (
    specialtyId?: string,
    campusId?: CampusId,
    moduleName?: string
  ) => {
    setPreselect({ specialtyId, campusId, moduleName });
    window.setTimeout(() => scrollTo('register'), 60);
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-50">
      <PublicHeader onOpenAdmin={() => onOpenAdmin('overview')} onScrollTo={scrollTo} />

      <main>
        <HeroSection onScrollTo={scrollTo} />
        <SpecialtiesSection onRegisterSpecialty={handleRegisterWithPreselect} />
        <OffersAndCampuses onSelectOffer={handleRegisterWithPreselect} />
        <RegistrationSection
          preselectSpecialtyId={preselect.specialtyId}
          preselectCampusId={preselect.campusId}
          preselectModule={preselect.moduleName}
          onOpenAdminRegistrations={() => onOpenAdmin('registrations')}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#040914] border-t border-[#C9A24B]/20 py-14 text-slate-400">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={SCHOOL_LOGO_SRC}
                  alt={t.brandFull}
                  className="h-12 w-12 rounded-md border border-[#C9A24B]/35 object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-slate-100">{t.brandFull}</p>
                  <p className="text-xs text-[#DFBE6F]/80 mt-0.5">{t.brandFr}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-400 max-w-md">
                {t.footer.disclaimer}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold text-slate-100">{t.footer.quickLinks}</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('specialties')}
                    className="hover:text-[#DFBE6F] transition-colors cursor-pointer"
                  >
                    {t.nav.programs}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('offers')}
                    className="hover:text-[#DFBE6F] transition-colors cursor-pointer"
                  >
                    {t.nav.offers}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('campuses')}
                    className="hover:text-[#DFBE6F] transition-colors cursor-pointer"
                  >
                    {t.nav.campuses}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAdmin('overview')}
                    className="text-[#DFBE6F] hover:underline cursor-pointer"
                  >
                    {t.footer.openPortal}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-100">{t.footer.phones}</h4>
              <div className="grid grid-cols-2 gap-2 font-mono-tabular text-xs" dir="ltr">
                {SCHOOL_PHONES.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="hover:text-[#DFBE6F] transition-colors"
                  >
                    {phone}
                  </a>
                ))}
              </div>
              <p className="pt-2 text-xs text-slate-500">
                {lang === 'ar'
                  ? 'حسين داي، الجزائر العاصمة (أمام محافظة الشرطة رقم 14) · عليليقية، بومرداس'
                  : 'Hussein Dey, Alger (face au commissariat n°14) · Ililiquia, Boumerdès'}
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© 2026 {t.footer.rights}</p>
            <p>Demo Platform · Local-First &amp; PWA Ready</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
