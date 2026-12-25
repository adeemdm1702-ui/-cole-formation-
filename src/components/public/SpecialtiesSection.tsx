import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, CheckCircle2, MapPin, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { translations } from '../../i18n/translations';
import type { CampusId, Specialty } from '../../types';
import { SpecialtyVisual } from '../shared/SpecialtyVisual';

interface SpecialtiesSectionProps {
  onRegisterSpecialty: (specialtyId: string, campusId?: CampusId, moduleName?: string) => void;
}

export const SpecialtiesSection: React.FC<SpecialtiesSectionProps> = ({
  onRegisterSpecialty,
}) => {
  const { db, lang } = useApp();
  const t = translations[lang].specialties;
  const [campusFilter, setCampusFilter] = useState<'all' | CampusId>('all');
  const [selected, setSelected] = useState<Specialty | null>(null);

  const visibleSpecialties = useMemo(() => {
    return db.specialties.filter((sp) => {
      if (!sp.publishedOnSite) return false;
      if (campusFilter === 'all') return true;
      return sp.campuses.includes(campusFilter);
    });
  }, [db.specialties, campusFilter]);

  const campusLabel = (id: CampusId) => {
    const found = db.campuses.find((c) => c.id === id);
    return found ? found.name[lang] : id;
  };

  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  return (
    <section
      id="specialties"
      className="relative bg-[#F8FAFC] light-grid-pattern py-20 sm:py-28 text-[#0A1628]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Heading + Campus Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-slate-200 pb-8"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#9A7422]">{t.eyebrow}</p>
            <h2
              className={`text-3xl sm:text-4xl font-bold leading-tight text-[#060D1A] ${
                lang === 'fr' ? 'font-display-fr font-semibold text-4xl sm:text-5xl' : 'font-display-ar'
              }`}
            >
              {t.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.subtitle}</p>
          </div>

          <div
            role="tablist"
            aria-label="Filter by campus"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/75 p-1 self-start lg:self-end shrink-0"
          >
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'hussein_dey', label: t.filterHussein },
                { id: 'boumerdes', label: t.filterBoumerdes },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={campusFilter === tab.id}
                type="button"
                onClick={() => setCampusFilter(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  campusFilter === tab.id
                    ? 'bg-[#060D1A] text-[#DFBE6F]'
                    : 'text-slate-700 hover:text-[#060D1A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Asymmetric Bento Grid of Specialties */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {visibleSpecialties.map((sp, index) => {
            const isFeatured = index < 2 && visibleSpecialties.length >= 4;
            return (
              <motion.article
                key={sp.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(index * 0.06, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => setSelected(sp)}
                className={`group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-200 hover:border-[#C9A24B] cursor-pointer ${
                  isFeatured ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}
              >
                <SpecialtyVisual slug={sp.slug} code={sp.code} />

                <div className="flex flex-1 flex-col p-6">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{`0${index + 1}`}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sp.campuses.map(campusLabel).join(' / ')}</span>
                  </div>

                  <h3 className="mt-2.5 text-xl font-bold text-[#060D1A] group-hover:text-[#8E6B1E] transition-colors">
                    {sp.name[lang]}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {sp.shortDesc[lang]}
                  </p>

                  {/* Preview of up to 3 modules as clean unboxed list */}
                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
                    {sp.modules.slice(0, isFeatured ? 4 : 3).map((m) => (
                      <li key={m.id} className="truncate">
                        {m.name[lang]}
                      </li>
                    ))}
                    {sp.modules.length > (isFeatured ? 4 : 3) && (
                      <li className="text-[#9A7422] font-medium">
                        + {sp.modules.length - (isFeatured ? 4 : 3)}{' '}
                        {lang === 'ar' ? 'وحدات إضافية' : 'autres modules'}
                      </li>
                    )}
                  </ul>

                  <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-slate-100">
                    <span className="text-xs font-medium text-[#9A7422] truncate">
                      {sp.scheduleType[lang]}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#060D1A] group-hover:text-[#9A7422] transition-colors whitespace-nowrap shrink-0">
                      <span>{t.viewDetails}</span>
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Honesty & transparency notice */}
        <p className="mt-10 text-center text-xs text-slate-500 max-w-3xl mx-auto leading-relaxed">
          {t.accreditationDisclaimer}
        </p>
      </div>

      {/* Specialty Details Drawer / Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-[#060D1A]/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#C9A24B]/30 bg-white text-[#0A1628]"
            >
              <div className="relative">
                <SpecialtyVisual slug={selected.slug} code={selected.code} compact />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 end-4 flex h-9 w-9 items-center justify-center rounded-md bg-[#060D1A]/80 text-slate-100 hover:text-[#DFBE6F] transition-colors cursor-pointer"
                  aria-label={t.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular text-[#9A7422] font-semibold">
                      {selected.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selected.scheduleType[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selected.duration[lang]}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#060D1A]">
                    {selected.name[lang]}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                    {selected.fullDesc[lang]}
                  </p>
                </div>

                {selected.promoLabel && (
                  <div className="rounded-lg border border-[#C9A24B]/40 bg-[#C9A24B]/10 px-4 py-3 text-sm font-medium text-[#6B4E10]">
                    {selected.promoLabel[lang]}
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-bold text-[#060D1A] mb-3">{t.modulesTitle}</h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {selected.modules.map((m) => (
                      <div key={m.id} className="p-4 flex items-start gap-3">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9A7422] mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#060D1A]">{m.name[lang]}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {m.description[lang]}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <div className="flex items-center gap-2 text-[#0A1628] font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#9A7422]" />
                    <span>
                      {t.campusesAvailable}: {selected.campuses.map(campusLabel).join(' · ')}
                    </span>
                  </div>
                  <p className="leading-relaxed">
                    <strong className="text-[#060D1A]">{t.noteLabel}:</strong>{' '}
                    {selected.certificateNote[lang]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-md border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {t.close}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const sp = selected;
                      setSelected(null);
                      onRegisterSpecialty(sp.id, sp.campuses[0], sp.modules[0]?.name[lang]);
                    }}
                    className="rounded-md bg-[#060D1A] px-6 py-2.5 text-xs font-bold text-[#DFBE6F] hover:bg-[#0F2039] transition-colors cursor-pointer"
                  >
                    {t.registerThis}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
