import React, { useState } from 'react';
import { Award, Plus, Printer, Trash2, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, SCHOOL_LOGO_SRC, translations } from '../../i18n/translations';
import { formatDate } from '../../utils/format';
import type { Certificate } from '../../types';

export const CertificatesView: React.FC = () => {
  const { db, lang, role, issueCertificate, deleteCertificate, pushToast } = useApp();
  const canDelete = ROLE_DEFINITIONS[role].canDelete;
  const [showAdd, setShowAdd] = useState(false);
  const [preview, setPreview] = useState<Certificate | null>(null);

  const [form, setForm] = useState({
    studentId: db.students[0]?.id || '',
    type: 'participation' as Certificate['type'],
    moduleTitle: '',
    cohortPeriod: lang === 'ar' ? 'ديسمبر 2026' : 'Décembre 2026',
  });

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = db.students.find((s) => s.id === form.studentId);
    if (!stu) return;
    const sp = db.specialties.find((x) => x.id === stu.specialtyId);
    const cert = issueCertificate({
      studentId: stu.id,
      specialtyId: stu.specialtyId,
      campusId: stu.campusId,
      moduleTitle: form.moduleTitle.trim() || sp?.name[lang] || '',
      issueDate: new Date().toISOString().slice(0, 10),
      type: form.type,
      cohortPeriod: form.cohortPeriod.trim(),
    });
    setShowAdd(false);
    setPreview(cert);
    pushToast(lang === 'ar' ? 'تم إصدار الشهادة التجريبية بنجاح.' : 'Certificat démo généré.');
  };

  const previewStu = preview ? db.students.find((s) => s.id === preview.studentId) : null;
  const previewCampus = preview ? db.campuses.find((c) => c.id === preview.campusId) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 max-w-2xl">
          {lang === 'ar'
            ? 'نماذج شهادات مشاركة وتكوين داخلية (Demo Mode) — خالية من أي أرقام اعتماد رسمية غير مؤكدة.'
            : 'Modèles internes d’attestations de participation (Mode Démo) — sans numéro d’agrément fictif.'}
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إصدار شهادة' : 'Générer un certificat'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.certificates.map((cert) => {
          const stu = db.students.find((s) => s.id === cert.studentId);
          return (
            <div key={cert.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#060D1A] text-[#DFBE6F]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[11px] text-[#9A7422] font-semibold">
                      {cert.certificateNo}
                    </p>
                    <h3 className="text-base font-bold text-[#060D1A]">{stu?.fullName || '—'}</h3>
                  </div>
                </div>
                {canDelete && (
                  <button type="button" onClick={() => deleteCertificate(cert.id)} className="text-slate-400 hover:text-red-600 cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600">{cert.moduleTitle}</p>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-500">{cert.cohortPeriod} · {formatDate(cert.issueDate, lang)}</span>
                <button
                  type="button"
                  onClick={() => setPreview(cert)}
                  className="inline-flex items-center gap-1 font-semibold text-[#060D1A] hover:text-[#9A7422] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'معاينة وطباعة' : 'Aperçu / Imprimer'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Certificate Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleIssue} className="w-full max-w-md rounded-xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#060D1A]">{lang === 'ar' ? 'إصدار شهادة جديدة' : 'Nouveau certificat'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'الطالب' : 'Élève'}</span>
                <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2">
                  {db.students.map((s) => <option key={s.id} value={s.id}>{s.matricule} — {s.fullName}</option>)}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'نوع الشهادة' : 'Type'}</span>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Certificate['type'] })} className="w-full rounded border border-slate-300 px-3 py-2">
                  <option value="participation">{lang === 'ar' ? 'شهادة مشاركة' : 'Attestation de participation'}</option>
                  <option value="training_completion">{lang === 'ar' ? 'شهادة إتمام دورة تدريبية' : 'Attestation de fin de formation'}</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'عنوان الدورة / التخصص' : 'Intitulé de la formation'}</span>
                <input value={form.moduleTitle} onChange={(e) => setForm({ ...form, moduleTitle: e.target.value })} placeholder="Ex: Bureautique & Informatique" className="w-full rounded border border-slate-300 px-3 py-2" />
              </label>
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'فترة الدورة' : 'Période'}</span>
                <input value={form.cohortPeriod} onChange={(e) => setForm({ ...form, cohortPeriod: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-slate-300 px-4 py-2 text-xs cursor-pointer">{translations[lang].admin.common.cancel}</button>
              <button type="submit" className="rounded bg-[#060D1A] px-5 py-2 text-xs font-semibold text-[#DFBE6F] cursor-pointer">{lang === 'ar' ? 'إصدار ومعاينة' : 'Générer'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Prestige Certificate Preview */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 print-only-container">
          <div className="w-full max-w-3xl rounded-xl bg-white overflow-hidden">
            <div className="flex items-center justify-between bg-[#060D1A] px-5 py-3 text-slate-100 no-print">
              <span className="font-mono-tabular text-xs text-[#DFBE6F]">{preview.certificateNo}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded bg-[#C9A24B] px-3 py-1.5 text-xs font-bold text-[#060D1A] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{translations[lang].admin.common.print}</span>
                </button>
                <button type="button" onClick={() => setPreview(null)} className="text-slate-300 hover:text-white cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-10 bg-[#FFFCF5]">
              <div className="border-2 border-[#C9A24B] p-2">
                <div className="border border-[#0A1628]/25 p-8 text-center space-y-5 text-[#060D1A]">
                  <img
                    src={SCHOOL_LOGO_SRC}
                    alt="Massar El Ghad"
                    className="mx-auto h-20 w-20 rounded-md object-cover border border-[#C9A24B]/50"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-wider text-[#9A7422]">
                      ÉCOLE MASSAR EL GHAD LITAKWINE WA TADRIB
                    </p>
                    <h2 className="font-display-ar text-3xl sm:text-4xl font-bold text-[#060D1A]">
                      {preview.type === 'participation'
                        ? lang === 'ar' ? 'شهادة مشاركة' : 'Attestation de Participation'
                        : lang === 'ar' ? 'شهادة إتمام دورة تكوينية' : 'Attestation de Formation'}
                    </h2>
                  </div>

                  <p className="text-xs text-slate-600">
                    {lang === 'ar'
                      ? 'تشهد إدارة مدرسة مسار الغد للتدريب والتكوين أن السيد(ة):'
                      : "La direction de l'ÉCOLE MASSAR EL GHAD atteste que M. / Mme :"}
                  </p>

                  <p className="font-display-ar text-3xl sm:text-4xl font-bold text-[#0A1628] border-b border-[#C9A24B]/50 pb-2 inline-block px-8">
                    {previewStu?.fullName || '—'}
                  </p>

                  <div className="space-y-1 text-sm text-slate-700 max-w-xl mx-auto">
                    <p>
                      {lang === 'ar'
                        ? 'قد أتمّ(ت) بنجاح المشاركة والتطبيق في الدورة التكوينية:'
                        : 'A suivi avec assiduité la session de formation intitulée :'}
                    </p>
                    <p className="font-bold text-base text-[#060D1A]">{preview.moduleTitle}</p>
                    <p className="text-xs text-slate-500 pt-1">
                      {preview.cohortPeriod} · {previewCampus?.name[lang]}
                    </p>
                  </div>

                  <div className="pt-6 flex items-end justify-between text-xs text-slate-600 border-t border-slate-200">
                    <div className="text-start">
                      <p className="font-mono-tabular text-[11px] text-slate-500">{preview.certificateNo}</p>
                      <p>{formatDate(preview.issueDate, lang)}</p>
                    </div>
                    <div className="text-end">
                      <p className="font-semibold text-[#060D1A]">
                        {lang === 'ar' ? 'إدارة مدرسة مسار الغد' : 'La Direction'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {lang === 'ar' ? '(نموذج Demo للعرض فقط)' : '(Modèle Démo)'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
