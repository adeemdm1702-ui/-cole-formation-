import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { useApp } from '../../data/store';
import { downloadCsv, formatDzd } from '../../utils/format';

export const ReportsView: React.FC = () => {
  const { db, lang, pushToast } = useApp();

  const specFinance = useMemo(() => {
    return db.specialties.map((sp) => {
      const students = db.students.filter((s) => s.specialtyId === sp.id);
      const expected = students.reduce((sum, s) => sum + s.tuitionTotalDzd, 0);
      const collected = db.payments
        .filter((p) => students.some((s) => s.id === p.studentId))
        .reduce((sum, p) => sum + p.amountDzd, 0);
      return {
        name: sp.code,
        fullName: sp.name[lang],
        collected,
        remaining: Math.max(0, expected - collected),
      };
    });
  }, [db, lang]);

  const campusDistribution = useMemo(() => {
    return db.campuses.map((c) => ({
      name: c.name[lang],
      value: db.students.filter((s) => s.campusId === c.id).length,
    }));
  }, [db, lang]);

  const exportStudents = () => {
    downloadCsv(
      'massar_el_ghad_students.csv',
      ['Matricule', 'Nom', 'Telephone', 'Campus', 'Filiere', 'Total_DA', 'Statut'],
      db.students.map((s) => [
        s.matricule,
        s.fullName,
        s.phone,
        db.campuses.find((c) => c.id === s.campusId)?.name[lang] || s.campusId,
        db.specialties.find((sp) => sp.id === s.specialtyId)?.name[lang] || s.specialtyId,
        s.tuitionTotalDzd,
        s.status,
      ])
    );
    pushToast(lang === 'ar' ? 'تم تصدير قائمة الطلبة (CSV).' : 'Export CSV des élèves téléchargé.');
  };

  const exportPayments = () => {
    downloadCsv(
      'massar_el_ghad_payments.csv',
      ['Recu', 'Eleve', 'Montant_DA', 'Methode', 'Date', 'Libelle'],
      db.payments.map((p) => [
        p.receiptNo,
        db.students.find((s) => s.id === p.studentId)?.fullName || p.studentId,
        p.amountDzd,
        p.method,
        p.date,
        p.installmentLabel,
      ])
    );
    pushToast(lang === 'ar' ? 'تم تصدير سجل المدفوعات (CSV).' : 'Export CSV des paiements téléchargé.');
  };

  const exportRegistrations = () => {
    downloadCsv(
      'massar_el_ghad_registrations.csv',
      ['Reference', 'Nom', 'Telephone', 'Campus', 'Filiere', 'Module', 'Statut'],
      db.registrations.map((r) => [
        r.reference,
        r.fullName,
        r.phone,
        db.campuses.find((c) => c.id === r.campusId)?.name[lang] || r.campusId,
        db.specialties.find((sp) => sp.id === r.specialtyId)?.name[lang] || r.specialtyId,
        r.selectedModule,
        r.status,
      ])
    );
    pushToast(lang === 'ar' ? 'تم تصدير طلبات التسجيل (CSV).' : 'Export CSV des inscriptions téléchargé.');
  };

  const PIE_COLORS = ['#0A1628', '#C9A24B'];

  return (
    <div className="space-y-6">
      {/* Export Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#060D1A]">
            {lang === 'ar' ? 'تصدير التقارير (UTF-8 CSV متوافق مع العربية)' : 'Exports CSV (compatibles Excel UTF-8)'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'ar' ? 'بيانات تجريبية مخزنة محلياً.' : 'Données de démonstration locales.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportStudents} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-[#060D1A] hover:border-[#C9A24B] cursor-pointer">
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'الطلبة CSV' : 'Élèves CSV'}</span>
          </button>
          <button type="button" onClick={exportPayments} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-[#060D1A] hover:border-[#C9A24B] cursor-pointer">
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'المدفوعات CSV' : 'Paiements CSV'}</span>
          </button>
          <button type="button" onClick={exportRegistrations} className="inline-flex items-center gap-1.5 rounded-md bg-[#060D1A] px-3 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer">
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'التسجيلات CSV' : 'Inscriptions CSV'}</span>
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-[#060D1A] mb-4">
            {lang === 'ar' ? 'التحصيل المالي مقابل المتبقي حسب التخصص' : 'Encaissé vs Reste par filière'}
          </h3>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={specFinance} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  formatter={(val) => formatDzd(Number(val), lang)}
                  labelFormatter={(l) => specFinance.find((d) => d.name === l)?.fullName || String(l)}
                />
                <Bar dataKey="collected" name={lang === 'ar' ? 'مدفوع' : 'Payé'} fill="#0A1628" radius={[4, 4, 0, 0]} />
                <Bar dataKey="remaining" name={lang === 'ar' ? 'متبقي' : 'Reste'} fill="#C9A24B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-[#060D1A] mb-4">
            {lang === 'ar' ? 'توزيع الطلبة حسب المقر' : 'Répartition par centre'}
          </h3>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={campusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {campusDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {campusDistribution.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-sm inline-block"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-mono-tabular font-bold text-[#060D1A]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
