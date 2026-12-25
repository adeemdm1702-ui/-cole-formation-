import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../data/store';
import { translations } from '../../i18n/translations';
import type { CampusId, Registration } from '../../types';

interface RegistrationSectionProps {
  preselectSpecialtyId?: string;
  preselectCampusId?: CampusId;
  preselectModule?: string;
  onOpenAdminRegistrations: () => void;
}

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({
  preselectSpecialtyId,
  preselectCampusId,
  preselectModule,
  onOpenAdminRegistrations,
}) => {
  const { db, lang, addRegistration, pushToast } = useApp();
  const t = translations[lang].registration;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('22');
  const [campusId, setCampusId] = useState<CampusId>('hussein_dey');
  const [specialtyId, setSpecialtyId] = useState(db.specialties[0]?.id || '');
  const [selectedModule, setSelectedModule] = useState('');
  const [preferredSchedule, setPreferredSchedule] = useState<
    'regular' | 'evening' | 'weekend'
  >('regular');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<Registration | null>(null);

  useEffect(() => {
    if (preselectSpecialtyId) {
      setSpecialtyId(preselectSpecialtyId);
      setSubmitted(null);
    }
    if (preselectCampusId) {
      setCampusId(preselectCampusId);
    }
    if (preselectModule) {
      setSelectedModule(preselectModule);
    }
  }, [preselectSpecialtyId, preselectCampusId, preselectModule]);

  const currentSpec = db.specialties.find((s) => s.id === specialtyId);

  useEffect(() => {
    if (!currentSpec) return;
    if (!selectedModule || !currentSpec.modules.some((m) => m.name[lang] === selectedModule)) {
      setSelectedModule(currentSpec.modules[0]?.name[lang] || '');
    }
  }, [currentSpec, lang, selectedModule]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (fullName.trim().length < 3 || cleanedPhone.length < 9) {
      setError(t.validationError);
      return;
    }
    setError('');
    const created = addRegistration({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      age: Number(age) || 20,
      campusId,
      specialtyId,
      selectedModule: selectedModule || currentSpec?.name[lang] || '',
      preferredSchedule,
      notes: notes.trim(),
      source: 'website',
    });
    setSubmitted(created);
    pushToast(t.successTitle, 'success');
    setFullName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  return (
    <section
      id="register"
      className="relative bg-[#060D1A] navy-grid-pattern py-20 sm:py-28 text-slate-50 border-t border-[#C9A24B]/15"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Narrative Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 space-y-5"
          >
            <p className="text-xs font-semibold tracking-wide text-[#DFBE6F]">{t.eyebrow}</p>
            <h2
              className={`text-3xl sm:text-4xl font-bold leading-tight text-slate-50 ${
                lang === 'fr' ? 'font-display-fr font-semibold text-4xl sm:text-5xl' : 'font-display-ar'
              }`}
            >
              {t.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300">{t.subtitle}</p>
            <div className="border-t border-white/10 pt-5 text-xs text-slate-400 leading-relaxed">
              {t.demoNote}
            </div>
          </motion.div>

          {/* Form Side */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-7 rounded-xl border border-[#C9A24B]/25 bg-[#0A1628] p-6 sm:p-8"
          >
            {submitted ? (
              <div className="py-6 space-y-5">
                <div className="flex items-center gap-3 text-[#DFBE6F]">
                  <CheckCircle2 className="h-7 w-7 shrink-0" />
                  <h3 className="text-2xl font-bold text-slate-50">{t.successTitle}</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{t.successDesc}</p>
                <div className="rounded-lg border border-[#C9A24B]/30 bg-[#060D1A] p-4 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-400">{t.refLabel}</span>
                  <span className="font-mono-tabular text-lg font-bold text-[#DFBE6F]">
                    {submitted.reference}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onOpenAdminRegistrations}
                    className="rounded-md bg-[#C9A24B] px-5 py-2.5 text-xs font-bold text-[#060D1A] hover:bg-[#DFBE6F] transition-colors cursor-pointer"
                  >
                    {t.goToAdmin}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="rounded-md border border-white/15 px-5 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    {t.newRequest}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.fullName} *</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#C9A24B] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.phone} *</span>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm font-mono-tabular text-slate-100 placeholder:text-slate-500 focus:border-[#C9A24B] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="sm:col-span-2 block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.email}</span>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#C9A24B] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.age}</span>
                    <input
                      type="number"
                      min={10}
                      max={80}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm font-mono-tabular text-slate-100 focus:border-[#C9A24B] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.campus}</span>
                    <select
                      value={campusId}
                      onChange={(e) => setCampusId(e.target.value as CampusId)}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#C9A24B] focus:outline-none"
                    >
                      {db.campuses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name[lang]} — {c.wilaya[lang]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.specialty}</span>
                    <select
                      value={specialtyId}
                      onChange={(e) => setSpecialtyId(e.target.value)}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#C9A24B] focus:outline-none"
                    >
                      {db.specialties.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name[lang]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.module}</span>
                    <select
                      value={selectedModule}
                      onChange={(e) => setSelectedModule(e.target.value)}
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#C9A24B] focus:outline-none"
                    >
                      {(currentSpec?.modules || []).map((m) => (
                        <option key={m.id} value={m.name[lang]}>
                          {m.name[lang]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">{t.schedule}</span>
                    <select
                      value={preferredSchedule}
                      onChange={(e) =>
                        setPreferredSchedule(
                          e.target.value as 'regular' | 'evening' | 'weekend'
                        )
                      }
                      className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#C9A24B] focus:outline-none"
                    >
                      <option value="regular">{t.scheduleRegular}</option>
                      <option value="evening">{t.scheduleEvening}</option>
                      <option value="weekend">{t.scheduleWeekend}</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">{t.notes}</span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#060D1A] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#C9A24B] focus:outline-none resize-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#C9A24B] py-3 text-sm font-bold text-[#060D1A] hover:bg-[#DFBE6F] transition-colors cursor-pointer"
                >
                  {t.submit}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
