import React, { useEffect, useMemo, useState } from 'react';
import { CheckCheck, Save } from 'lucide-react';
import { useApp } from '../../data/store';
import type { AttendanceStatus } from '../../types';

export const AttendanceView: React.FC = () => {
  const { db, lang, saveAttendanceBatch, pushToast } = useApp();
  const [cohortId, setCohortId] = useState(db.cohorts[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [draft, setDraft] = useState<Record<string, { status: AttendanceStatus; note: string }>>({});

  const studentsInCohort = useMemo(
    () => db.students.filter((s) => s.cohortId === cohortId),
    [db.students, cohortId]
  );

  useEffect(() => {
    const next: Record<string, { status: AttendanceStatus; note: string }> = {};
    studentsInCohort.forEach((s) => {
      const existing = db.attendance.find(
        (a) => a.cohortId === cohortId && a.date === date && a.studentId === s.id
      );
      next[s.id] = {
        status: existing?.status || 'present',
        note: existing?.note || '',
      };
    });
    setDraft(next);
  }, [cohortId, date, db.attendance, studentsInCohort]);

  const markAllPresent = () => {
    const next: Record<string, { status: AttendanceStatus; note: string }> = {};
    studentsInCohort.forEach((s) => {
      next[s.id] = { status: 'present', note: draft[s.id]?.note || '' };
    });
    setDraft(next);
  };

  const handleSave = () => {
    const entries = studentsInCohort.map((s) => ({
      studentId: s.id,
      status: draft[s.id]?.status || 'present',
      note: draft[s.id]?.note || '',
    }));
    saveAttendanceBatch(cohortId, date, entries);
    pushToast(
      lang === 'ar' ? `تم حفظ سجل الحضور لتاريخ ${date}.` : `Feuille de présence enregistrée (${date}).`
    );
  };

  const statusOptions: { id: AttendanceStatus; label: string; activeCls: string }[] = [
    { id: 'present', label: lang === 'ar' ? 'حاضر' : 'Présent', activeCls: 'bg-emerald-600 text-white border-emerald-600' },
    { id: 'late', label: lang === 'ar' ? 'متأخر' : 'Retard', activeCls: 'bg-amber-600 text-white border-amber-600' },
    { id: 'absent', label: lang === 'ar' ? 'غائب' : 'Absent', activeCls: 'bg-red-600 text-white border-red-600' },
    { id: 'excused', label: lang === 'ar' ? 'مبرر' : 'Justifié', activeCls: 'bg-slate-700 text-white border-slate-700' },
  ];

  const counts = useMemo(() => {
    const c = { present: 0, late: 0, absent: 0, excused: 0 };
    studentsInCohort.forEach((s) => {
      const st = draft[s.id]?.status || 'present';
      c[st] += 1;
    });
    return c;
  }, [studentsInCohort, draft]);

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={cohortId}
            onChange={(e) => setCohortId(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-[#060D1A]"
          >
            {db.cohorts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-xs font-mono-tabular text-[#060D1A]"
          />
          <div className="text-xs text-slate-600 flex items-center gap-3">
            <span>{lang === 'ar' ? 'حاضر:' : 'P:'} <strong className="font-mono-tabular text-emerald-700">{counts.present}</strong></span>
            <span>{lang === 'ar' ? 'متأخر:' : 'R:'} <strong className="font-mono-tabular text-amber-700">{counts.late}</strong></span>
            <span>{lang === 'ar' ? 'غائب:' : 'A:'} <strong className="font-mono-tabular text-red-700">{counts.absent}</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={markAllPresent}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'تحضير الجميع' : 'Tous présents'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'حفظ الحضور' : 'Enregistrer'}</span>
          </button>
        </div>
      </div>

      {/* Sheet */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطالب' : 'Élève'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'حالة الحضور' : 'Statut'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'ملاحظة' : 'Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentsInCohort.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                    {lang === 'ar' ? 'لا يوجد طلبة في هذا الفوج بعد.' : 'Aucun élève affecté à ce groupe.'}
                  </td>
                </tr>
              ) : (
                studentsInCohort.map((s) => {
                  const row = draft[s.id] || { status: 'present' as AttendanceStatus, note: '' };
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#060D1A]">{s.fullName}</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500">{s.matricule}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex flex-wrap gap-1.5">
                          {statusOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [s.id]: { ...row, status: opt.id },
                                }))
                              }
                              className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                row.status === opt.id
                                  ? opt.activeCls
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          value={row.note}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              [s.id]: { ...row, note: e.target.value },
                            }))
                          }
                          placeholder={lang === 'ar' ? 'مبرر أو ملاحظة...' : 'Remarque...'}
                          className="w-full max-w-xs rounded border border-slate-200 px-2.5 py-1.5 text-xs focus:border-[#C9A24B] focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
