import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpLeft, ArrowUpRight, Calendar, CreditCard, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../data/store';
import { formatDate, formatDzd } from '../../utils/format';
import type { AdminModule } from '../../types';

interface OverviewViewProps {
  onNavigate: (module: AdminModule) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const { db, lang } = useApp();
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const stats = useMemo(() => {
    const activeStudents = db.students.filter((s) => s.status === 'active').length;
    const pendingRegs = db.registrations.filter((r) => r.status === 'pending').length;
    const totalCollected = db.payments.reduce((sum, p) => sum + p.amountDzd, 0);
    const totalExpected = db.students.reduce((sum, s) => sum + s.tuitionTotalDzd, 0);
    const presentOrLate = db.attendance.filter(
      (a) => a.status === 'present' || a.status === 'late'
    ).length;
    const attendanceRate = db.attendance.length
      ? Math.round((presentOrLate / db.attendance.length) * 100)
      : 0;
    return {
      activeStudents,
      totalStudents: db.students.length,
      pendingRegs,
      totalCollected,
      outstanding: Math.max(0, totalExpected - totalCollected),
      attendanceRate,
    };
  }, [db]);

  const bySpecialtyData = useMemo(() => {
    return db.specialties.map((sp) => ({
      name: sp.code,
      fullName: sp.name[lang],
      students: db.students.filter((s) => s.specialtyId === sp.id).length,
      revenue: db.payments
        .filter((p) => {
          const stu = db.students.find((s) => s.id === p.studentId);
          return stu?.specialtyId === sp.id;
        })
        .reduce((acc, p) => acc + p.amountDzd, 0),
    }));
  }, [db, lang]);

  const monthlyFlow = useMemo(() => {
    return [
      { month: lang === 'ar' ? 'سبتمبر' : 'Sept', collected: 54000, enrolled: 3 },
      { month: lang === 'ar' ? 'أكتوبر' : 'Oct', collected: 72000, enrolled: 5 },
      { month: lang === 'ar' ? 'نوفمبر' : 'Nov', collected: 98000, enrolled: 6 },
      {
        month: lang === 'ar' ? 'ديسمبر' : 'Déc',
        collected: Math.max(115000, stats.totalCollected),
        enrolled: db.students.length,
      },
    ];
  }, [lang, stats.totalCollected, db.students.length]);

  const recentPending = db.registrations.filter((r) => r.status === 'pending').slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Grid (Single Elevation, Tabular Numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: lang === 'ar' ? 'الطلبة المسجلون (Demo)' : 'Élèves inscrits (Démo)',
            value: String(stats.totalStudents),
            sub:
              lang === 'ar'
                ? `${stats.activeStudents} نشط حالياً`
                : `${stats.activeStudents} actifs`,
            icon: Users,
            target: 'students' as AdminModule,
          },
          {
            label: lang === 'ar' ? 'طلبات بانتظار المعالجة' : 'Inscriptions en attente',
            value: String(stats.pendingRegs),
            sub:
              lang === 'ar'
                ? 'من الموقع والهاتف'
                : 'Site web & téléphone',
            icon: UserPlus,
            target: 'registrations' as AdminModule,
          },
          {
            label: lang === 'ar' ? 'المداخيل المحصّلة (Demo)' : 'Encaissements (Démo)',
            value: formatDzd(stats.totalCollected, lang),
            sub:
              lang === 'ar'
                ? `متبقي: ${formatDzd(stats.outstanding, lang)}`
                : `Reste : ${formatDzd(stats.outstanding, lang)}`,
            icon: CreditCard,
            target: 'payments' as AdminModule,
          },
          {
            label: lang === 'ar' ? 'نسبة الحضور المسجلة' : 'Taux de présence',
            value: `${stats.attendanceRate}%`,
            sub:
              lang === 'ar'
                ? `${db.cohorts.filter((c) => c.status === 'active').length} أفواج نشطة`
                : `${db.cohorts.filter((c) => c.status === 'active').length} groupes actifs`,
            icon: Calendar,
            target: 'attendance' as AdminModule,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="text-start rounded-xl border border-slate-200 bg-white p-5 hover:border-[#C9A24B] transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#9A7422]" />
              </div>
              <p className="mt-3 font-mono-tabular text-2xl font-bold text-[#060D1A]">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#060D1A]">
                {lang === 'ar' ? 'تطور التحصيل المالي (بيانات تجريبية)' : 'Évolution des encaissements (Démo)'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'ar' ? 'الربع الأخير من سنة 2026' : 'Dernier trimestre 2026'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7422] hover:text-[#060D1A] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{lang === 'ar' ? 'التقارير' : 'Rapports'}</span>
              <ArrowIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyFlow} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A24B" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C9A24B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  formatter={(val) => [formatDzd(Number(val), lang), lang === 'ar' ? 'المحصل' : 'Encaissé']}
                  contentStyle={{ borderRadius: 8, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="#0A1628"
                  strokeWidth={2}
                  fill="url(#goldFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#060D1A]">
              {lang === 'ar' ? 'توزيع الطلبة حسب التخصص' : 'Répartition par filière'}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === 'ar' ? 'مقارنة بين المسارات الخمسة' : 'Comparaison des 5 parcours'}
            </p>
          </div>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bySpecialtyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  labelFormatter={(label) => {
                    const f = bySpecialtyData.find((d) => d.name === label);
                    return f ? f.fullName : String(label);
                  }}
                  contentStyle={{ borderRadius: 8, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="students" fill="#C9A24B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Pending Registrations + Active Cohorts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#060D1A]">
              {lang === 'ar' ? 'أحدث طلبات التسجيل الجديدة' : 'Dernières pré-inscriptions'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('registrations')}
              className="text-xs font-semibold text-[#9A7422] hover:text-[#060D1A] cursor-pointer"
            >
              {lang === 'ar' ? 'عرض الكل' : 'Tout voir'}
            </button>
          </div>
          {recentPending.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              {lang === 'ar' ? 'لا توجد طلبات معلقة حالياً.' : 'Aucune demande en attente.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الاسم' : 'Nom'}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'التخصص' : 'Filière'}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'المقر' : 'Centre'}</th>
                    <th className="px-5 py-2.5 text-end font-semibold">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPending.map((reg) => {
                    const spec = db.specialties.find((s) => s.id === reg.specialtyId);
                    const camp = db.campuses.find((c) => c.id === reg.campusId);
                    return (
                      <tr
                        key={reg.id}
                        onClick={() => onNavigate('registrations')}
                        className="hover:bg-slate-50 cursor-pointer"
                      >
                        <td className="px-5 py-3 font-semibold text-[#060D1A]">{reg.fullName}</td>
                        <td className="px-3 py-3 text-slate-600">{spec?.name[lang] || reg.selectedModule}</td>
                        <td className="px-3 py-3 text-slate-600">{camp?.name[lang]}</td>
                        <td className="px-5 py-3 text-end font-mono-tabular text-slate-500">
                          {formatDate(reg.submittedAt, lang)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#060D1A]">
              {lang === 'ar' ? 'الأفواج النشطة' : 'Groupes actifs'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('cohorts')}
              className="text-xs font-semibold text-[#9A7422] hover:text-[#060D1A] cursor-pointer"
            >
              {lang === 'ar' ? 'إدارة الأفواج' : 'Gérer'}
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {db.cohorts.slice(0, 4).map((c) => {
              const count = db.students.filter((s) => s.cohortId === c.id).length;
              const pct = Math.min(100, Math.round((count / Math.max(1, c.capacity)) * 100));
              return (
                <div key={c.id} className="px-5 py-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#060D1A] truncate">{c.name}</span>
                    <span className="font-mono-tabular text-slate-500 shrink-0">
                      {count}/{c.capacity}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-[#C9A24B]" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{c.schedule[lang]}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
