import React, { useMemo, useState } from 'react';
import { Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, translations } from '../../i18n/translations';
import { formatDate, formatDzd } from '../../utils/format';
import type { CampusId, Student } from '../../types';

export const StudentsView: React.FC = () => {
  const { db, lang, role, addStudent, updateStudent, deleteStudent, pushToast } = useApp();
  const t = translations[lang].admin.common;
  const canDelete = ROLE_DEFINITIONS[role].canDelete;

  const [query, setQuery] = useState('');
  const [campusFilter, setCampusFilter] = useState<'all' | CampusId>('all');
  const [specFilter, setSpecFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    age: '21',
    campusId: 'hussein_dey' as CampusId,
    specialtyId: db.specialties[0]?.id || '',
    cohortId: db.cohorts[0]?.id || '',
    tuitionTotalDzd: String(db.specialties[0]?.demoTuitionDzd || 25000),
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.students.filter((s) => {
      if (campusFilter !== 'all' && s.campusId !== campusFilter) return false;
      if (specFilter !== 'all' && s.specialtyId !== specFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.matricule.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
      );
    });
  }, [db.students, query, campusFilter, specFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim()) return;
    addStudent({
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      age: Number(form.age) || 20,
      campusId: form.campusId,
      specialtyId: form.specialtyId,
      cohortId: form.cohortId,
      enrollmentDate: new Date().toISOString().slice(0, 10),
      status: 'active',
      tuitionTotalDzd: Number(form.tuitionTotalDzd) || 0,
      notes: form.notes.trim(),
    });
    setShowAdd(false);
    setForm({ ...form, fullName: '', phone: '', email: '', notes: '' });
    pushToast(lang === 'ar' ? 'تمت إضافة الطالب بنجاح.' : 'Élève ajouté avec succès.');
  };

  const getStudentPaid = (studentId: string) =>
    db.payments.filter((p) => p.studentId === studentId).reduce((acc, p) => acc + p.amountDzd, 0);

  const getStudentAttendanceRate = (studentId: string) => {
    const rows = db.attendance.filter((a) => a.studentId === studentId);
    if (!rows.length) return '—';
    const ok = rows.filter((a) => a.status === 'present' || a.status === 'late').length;
    return `${Math.round((ok / rows.length) * 100)}%`;
  };

  const statusText = (st: Student['status']) => {
    if (st === 'active') return lang === 'ar' ? 'نشط' : 'Actif';
    if (st === 'graduated') return lang === 'ar' ? 'متخرج' : 'Diplômé';
    return lang === 'ar' ? 'موقوف' : 'Suspendu';
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="w-full rounded-md border border-slate-200 bg-white ps-9 pe-3 py-2 text-xs text-[#060D1A] focus:border-[#C9A24B] focus:outline-none"
            />
          </div>
          <select
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value as 'all' | CampusId)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-[#060D1A]"
          >
            <option value="all">{t.campus}: {t.all}</option>
            {db.campuses.map((c) => (
              <option key={c.id} value={c.id}>{c.name[lang]}</option>
            ))}
          </select>
          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-[#060D1A]"
          >
            <option value="all">{t.specialty}: {t.all}</option>
            {db.specialties.map((s) => (
              <option key={s.id} value={s.id}>{s.name[lang]}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إضافة طالب' : 'Ajouter un élève'}</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الرقم' : 'Matricule'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطالب' : 'Élève'}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.specialty}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.campus}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'المدفوع' : 'Payé'}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'المتبقي' : 'Reste'}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.status}</th>
                <th className="px-4 py-3 text-end font-semibold">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    {t.noData}
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const spec = db.specialties.find((x) => x.id === s.specialtyId);
                  const camp = db.campuses.find((x) => x.id === s.campusId);
                  const paid = getStudentPaid(s.id);
                  const rem = Math.max(0, s.tuitionTotalDzd - paid);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono-tabular text-slate-500">{s.matricule}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#060D1A]">{s.fullName}</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500" dir="ltr">{s.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{spec?.name[lang] || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{camp?.name[lang] || '—'}</td>
                      <td className="px-4 py-3 text-end font-mono-tabular font-medium text-emerald-700">
                        {formatDzd(paid, lang)}
                      </td>
                      <td className="px-4 py-3 text-end font-mono-tabular font-medium text-slate-700">
                        {formatDzd(rem, lang)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold ${
                            s.status === 'active'
                              ? 'text-emerald-700'
                              : s.status === 'graduated'
                                ? 'text-[#9A7422]'
                                : 'text-slate-500'
                          }`}
                        >
                          {statusText(s.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="inline-flex items-center justify-center p-1.5 text-slate-500 hover:text-[#060D1A] cursor-pointer"
                          title={lang === 'ar' ? 'عرض الملف' : 'Voir le dossier'}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => {
                              deleteStudent(s.id);
                              pushToast(lang === 'ar' ? 'تم حذف الطالب.' : 'Élève supprimé.', 'info');
                            }}
                            className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            title={t.delete}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#060D1A]">
                {lang === 'ar' ? 'تسجيل طالب جديد' : 'Nouvel élève'}
              </h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-[#060D1A] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'} *</span>
                <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{t.phone} *</span>
                <input required dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono-tabular" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{t.campus}</span>
                <select value={form.campusId} onChange={(e) => setForm({ ...form, campusId: e.target.value as CampusId })} className="w-full rounded-md border border-slate-300 px-3 py-2">
                  {db.campuses.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{t.specialty}</span>
                <select
                  value={form.specialtyId}
                  onChange={(e) => {
                    const sp = db.specialties.find((x) => x.id === e.target.value);
                    setForm({ ...form, specialtyId: e.target.value, tuitionTotalDzd: String(sp?.demoTuitionDzd || 20000) });
                  }}
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                >
                  {db.specialties.map((s) => <option key={s.id} value={s.id}>{s.name[lang]}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{t.cohort}</span>
                <select value={form.cohortId} onChange={(e) => setForm({ ...form, cohortId: e.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2">
                  {db.cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700">{lang === 'ar' ? 'إجمالي الرسوم (Demo)' : 'Total frais (Démo)'}</span>
                <input type="number" value={form.tuitionTotalDzd} onChange={(e) => setForm({ ...form, tuitionTotalDzd: e.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono-tabular" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium cursor-pointer">{t.cancel}</button>
              <button type="submit" className="rounded-md bg-[#060D1A] px-5 py-2 text-xs font-semibold text-[#DFBE6F] cursor-pointer">{t.save}</button>
            </div>
          </form>
        </div>
      )}

      {/* Student Profile Drawer */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono-tabular text-xs text-[#9A7422]">{selectedStudent.matricule}</p>
                <h3 className="text-xl font-bold text-[#060D1A] mt-0.5">{selectedStudent.fullName}</h3>
                <p className="text-xs text-slate-500 mt-1" dir="ltr">{selectedStudent.phone} {selectedStudent.email ? `· ${selectedStudent.email}` : ''}</p>
              </div>
              <button type="button" onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-[#060D1A] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">{lang === 'ar' ? 'نسبة الحضور' : 'Présence'}</p>
                <p className="font-mono-tabular text-lg font-bold text-[#060D1A] mt-1">
                  {getStudentAttendanceRate(selectedStudent.id)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">{lang === 'ar' ? 'المدفوع' : 'Payé'}</p>
                <p className="font-mono-tabular text-sm font-bold text-emerald-700 mt-1.5">
                  {formatDzd(getStudentPaid(selectedStudent.id), lang)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">{lang === 'ar' ? 'المتبقي' : 'Reste'}</p>
                <p className="font-mono-tabular text-sm font-bold text-[#060D1A] mt-1.5">
                  {formatDzd(Math.max(0, selectedStudent.tuitionTotalDzd - getStudentPaid(selectedStudent.id)), lang)}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-700">{t.status}</span>
                <select
                  value={selectedStudent.status}
                  onChange={(e) => {
                    const st = e.target.value as Student['status'];
                    updateStudent(selectedStudent.id, { status: st });
                    setSelectedStudent({ ...selectedStudent, status: st });
                    pushToast(lang === 'ar' ? 'تم تحديث حالة الطالب.' : 'Statut mis à jour.');
                  }}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                >
                  <option value="active">{lang === 'ar' ? 'نشط' : 'Actif'}</option>
                  <option value="graduated">{lang === 'ar' ? 'متخرج' : 'Diplômé'}</option>
                  <option value="paused">{lang === 'ar' ? 'موقوف' : 'Suspendu'}</option>
                </select>
              </label>
              <p className="text-slate-600">
                <strong>{lang === 'ar' ? 'تاريخ التسجيل:' : 'Inscription :'}</strong>{' '}
                {formatDate(selectedStudent.enrollmentDate, lang)}
              </p>
              <p className="text-slate-600">
                <strong>{t.cohort}:</strong>{' '}
                {db.cohorts.find((c) => c.id === selectedStudent.cohortId)?.name || '—'}
              </p>
              {selectedStudent.notes && (
                <p className="rounded-md bg-slate-50 p-3 text-slate-600">{selectedStudent.notes}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
