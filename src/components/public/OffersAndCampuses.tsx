import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Check, Clock, Copy, MapPin, Phone } from 'lucide-react';
import { useApp } from '../../data/store';
import { SCHOOL_PHONES, translations } from '../../i18n/translations';
import { formatDate } from '../../utils/format';
import type { CampusId } from '../../types';

interface OffersAndCampusesProps {
  onSelectOffer: (specialtyId?: string, campusId?: CampusId) => void;
}

export const OffersAndCampuses: React.FC<OffersAndCampusesProps> = ({ onSelectOffer }) => {
  const { db, lang, pushToast } = useApp();
  const tOffers = translations[lang].offers;
  const tCampuses = translations[lang].campuses;
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [activeCampus, setActiveCampus] = useState<CampusId>('hussein_dey');

  const liveOffers = db.announcements.filter((a) => a.active && a.showOnWebsite);
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const copyPhone = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/\s+/g, ''));
      setCopiedPhone(num);
      pushToast(`${tCampuses.copied}: ${num}`, 'info');
      window.setTimeout(() => setCopiedPhone(null), 2000);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
  };

  return (
    <>
      {/* Offers & Campaigns Band — Deep Midnight Navy */}
      <section id="offers" className="relative bg-[#060D1A] navy-grid-pattern py-20 sm:py-28 text-slate-50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="max-w-2xl space-y-3 border-b border-[#C9A24B]/20 pb-8"
          >
            <p className="text-xs font-semibold tracking-wide text-[#DFBE6F]">{tOffers.eyebrow}</p>
            <h2
              className={`text-3xl sm:text-4xl font-bold text-slate-50 ${
                lang === 'fr' ? 'font-display-fr font-semibold text-4xl sm:text-5xl' : 'font-display-ar'
              }`}
            >
              {tOffers.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {tOffers.subtitle}
            </p>
          </motion.div>

          <div className="mt-10 divide-y divide-white/10 border-b border-white/10">
            {liveOffers.map((offer, idx) => {
              const spec = db.specialties.find((s) => s.id === offer.specialtyId);
              const campusName =
                offer.campusId === 'all'
                  ? lang === 'ar'
                    ? 'حسين داي وبومرداس'
                    : 'Hussein Dey & Boumerdès'
                  : db.campuses.find((c) => c.id === offer.campusId)?.name[lang] || '';

              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.2) }}
                  className="py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#DFBE6F]/90">
                      <span className="font-mono-tabular">{`0${idx + 1}`}</span>
                      <span aria-hidden="true">·</span>
                      <span>{campusName}</span>
                      {spec && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{spec.name[lang]}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{formatDate(offer.publishDate, lang)}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-50 group-hover:text-[#DFBE6F] transition-colors">
                      {offer.title[lang]}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {offer.summary[lang]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectOffer(
                        offer.specialtyId === 'all' ? undefined : offer.specialtyId,
                        offer.campusId === 'all' ? undefined : offer.campusId
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-md border border-[#C9A24B]/50 px-5 py-2.5 text-xs font-semibold text-[#DFBE6F] hover:bg-[#C9A24B] hover:text-[#060D1A] transition-colors whitespace-nowrap shrink-0 self-start lg:self-center cursor-pointer"
                  >
                    <span>{tOffers.registerOffer}</span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Campuses & Contact Band — Architectural White */}
      <section id="campuses" className="bg-white py-20 sm:py-28 text-[#0A1628]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8"
          >
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#9A7422]">
                {tCampuses.eyebrow}
              </p>
              <h2
                className={`text-3xl sm:text-4xl font-bold text-[#060D1A] ${
                  lang === 'fr' ? 'font-display-fr font-semibold text-4xl sm:text-5xl' : 'font-display-ar'
                }`}
              >
                {tCampuses.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600">{tCampuses.subtitle}</p>
            </div>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Campus Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {db.campuses.map((campus) => {
                const isActive = activeCampus === campus.id;
                return (
                  <div
                    key={campus.id}
                    onClick={() => setActiveCampus(campus.id)}
                    className={`flex flex-col rounded-xl border p-6 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#C9A24B] bg-[#060D1A] text-slate-50'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#0A1628] hover:border-[#C9A24B]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? 'text-[#DFBE6F]' : 'text-[#9A7422]'
                        }`}
                      >
                        {campus.wilaya[lang]}
                      </span>
                      <MapPin
                        className={`h-4 w-4 ${isActive ? 'text-[#DFBE6F]' : 'text-slate-400'}`}
                      />
                    </div>

                    <h3 className="mt-3 text-xl font-bold">{campus.name[lang]}</h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isActive ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {campus.address[lang]}
                    </p>

                    <div
                      className={`mt-5 pt-4 border-t space-y-2.5 text-xs ${
                        isActive ? 'border-white/10 text-slate-300' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <p>
                        <strong className={isActive ? 'text-slate-100' : 'text-[#060D1A]'}>
                          {tCampuses.landmarkLabel}:
                        </strong>{' '}
                        {campus.landmark[lang]}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#C9A24B]" />
                        <span>{campus.hours[lang]}</span>
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Direct Contact Phone Grid (Exact Verified Numbers) */}
              <div
                id="contact"
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#060D1A] mb-4">
                  <Phone className="h-4 w-4 text-[#9A7422]" />
                  <span>{translations[lang].footer.phones}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SCHOOL_PHONES.map((phone) => (
                    <div
                      key={phone}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3"
                    >
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        dir="ltr"
                        className="font-mono-tabular text-sm font-semibold text-[#060D1A] hover:text-[#9A7422] transition-colors"
                      >
                        {phone}
                      </a>
                      <button
                        type="button"
                        onClick={() => void copyPhone(phone)}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#060D1A] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedPhone === phone ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="text-emerald-700">{tCampuses.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{tCampuses.copyPhone}</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Minimal Architectural Coastline Schematic (Algiers ↔ Boumerdès) */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-[#C9A24B]/30 bg-[#060D1A] p-6 text-slate-50 flex flex-col justify-between min-h-[300px]">
              <div className="flex items-center justify-between gap-3 text-xs text-[#DFBE6F]">
                <span>{lang === 'ar' ? 'خريطة توضيحية للمحور' : 'Axe Alger — Boumerdès'}</span>
                <span className="text-slate-400">
                  {activeCampus === 'hussein_dey' ? 'Hussein Dey' : 'Ililiquia'}
                </span>
              </div>

              <svg
                viewBox="0 0 420 260"
                className="w-full h-auto my-4"
                fill="none"
                aria-label="Algiers and Boumerdès campus schematic"
              >
                {/* Sea horizon */}
                <rect x="0" y="0" width="420" height="105" fill="#0A1B33" opacity="0.55" />
                {/* Coastline curve */}
                <path
                  d="M0 120 Q85 95 160 112 T305 102 T420 118 L420 260 L0 260 Z"
                  fill="#0B182C"
                  stroke="#C9A24B"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                />
                {/* Connecting axis */}
                <path
                  d="M128 148 Q210 132 296 146"
                  stroke="#DFBE6F"
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                />
                {/* Subtle grid lines */}
                <line x1="0" y1="190" x2="420" y2="190" stroke="#C9A24B" strokeOpacity="0.1" />
                <line x1="210" y1="0" x2="210" y2="260" stroke="#C9A24B" strokeOpacity="0.1" />

                {/* Hussein Dey Node */}
                <g
                  onClick={() => setActiveCampus('hussein_dey')}
                  className="cursor-pointer"
                >
                  <circle
                    cx="128"
                    cy="148"
                    r={activeCampus === 'hussein_dey' ? 22 : 14}
                    fill="#C9A24B"
                    fillOpacity={activeCampus === 'hussein_dey' ? 0.22 : 0.08}
                    stroke="#DFBE6F"
                    strokeWidth="1.2"
                  />
                  <circle cx="128" cy="148" r="5" fill="#DFBE6F" />
                  <text
                    x="128"
                    y="190"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="13"
                    fontWeight="700"
                  >
                    {lang === 'ar' ? 'حسين داي' : 'Hussein Dey'}
                  </text>
                  <text
                    x="128"
                    y="208"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                  >
                    {lang === 'ar' ? 'الجزائر العاصمة' : 'Alger'}
                  </text>
                </g>

                {/* Boumerdes Node */}
                <g
                  onClick={() => setActiveCampus('boumerdes')}
                  className="cursor-pointer"
                >
                  <circle
                    cx="296"
                    cy="146"
                    r={activeCampus === 'boumerdes' ? 22 : 14}
                    fill="#C9A24B"
                    fillOpacity={activeCampus === 'boumerdes' ? 0.22 : 0.08}
                    stroke="#DFBE6F"
                    strokeWidth="1.2"
                  />
                  <circle cx="296" cy="146" r="5" fill="#DFBE6F" />
                  <text
                    x="296"
                    y="190"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="13"
                    fontWeight="700"
                  >
                    {lang === 'ar' ? 'عليليقية' : 'Ililiquia'}
                  </text>
                  <text
                    x="296"
                    y="208"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                  >
                    {lang === 'ar' ? 'بومرداس' : 'Boumerdès'}
                  </text>
                </g>

                <text x="210" y="64" textAnchor="middle" fill="#64748B" fontSize="10" letterSpacing="3">
                  MÉDITERRANÉE
                </text>
              </svg>

              <p className="text-xs text-slate-400 leading-relaxed">
                {activeCampus === 'hussein_dey'
                  ? lang === 'ar'
                    ? 'مقر حسين داي: أمام محافظة الشرطة رقم 14، الجزائر العاصمة.'
                    : 'Centre Hussein Dey : En face du Commissariat de Police n°14, Alger.'
                  : lang === 'ar'
                    ? 'مقر عليليقية: ولاية بومرداس — مخصص للتكوينات الحضورية والتطبيقية.'
                    : 'Centre Ililiquia : Wilaya de Boumerdès — formations présentielles et pratiques.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
