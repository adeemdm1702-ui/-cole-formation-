import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownLeft, ArrowDownRight } from 'lucide-react';
import { useApp } from '../../data/store';
import { SCHOOL_LOGO_SRC, translations } from '../../i18n/translations';
import { PWAInstallButton } from '../shared/PWAControls';

interface HeroSectionProps {
  onScrollTo: (id: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onScrollTo }) => {
  const { lang } = useApp();
  const t = translations[lang].hero;
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const logoY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const fadeOut = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  const ArrowIcon = lang === 'ar' ? ArrowDownLeft : ArrowDownRight;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative overflow-hidden bg-[#060D1A] pt-28 pb-16 sm:pt-36 sm:pb-24 text-slate-50"
    >
      {/* Parallax architectural background layer */}
      <motion.div
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0 navy-grid-pattern opacity-90"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top,_rgba(201,162,75,0.14),_transparent_62%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060D1A] to-transparent"
        aria-hidden="true"
      />

      <motion.div style={{ opacity: fadeOut }} className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-medium tracking-wide text-[#DFBE6F]"
            >
              {t.eyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={`font-bold leading-[1.18] tracking-tight text-slate-50 ${
                lang === 'fr' ? 'font-display-fr font-semibold leading-[1.08]' : 'font-display-ar leading-[1.24]'
              }`}
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.9rem)' }}
            >
              {t.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300"
            >
              {t.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pt-2 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => onScrollTo('register')}
                className="rounded-md bg-[#C9A24B] px-7 py-3.5 text-sm font-bold text-[#060D1A] hover:bg-[#DFBE6F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.primaryCta}
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('specialties')}
                className="inline-flex items-center gap-2 border-b border-[#C9A24B]/50 pb-1 text-sm font-medium text-slate-100 hover:border-[#DFBE6F] hover:text-[#DFBE6F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t.secondaryCta}</span>
                <ArrowIcon className="h-4 w-4" />
              </button>
              <PWAInstallButton variant="dark" />
            </motion.div>
          </div>

          {/* Original Brand Logo Showcase Frame (with Parallax) */}
          <motion.div
            style={{ y: logoY }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                className="absolute -inset-3 rounded-2xl border border-[#C9A24B]/20 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-xl border border-[#C9A24B]/40 bg-[#0A1628] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)]">
                <img
                  src={SCHOOL_LOGO_SRC}
                  alt="ÉCOLE MASSAR EL GHAD — مدرسة مسار الغد للتدريب والتكوين"
                  className="aspect-square w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060D1A]/75 via-[#060D1A]/20 to-transparent" />
              </div>
              <div className="mt-4 flex items-center justify-between gap-4 text-xs text-slate-400">
                <span className="truncate">ÉCOLE MASSAR EL GHAD</span>
                <span aria-hidden="true" className="text-[#C9A24B]">·</span>
                <span className="whitespace-nowrap shrink-0">Alger &amp; Boumerdès</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean 4-column Architectural Strip below hero split */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-[#C9A24B]/20 pt-8"
        >
          {[
            { label: t.kpiTracksLabel, value: t.kpiTracksValue },
            { label: t.kpiCampusesLabel, value: t.kpiCampusesValue },
            { label: t.kpiMethodLabel, value: t.kpiMethodValue },
            { label: t.kpiLinesLabel, value: t.kpiLinesValue },
          ].map((item) => (
            <div key={item.label} className="space-y-1.5">
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-sm sm:text-base font-semibold text-slate-100">{item.value}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};
