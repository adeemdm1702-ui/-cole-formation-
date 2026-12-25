import React, { useMemo, useState } from 'react';
import { CheckCircle2, PhoneCall, Trash2, UserCheck, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, translations } from '../../i18n/translations';
import { formatDate } from '../../utils/format';
import type { Payment, Registration } from '../../types';

export const RegistrationsView: React.FC = () => {
  const {
    db,
    lang,
    role,
    updateRegistrationStatus,
    convertRegistrationToStudent,
    deleteRegistration,
    pushToast,
  } = useApp();
  const t = translations[lang].admin.common;
  const canDelete = ROLE_DEFINITIONS[role].canDelete;

  const [statusFilter, setStatusFilter] = useState<'all' | Registration['status']>('all');
  const [converting, setConverting] = useState<Registration | null>(null);
  const [cohortId, setCohortId] = useState(db.cohorts[0]?.id || '');
  const [tuition, setTuition] = useState('25000');
  const [initialPaid, setInitialPaid] = useState('10000');
  const [method, setMethod] = useState<Payment['method']>('cash');

  const filtered = useMemo(() => {
    return db.registrations.filter((r) => statusFilter === 'all' || r.status === statusFilter);
  }, [db.registrations, statusFilter]);

  const statusLabel = (s: Registration['status']) => {
    const map = {
      pending: { ar: 'جديد', fr: 'En attente' },
      contacted: { ar: 'تم الاتصال', fr: 'Contacté' },
      accepted: { ar: 'مقبول / مُحوَّل', fr: 'Accepté / Converti' },
      rejected: { ar: 'مرفوض', fr: 'Refusé' },
    };
    return map[s][lang];
  };

  const openConvert = (reg: Registration) => {
    const sp = db.specialties.find((s) => s.id === reg.specialtyId);
    const matchingCohort =
      db.cohorts.find((c) => c.specialtyId === reg.specialtyId) || db.cohorts[0];
    setCohortId(matchingCohort?.id || '');
    setTuition(String(sp?.demoTuitionDzd || 25000));
    setInitialPaid(String(Math.round((sp?.demoTuitionDzd || 25000) / 2)));
    setConverting(reg);
  };

  const submitConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!converting || !cohortId) return;
    convertRegistrationToStudent(
      converting.id,
      cohortId,
      Number(tuition) || 0,
      Number(initialPaid) || 0,
      method
    );
    setConverting(null);
  };

  return (
    <div className="space-y-5">
      {/* Status segmented filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {(['all', 'pending', 'contacted', 'accepted', 'rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#060D1A] text-[#DFBE6F]'
                  : 'text-slate-700 hover:text-[#060D1A]'
              }`}
            >
              {st === 'all' ? t.all : statusLabel(st)}
            </button>
          ))}
        </div>
        <span className="font-mono-tabular text-xs text-slate-500">
          {filtered.length} {lang === 'ar' ? 'طلب' : 'demandes'}
        </span>
      </div>

      {/* List */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'المرجع' : 'Réf.'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'المترشح' : 'Candidat'}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.specialty}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.campus}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.status}</th>
                <th className="px-4 py-3 text-end font-semibold">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    {t.noData}
                  </td>
                </tr>
              ) : (
                filtered.map((reg) => {
                  const sp = db.specialties.find((s) => s.id === reg.specialtyId);
                  const camp = db.campuses.find((c) => c.id === reg.campusId);
                  return (
                    <tr key={reg.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono-tabular text-slate-500">
                        <div>{reg.reference}</div>
                        <div className="text-[11px] text-slate-400">{formatDate(reg.submittedAt, lang)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#060D1A]">{reg.fullName}</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500" dir="ltr">{reg.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[#060D1A] font-medium">{sp?.name[lang]}</p>
                        <p className="text-[11px] text-slate-500 truncate max-w-[200px]">{reg.selectedModule}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{camp?.name[lang]}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold ${
                            reg.status === 'pending'
                              ? 'text-amber-700'
                              : reg.status === 'accepted'
                                ? 'text-emerald-700'
                                : reg.status === 'contacted'
                                  ? 'text-blue-700'
                                  : 'text-slate-500'
                          }`}
                        >
                          {statusLabel(reg.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {reg.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateRegistrationStatus(reg.id, 'contacted');
                                pushToast(lang === 'ar' ? 'تم تحديث الحالة إلى تم الاتصال.' : 'Marqué comme contacté.', 'info');
                              }}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              <PhoneCall className="h-3 w-3" />
                              <span>{lang === 'ar' ? 'تم الاتصال' : 'Contacté'}</span>
                            </button>
                          )}
                          {reg.status !== 'accepted' && (
                            <button
                              type="button"
                              onClick={() => openConvert(reg)}
                              className="inline-flex items-center gap-1 rounded bg-[#060D1A] px-2.5 py-1 text-[11px] font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
                            >
                              <UserCheck className="h-3 w-3" />
                              <span>{lang === 'ar' ? 'تحويل لطالب' : 'Convertir'}</span>
                            </button>
                          )}
                          {reg.status === 'accepted' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{lang === 'ar' ? 'مدمج' : 'Inscrit'}</span>
                            </span>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => deleteRegistration(reg.id)}
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              title={t.delete}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Convert Registration to Student Modal */}
      {converting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={submitConvert}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#060D1A]">
                  {lang === 'ar' ? 'تحويل الطلب إلى ملف طالب' : 'Convertir en élève'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{converting.fullName}</p>
              </div>
              <button type="button" onClick={() => setConverting(null)} className="text-slate-400 hover:text-[#060D1A] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">{t.cohort}</span>
                <select value={cohortId} onChange={(e) => setCohortId(e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2">
                  {db.cohorts.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">{lang === 'ar' ? 'إجمالي الرسوم (د.ج — Demo)' : 'Frais totaux (DA — Démo)'}</span>
                <input type="number" required value={tuition} onChange={(e) => setTuition(e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono-tabular" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">{lang === 'ar' ? 'دفعة أولية' : 'Acompte initial'}</span>
                  <input type="number" min={0} value={initialPaid} onChange={(e) => setInitialPaid(e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono-tabular" />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">{lang === 'ar' ? 'طريقة الدفع' : 'Mode'}</span>
                  <select value={method} onChange={(e) => setMethod(e.target.value as Payment['method'])} className="w-full rounded-md border border-slate-300 px-3 py-2">
                    <option value="cash">{lang === 'ar' ? 'نقداً' : 'Espèces'}</option>
                    <option value="ccp">CCP</option>
                    <option value="bank_transfer">{lang === 'ar' ? 'تحويل بنكي' : 'Virement'}</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setConverting(null)} className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium cursor-pointer">{t.cancel}</button>
              <button type="submit" className="rounded-md bg-[#C9A24B] px-5 py-2 text-xs font-bold text-[#060D1A] hover:bg-[#DFBE6F] cursor-pointer">
                {lang === 'ar' ? 'تأكيد التحويل' : 'Confirmer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
