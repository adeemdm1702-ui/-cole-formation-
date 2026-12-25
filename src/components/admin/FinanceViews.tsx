import React, { useMemo, useState } from 'react';
import { Plus, Printer, Trash2, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, SCHOOL_LOGO_SRC, SCHOOL_PHONES, translations } from '../../i18n/translations';
import { formatDate, formatDzd } from '../../utils/format';
import type { Invoice, Payment } from '../../types';

export const PaymentsView: React.FC = () => {
  const { db, lang, role, addPayment, deletePayment, pushToast } = useApp();
  const t = translations[lang].admin.common;
  const canDelete = ROLE_DEFINITIONS[role].canDelete;
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    studentId: db.students[0]?.id || '',
    amountDzd: '10000',
    method: 'cash' as Payment['method'],
    installmentLabel: lang === 'ar' ? 'قسط ثاني' : '2ème tranche',
    note: '',
  });

  const totalCollected = useMemo(
    () => db.payments.reduce((acc, p) => acc + p.amountDzd, 0),
    [db.payments]
  );

  const methodLabel = (m: Payment['method']) => {
    const map = {
      cash: { ar: 'نقداً', fr: 'Espèces' },
      ccp: { ar: 'CCP / بريدي', fr: 'CCP' },
      bank_transfer: { ar: 'تحويل بنكي', fr: 'Virement' },
      installment: { ar: 'قسط', fr: 'Tranche' },
    };
    return map[m][lang];
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = db.students.find((s) => s.id === form.studentId);
    if (!stu) return;
    addPayment({
      studentId: stu.id,
      cohortId: stu.cohortId,
      amountDzd: Number(form.amountDzd) || 0,
      method: form.method,
      date: new Date().toISOString().slice(0, 10),
      installmentLabel: form.installmentLabel.trim() || 'دفعة',
      note: form.note.trim(),
    });
    setShowAdd(false);
    setForm({ ...form, note: '' });
    pushToast(lang === 'ar' ? 'تم تسجيل الدفعة وتحديث رصيد الفاتورة.' : 'Paiement enregistré et facture mise à jour.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <p className="text-xs text-slate-500">{lang === 'ar' ? 'إجمالي المدفوعات المسجلة (Demo)' : 'Total encaissé (Démo)'}</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#060D1A]">{formatDzd(totalCollected, lang)}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'تسجيل دفعة جديدة' : 'Enregistrer un paiement'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الوصل' : 'Reçu'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطالب' : 'Élève'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'البيان' : 'Libellé'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطريقة' : 'Mode'}</th>
                <th className="px-4 py-3 text-start font-semibold">{t.date}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'المبلغ' : 'Montant'}</th>
                <th className="px-4 py-3 text-end font-semibold">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.payments.map((p) => {
                const stu = db.students.find((s) => s.id === p.studentId);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono-tabular text-slate-500">{p.receiptNo}</td>
                    <td className="px-4 py-3 font-semibold text-[#060D1A]">{stu?.fullName || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{p.installmentLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{methodLabel(p.method)}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-500">{formatDate(p.date, lang)}</td>
                    <td className="px-4 py-3 text-end font-mono-tabular font-bold text-emerald-700">
                      {formatDzd(p.amountDzd, lang)}
                    </td>
                    <td className="px-4 py-3 text-end">
                      {canDelete && (
                        <button type="button" onClick={() => deletePayment(p.id)} className="text-slate-400 hover:text-red-600 cursor-pointer">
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
              <h3 className="text-base font-bold text-[#060D1A]">{lang === 'ar' ? 'تسجيل دفعة' : 'Nouveau paiement'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'الطالب' : 'Élève'}</span>
                <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2">
                  {db.students.map((s) => <option key={s.id} value={s.id}>{s.matricule} — {s.fullName}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium">{lang === 'ar' ? 'المبلغ (د.ج)' : 'Montant (DA)'}</span>
                  <input type="number" required min={100} value={form.amountDzd} onChange={(e) => setForm({ ...form, amountDzd: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 font-mono-tabular" />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium">{lang === 'ar' ? 'الطريقة' : 'Mode'}</span>
                  <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Payment['method'] })} className="w-full rounded border border-slate-300 px-3 py-2">
                    <option value="cash">{lang === 'ar' ? 'نقداً' : 'Espèces'}</option>
                    <option value="ccp">CCP</option>
                    <option value="bank_transfer">{lang === 'ar' ? 'تحويل بنكي' : 'Virement'}</option>
                    <option value="installment">{lang === 'ar' ? 'قسط' : 'Tranche'}</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium">{lang === 'ar' ? 'تسمية القسط' : 'Libellé'}</span>
                <input value={form.installmentLabel} onChange={(e) => setForm({ ...form, installmentLabel: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" />
              </label>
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

export const InvoicesView: React.FC = () => {
  const { db, lang } = useApp();
  const [preview, setPreview] = useState<Invoice | null>(null);

  const statusText = (s: Invoice['status']) => {
    if (s === 'paid') return lang === 'ar' ? 'مدفوعة' : 'Payée';
    if (s === 'partial') return lang === 'ar' ? 'مدفوعة جزئياً' : 'Partielle';
    return lang === 'ar' ? 'غير مدفوعة' : 'Impayée';
  };

  const previewStudent = preview ? db.students.find((s) => s.id === preview.studentId) : null;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'رقم الفاتورة' : 'N° Facture'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطالب' : 'Élève'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'البيان' : 'Désignation'}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'المدفوع' : 'Payé'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
                <th className="px-4 py-3 text-end font-semibold">{lang === 'ar' ? 'طباعة' : 'Imprimer'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.invoices.map((inv) => {
                const stu = db.students.find((s) => s.id === inv.studentId);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono-tabular text-slate-600 font-semibold">{inv.invoiceNo}</td>
                    <td className="px-4 py-3 font-semibold text-[#060D1A]">{stu?.fullName || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{inv.description}</td>
                    <td className="px-4 py-3 text-end font-mono-tabular">{formatDzd(inv.amountDzd, lang)}</td>
                    <td className="px-4 py-3 text-end font-mono-tabular text-emerald-700 font-medium">{formatDzd(inv.paidDzd, lang)}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${inv.status === 'paid' ? 'text-emerald-700' : inv.status === 'partial' ? 'text-amber-700' : 'text-red-700'}`}>
                        {statusText(inv.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => setPreview(inv)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-[#060D1A] hover:border-[#C9A24B] cursor-pointer"
                      >
                        <Printer className="h-3 w-3" />
                        <span>{lang === 'ar' ? 'معاينة' : 'Aperçu'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Invoice Preview */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 print-only-container">
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between bg-[#060D1A] px-6 py-4 text-slate-100 no-print">
              <span className="font-mono-tabular text-xs font-semibold text-[#DFBE6F]">{preview.invoiceNo}</span>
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

            <div className="p-8 space-y-6 text-[#060D1A]">
              <div className="flex items-start justify-between gap-4 border-b-2 border-[#C9A24B] pb-5">
                <div className="flex items-center gap-4">
                  <img src={SCHOOL_LOGO_SRC} alt="Massar El Ghad" className="h-16 w-16 rounded-md object-cover border border-[#C9A24B]/40" />
                  <div>
                    <h2 className="text-lg font-bold">مدرسة مسار الغد للتدريب والتكوين</h2>
                    <p className="text-xs text-slate-600">ÉCOLE MASSAR EL GHAD LITAKWINE WA TADRIB</p>
                    <p className="text-[11px] text-slate-500 mt-1" dir="ltr">{SCHOOL_PHONES.slice(0, 2).join(' · ')}</p>
                  </div>
                </div>
                <div className="text-end">
                  <p className="text-xs text-slate-500">{lang === 'ar' ? 'فاتورة / وصل تجريبي' : 'Facture / Reçu (Démo)'}</p>
                  <p className="font-mono-tabular text-base font-bold mt-1">{preview.invoiceNo}</p>
                  <p className="font-mono-tabular text-xs text-slate-500">{preview.issueDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">{lang === 'ar' ? 'المستفيد:' : 'Client / Élève :'}</p>
                  <p className="font-bold text-sm mt-1">{previewStudent?.fullName || '—'}</p>
                  <p className="font-mono-tabular text-slate-600">{previewStudent?.matricule}</p>
                  <p className="font-mono-tabular text-slate-600" dir="ltr">{previewStudent?.phone}</p>
                </div>
                <div className="text-end">
                  <p className="text-slate-500">{lang === 'ar' ? 'المقر:' : 'Centre :'}</p>
                  <p className="font-semibold mt-1">
                    {db.campuses.find((c) => c.id === previewStudent?.campusId)?.name[lang] || 'حسين داي — الجزائر العاصمة'}
                  </p>
                </div>
              </div>

              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3 text-start">{lang === 'ar' ? 'البيان' : 'Désignation'}</th>
                    <th className="p-3 text-end">{lang === 'ar' ? 'المبلغ' : 'Montant'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td className="p-3 font-medium">{preview.description}</td>
                    <td className="p-3 text-end font-mono-tabular font-bold">{formatDzd(preview.amountDzd, lang)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{lang === 'ar' ? 'المبلغ المدفوع:' : 'Montant payé :'}</span>
                    <span className="font-mono-tabular font-semibold text-emerald-700">{formatDzd(preview.paidDzd, lang)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold">
                    <span>{lang === 'ar' ? 'المتبقي:' : 'Reste à payer :'}</span>
                    <span className="font-mono-tabular">{formatDzd(Math.max(0, preview.amountDzd - preview.paidDzd), lang)}</span>
                  </div>
                </div>
              </div>

              <p className="border-t border-slate-100 pt-4 text-[10px] text-slate-500 text-center">
                {lang === 'ar'
                  ? 'نسخة تجريبية (Demo Mode) صادرة عبر المنصة المحلية لمدرسة مسار الغد — لا تمثل فاتورة ضريبية رسمية.'
                  : 'Document de démonstration (Mode Démo) généré localement — ne constitue pas une facture fiscale officielle.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
