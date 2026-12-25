import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, translations } from '../../i18n/translations';
import { formatDzd } from '../../utils/format';
import type { CampusId, Cohort } from '../../types';

export const CohortsView: React.FC = () => {
  const { db, lang, role, addCohort, deleteCohort, pushToast } = useApp();
  const t = translations[lang].admin.common;
  const canDelete = ROLE_DEFINITIONS[role].canDelete;
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    code: '',
    name: '',
    specialtyId: db.specialties[0]?.id || '',
    moduleName: '',
    instructorId: db.instructors[0]?.id || '',
    campusId: 'hussein_dey' as CampusId,
    room: '',
    scheduleAr: '',
    sessionMode: 'regular' as Cohort['sessionMode'],
    startDate: '2027-01-10',
    endDate: '2027-03-25',
    capacity: '18',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addCohort({
      code: form.code.trim() || `GRP-${Math.floor(100 + Math.random() * 899)}`,
      name: form.name.trim(),
      specialtyId: form.specialtyId,
      moduleName: form.moduleName.trim() || 'برنامج تطبيقي',
      instructorId: form.instructorId,
      campusId: form.campusId,
      room: form.room.trim() || 'قاعة 1',
      schedule: { ar: form.scheduleAr.trim() || 'الأحد · الثلاثاء', fr: form.scheduleAr.trim() || 'Dim · Mar' },
      sessionMode: form.sessionMode,
      startDate: form.startDate,
      endDate: form.endDate,
      capacity: Number(form.capacity) || 18,
      status: 'active',
    });
    setShowAdd(false);
    pushToast(lang === 'ar' ? 'تم إنشاء الفوج بنجاح.' : 'Groupe créé avec succès.');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          {db.cohorts.length} {lang === 'ar' ? 'أفواج مسجلة' : 'groupes enregistrés'}
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'فوج جديد' : 'Nouveau groupe'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {db.cohorts.map((c) => {
          const sp = db.specialties.find((s) => s.id === c.specialtyId);
          const camp = db.campuses.find((x) => x.id === c.campusId);
          const inst = db.instructors.find((i) => i.id === c.instructorId);
          const enrolled = db.students.filter((s) => s.cohortId === c.id).length;
          const pct = Math.min(100, Math.round((enrolled / Math.max(1, c.capacity)) * 100));
          return (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#9A7422]">{c.code}</span>
                  <h3 className="text-base font-bold text-[#060D1A] mt-0.5">{c.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{sp?.name[lang]} · {camp?.name[lang]}</p>
                </div>
                {canDelete && (
                  <button type="button" onClick={() => deleteCohort(c.id)} className="text-slate-400 hover:text-red-600 cursor-pointer" title={t.delete}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-3">
                <p><strong>{lang === 'ar' ? 'الأستاذ:' : 'Formateur :'}</strong> {inst?.fullName || '—'}</p>
                <p><strong>{lang === 'ar' ? 'القاعة:' : 'Salle :'}</strong> {c.room}</p>
                <p><strong>{lang === 'ar' ? 'التوقيت:' : 'Horaire :'}</strong> {c.schedule[lang]}</p>
              </div>

              <div className="mt-auto pt-2 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{lang === 'ar' ? 'الطاقة الاستيعابية' : 'Capacité'}</span>
                  <span className="font-mono-tabular font-semibold text-[#060D1A]">{enrolled}/{c.capacity}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-[#C9A24B]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submit} className="w-full max-w-lg rounded-xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#060D1A]">{lang === 'ar' ? 'إنشاء فوج جديد' : 'Nouveau groupe'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1"><span className="font-medium">{lang === 'ar' ? 'اسم الفوج' : 'Nom'} *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <label className="space-y-1"><span className="font-medium">{lang === 'ar' ? 'الرمز' : 'Code'}</span><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="BUR-BM-04" className="w-full rounded border border-slate-300 px-3 py-2 font-mono-tabular" /></label>
              <label className="space-y-1"><span className="font-medium">{t.specialty}</span><select value={form.specialtyId} onChange={(e) => setForm({ ...form, specialtyId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2">{db.specialties.map((s) => <option key={s.id} value={s.id}>{s.name[lang]}</option>)}</select></label>
              <label className="space-y-1"><span className="font-medium">{t.campus}</span><select value={form.campusId} onChange={(e) => setForm({ ...form, campusId: e.target.value as CampusId })} className="w-full rounded border border-slate-300 px-3 py-2">{db.campuses.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}</select></label>
              <label className="space-y-1"><span className="font-medium">{lang === 'ar' ? 'الأستاذ' : 'Formateur'}</span><select value={form.instructorId} onChange={(e) => setForm({ ...form, instructorId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2">{db.instructors.map((i) => <option key={i.id} value={i.id}>{i.fullName}</option>)}</select></label>
              <label className="space-y-1"><span className="font-medium">{lang === 'ar' ? 'الطاقة القصوى' : 'Capacité'}</span><input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 font-mono-tabular" /></label>
              <label className="space-y-1 sm:col-span-2"><span className="font-medium">{lang === 'ar' ? 'الجدول الزمني' : 'Horaire'}</span><input value={form.scheduleAr} onChange={(e) => setForm({ ...form, scheduleAr: e.target.value })} placeholder="الأحد · الثلاثاء (17:00 – 19:00)" className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <label className="space-y-1 sm:col-span-2"><span className="font-medium">{lang === 'ar' ? 'القاعة' : 'Salle'}</span><input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-slate-300 px-4 py-2 text-xs cursor-pointer">{t.cancel}</button>
              <button type="submit" className="rounded bg-[#060D1A] px-5 py-2 text-xs font-semibold text-[#DFBE6F] cursor-pointer">{t.save}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const InstructorsView: React.FC = () => {
  const { db, lang, role, addInstructor, deleteInstructor, pushToast } = useApp();
  const t = translations[lang].admin.common;
  const canDelete = ROLE_DEFINITIONS[role].canDelete;
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    specialtyId: db.specialties[0]?.id || '',
    campusId: 'hussein_dey' as CampusId,
    sessionRateDzd: '4000',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    addInstructor({
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      specialtyId: form.specialtyId,
      campusId: form.campusId,
      bio: { ar: 'مكوّن مسجل (بيانات تجريبية).', fr: 'Formateur enregistré (donnée démo).' },
      status: 'active',
      sessionRateDzd: Number(form.sessionRateDzd) || 3500,
    });
    setShowAdd(false);
    setForm({ ...form, fullName: '', phone: '', email: '' });
    pushToast(lang === 'ar' ? 'تمت إضافة الأستاذ بنجاح.' : 'Formateur ajouté avec succès.');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          {db.instructors.length} {lang === 'ar' ? 'أساتذة ومكوّنين (بيانات تجريبية)' : 'formateurs (données démo)'}
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إضافة أستاذ' : 'Ajouter un formateur'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الأستاذ' : 'Formateur'}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.specialty}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.campus}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.phone}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'سعر الحصة (Demo)' : 'Tarif/séance'}</th>
                <th className="px-4 py-3 text-end font-semibold">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.instructors.map((inst) => {
                const sp = db.specialties.find((s) => s.id === inst.specialtyId);
                const camp = db.campuses.find((c) => c.id === inst.campusId);
                return (
                  <tr key={inst.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#060D1A]">{inst.fullName}</p>
                      <p className="text-[11px] text-slate-500">{inst.bio[lang]}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{sp?.name[lang]}</td>
                    <td className="px-4 py-3 text-slate-600">{camp?.name[lang]}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-600" dir="ltr">{inst.phone}</td>
                    <td className="px-4 py-3 text-end font-mono-tabular font-semibold text-[#060D1A]">
                      {formatDzd(inst.sessionRateDzd, lang)}
                    </td>
                    <td className="px-4 py-3 text-end">
                      {canDelete && (
                        <button type="button" onClick={() => deleteInstructor(inst.id)} className="text-slate-400 hover:text-red-600 cursor-pointer" title={t.delete}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submit} className="w-full max-w-md rounded-xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#060D1A]">{lang === 'ar' ? 'إضافة أستاذ' : 'Ajouter un formateur'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1"><span className="font-medium">{lang === 'ar' ? 'الاسم الكامل' : 'Nom'} *</span><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <label className="block space-y-1"><span className="font-medium">{t.phone}</span><input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 font-mono-tabular" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1"><span className="font-medium">{t.specialty}</span><select value={form.specialtyId} onChange={(e) => setForm({ ...form, specialtyId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2">{db.specialties.map((s) => <option key={s.id} value={s.id}>{s.name[lang]}</option>)}</select></label>
                <label className="block space-y-1"><span className="font-medium">{t.campus}</span><select value={form.campusId} onChange={(e) => setForm({ ...form, campusId: e.target.value as CampusId })} className="w-full rounded border border-slate-300 px-3 py-2">{db.campuses.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}</select></label>
              </div>
              <label className="block space-y-1"><span className="font-medium">{lang === 'ar' ? 'تعويض الحصة (د.ج)' : 'Tarif/séance (DA)'}</span><input type="number" value={form.sessionRateDzd} onChange={(e) => setForm({ ...form, sessionRateDzd: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 font-mono-tabular" /></label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-slate-300 px-4 py-2 text-xs cursor-pointer">{t.cancel}</button>
              <button type="submit" className="rounded bg-[#060D1A] px-5 py-2 text-xs font-semibold text-[#DFBE6F] cursor-pointer">{t.save}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
