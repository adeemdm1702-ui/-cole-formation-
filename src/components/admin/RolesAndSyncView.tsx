import React, { useRef } from 'react';
import {
  Check,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Shield,
  Upload,
} from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS } from '../../i18n/translations';
import { downloadJson, formatDate } from '../../utils/format';
import type { AppDatabase, RoleId } from '../../types';

export const RolesAndSyncView: React.FC = () => {
  const {
    db,
    lang,
    role,
    setRole,
    isOnline,
    pendingSyncCount,
    syncNow,
    resetDemoData,
    importDatabase,
    pushToast,
  } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppDatabase;
      const ok = importDatabase(parsed);
      if (!ok) {
        pushToast(
          lang === 'ar' ? 'ملف النسخة الاحتياطية غير صالح.' : 'Fichier de sauvegarde invalide.',
          'warning'
        );
      }
    } catch {
      pushToast(
        lang === 'ar' ? 'تعذّرت قراءة ملف JSON.' : 'Impossible de lire le fichier JSON.',
        'warning'
      );
    }
    e.target.value = '';
  };

  const rolesList = Object.values(ROLE_DEFINITIONS);

  return (
    <div className="space-y-6">
      {/* RBAC Role Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#9A7422]" />
          <h3 className="text-sm font-bold text-[#060D1A]">
            {lang === 'ar' ? 'تبديل الدور لاختبار الصلاحيات (RBAC Demo)' : 'Tester les rôles et permissions (RBAC)'}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {rolesList.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRole(r.id as RoleId);
                  pushToast(
                    lang === 'ar' ? `تم التبديل إلى دور: ${r.label.ar}` : `Rôle actif : ${r.label.fr}`,
                    'info'
                  );
                }}
                className={`text-start rounded-lg border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C9A24B] bg-[#060D1A] text-slate-50'
                    : 'border-slate-200 bg-slate-50/70 text-[#0A1628] hover:border-[#C9A24B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{r.label[lang]}</span>
                  {active && <Check className="h-4 w-4 text-[#DFBE6F]" />}
                </div>
                <p className={`mt-1.5 text-xs leading-relaxed ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                  {r.description[lang]}
                </p>
                <p className={`mt-2.5 font-mono-tabular text-[11px] ${active ? 'text-[#DFBE6F]' : 'text-slate-500'}`}>
                  {r.modules.length} {lang === 'ar' ? 'وحدات متاحة' : 'modules autorisés'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Offline-First & Sync Architecture Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#9A7422]" />
            <h3 className="text-sm font-bold text-[#060D1A]">
              {lang === 'ar' ? 'العمل دون إنترنت والمزامنة المستقبلية' : 'Offline-First & synchronisation'}
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            {lang === 'ar'
              ? 'صُممت هذه المنصة بطبقة تخزين محلية وقائمة تغييرات (Sync Queue) جاهزة للترقية إلى تطبيق هاتف (Capacitor) وبرنامج سطح مكتب (Tauri / Electron) مع قاعدة SQLite ومزامنة سحابية عند توفر الإنترنت.'
              : "Cette architecture inclut un stockage local et une file de synchronisation (Sync Queue) prêts pour évoluer vers mobile (Capacitor) et desktop (Tauri/Electron) avec SQLite et synchronisation cloud."}
          </p>
          <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1.5 border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">{lang === 'ar' ? 'حالة الاتصال:' : 'Réseau :'}</span>
              <span className={`font-semibold ${isOnline ? 'text-emerald-700' : 'text-amber-700'}`}>
                {isOnline ? (lang === 'ar' ? 'متصل' : 'En ligne') : (lang === 'ar' ? 'دون إنترنت' : 'Hors ligne')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{lang === 'ar' ? 'بانتظار المزامنة:' : 'En file :'}</span>
              <span className="font-mono-tabular font-bold text-[#060D1A]">{pendingSyncCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{lang === 'ar' ? 'آخر مزامنة:' : 'Dernière synchro :'}</span>
              <span className="font-mono-tabular text-slate-700">{db.lastSyncedAt ? formatDate(db.lastSyncedAt, lang) : '—'}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={syncNow}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#060D1A] px-3.5 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'مزامنة القائمة الآن' : 'Synchroniser'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadJson('massar_el_ghad_backup.json', db)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'تصدير JSON' : 'Sauvegarde JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'استيراد' : 'Importer'}</span>
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إعادة تعيين Demo' : 'Réinitialiser Démo'}</span>
            </button>
          </div>
        </div>

        {/* Sync Queue Log */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#060D1A]">
              {lang === 'ar' ? 'سجل قائمة التغييرات المحلية (Sync Queue)' : 'Journal local des opérations'}
            </h3>
            <span className="font-mono-tabular text-xs text-slate-500">{db.syncQueue.length}</span>
          </div>
          {db.syncQueue.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              {lang === 'ar'
                ? 'لا توجد تغييرات بعد — جرّب إضافة طالب أو تسجيل حضور أو إرسال طلب من الموقع لمشاهدته هنا.'
                : 'Aucune modification locale récente. Ajoutez un élève ou une présence pour tester la file.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {db.syncQueue.map((item) => (
                <div key={item.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[#060D1A] truncate">
                      {item.entity} · {item.action} — {item.label}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-slate-400">
                      {formatDate(item.timestamp, lang)}
                    </p>
                  </div>
                  <span
                    className={`font-semibold whitespace-nowrap shrink-0 ${
                      item.status === 'synced' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {item.status === 'synced'
                      ? lang === 'ar' ? 'متزامن' : 'Synchronisé'
                      : lang === 'ar' ? 'معلّق' : 'En attente'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
