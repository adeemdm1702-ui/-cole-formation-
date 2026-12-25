import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './data/store';
import { PublicSite } from './components/public/PublicSite';
import { AdminShell } from './components/admin/AdminShell';
import { OfflineBanner } from './components/shared/PWAControls';
import type { AdminModule } from './types';

const ToastStack: React.FC = () => {
  const { toasts } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 end-4 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-lg border px-4 py-2.5 text-xs font-medium shadow-lg backdrop-blur-md ${
            t.tone === 'warning'
              ? 'border-amber-400/50 bg-[#0A1628]/95 text-amber-200'
              : t.tone === 'info'
                ? 'border-[#C9A24B]/40 bg-[#0A1628]/95 text-[#DFBE6F]'
                : 'border-emerald-400/40 bg-[#0A1628]/95 text-emerald-200'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};

const RootRouter: React.FC = () => {
  const [view, setView] = useState<'public' | 'admin'>('public');
  const [adminInitialModule, setAdminInitialModule] = useState<AdminModule>('overview');

  const openAdmin = (module: AdminModule = 'overview') => {
    setAdminInitialModule(module);
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitToSite = () => {
    setView('public');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <>
      {view === 'public' ? (
        <PublicSite onOpenAdmin={openAdmin} />
      ) : (
        <AdminShell initialModule={adminInitialModule} onExitToSite={exitToSite} />
      )}
      <OfflineBanner />
      <ToastStack />
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <RootRouter />
      </AppProvider>
    </MotionConfig>
  );
}
