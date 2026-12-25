import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Megaphone,
  Menu,
  RefreshCw,
  Shield,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, SCHOOL_LOGO_SRC, translations } from '../../i18n/translations';
import type { AdminModule, RoleId } from '../../types';
import { PWAInstallButton } from '../shared/PWAControls';
import { OverviewView } from './OverviewView';
import { StudentsView } from './StudentsView';
import { RegistrationsView } from './RegistrationsView';
import { SpecialtiesView } from './SpecialtiesView';
import { CohortsView, InstructorsView } from './CohortsAndInstructorsViews';
import { AttendanceView } from './AttendanceView';
import { InvoicesView, PaymentsView } from './FinanceViews';
import { CertificatesView } from './CertificatesView';
import { ReportsView } from './ReportsView';
import { AnnouncementsView } from './AnnouncementsView';
import { RolesAndSyncView } from './RolesAndSyncView';

interface AdminShellProps {
  initialModule?: AdminModule;
  onExitToSite: () => void;
}

const MODULE_ICONS: Record<AdminModule, React.FC<{ className?: string }>> = {
  overview: LayoutDashboard,
  students: Users,
  registrations: UserPlus,
  specialties: BookOpen,
  cohorts: Layers,
  instructors: GraduationCap,
  attendance: CalendarCheck,
  payments: CreditCard,
  invoices: FileText,
  certificates: Award,
  reports: BarChart3,
  announcements: Megaphone,
  roles: Shield,
};

export const AdminShell: React.FC<AdminShellProps> = ({
  initialModule = 'overview',
  onExitToSite,
}) => {
  const { db, lang, setLang, role, setRole, pendingSyncCount, syncNow } = useApp();
  const t = translations[lang].admin;
  const roleDef = ROLE_DEFINITIONS[role];

  const [activeModule, setActiveModule] = useState<AdminModule>(initialModule);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If role changes and current module isn't permitted, fall back to first allowed module
  useEffect(() => {
    if (!roleDef.modules.includes(activeModule)) {
      setActiveModule(roleDef.modules[0] || 'overview');
    }
  }, [roleDef, activeModule]);

  const pendingRegCount = db.registrations.filter((r) => r.status === 'pending').length;

  const renderContent = () => {
    switch (activeModule) {
      case 'overview':
        return <OverviewView onNavigate={setActiveModule} />;
      case 'students':
        return <StudentsView />;
      case 'registrations':
        return <RegistrationsView />;
      case 'specialties':
        return <SpecialtiesView />;
      case 'cohorts':
        return <CohortsView />;
      case 'instructors':
        return <InstructorsView />;
      case 'attendance':
        return <AttendanceView />;
      case 'payments':
        return <PaymentsView />;
      case 'invoices':
        return <InvoicesView />;
      case 'certificates':
        return <CertificatesView />;
      case 'reports':
        return <ReportsView />;
      case 'announcements':
        return <AnnouncementsView />;
      case 'roles':
        return <RolesAndSyncView />;
      default:
        return <OverviewView onNavigate={setActiveModule} />;
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#060D1A] text-slate-200">
      <div className="flex items-center justify-between gap-3 px-5 h-16 border-b border-[#C9A24B]/15 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={SCHOOL_LOGO_SRC}
            alt="Massar El Ghad"
            className="h-9 w-9 rounded-md border border-[#C9A24B]/40 object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-50 truncate">{translations[lang].brandName}</p>
            <p className="text-[10px] text-[#DFBE6F] truncate">{t.portalTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {roleDef.modules.map((mod) => {
          const Icon = MODULE_ICONS[mod];
          const active = activeModule === mod;
          return (
            <button
              key={mod}
              type="button"
              onClick={() => {
                setActiveModule(mod);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C9A24B]/18 text-[#DFBE6F] font-semibold'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.menu[mod]}</span>
              </span>
              {mod === 'registrations' && pendingRegCount > 0 && (
                <span className="font-mono-tabular text-[11px] font-bold text-[#DFBE6F]">
                  {pendingRegCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3 shrink-0">
        <div className="space-y-1">
          <p className="text-[10px] text-slate-400">{t.roleLabel}</p>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleId)}
            className="w-full rounded-md border border-white/15 bg-[#0A1628] px-2.5 py-1.5 text-xs text-slate-100 focus:border-[#C9A24B] focus:outline-none"
          >
            {Object.values(ROLE_DEFINITIONS).map((r) => (
              <option key={r.id} value={r.id}>
                {r.label[lang]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onExitToSite}
          className="w-full flex items-center justify-center gap-2 rounded-md border border-[#C9A24B]/35 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#C9A24B]/10 transition-colors cursor-pointer"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>{t.backToSite}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0A1628] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-e border-slate-200 sticky top-0 h-screen no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#060D1A] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#060D1A] truncate">
                {t.menu[activeModule]}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-500 truncate">
                {t.demoBadge} · {roleDef.label[lang]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={syncNow}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#C9A24B] whitespace-nowrap shrink-0 cursor-pointer"
              title={translations[lang].pwa.syncNow}
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#9A7422]" />
              <span className="hidden sm:inline font-mono-tabular">
                {pendingSyncCount > 0 ? `${pendingSyncCount}` : translations[lang].pwa.synced}
              </span>
            </button>
            <PWAInstallButton variant="light" />
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
              className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#060D1A] hover:border-[#C9A24B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'ar' ? 'FR' : 'عربي'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
