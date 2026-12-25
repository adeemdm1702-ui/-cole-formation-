import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialSeed } from './seed';
import type {
  Announcement,
  AppDatabase,
  AttendanceRecord,
  AttendanceStatus,
  Certificate,
  Cohort,
  Instructor,
  Invoice,
  Language,
  Payment,
  Registration,
  RoleId,
  Specialty,
  Student,
  SyncQueueItem,
} from '../types';
import { uid } from '../utils/format';

const STORAGE_KEY = 'massar_el_ghad_db_v1';
const LANG_KEY = 'massar_el_ghad_lang';
const ROLE_KEY = 'massar_el_ghad_role';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  db: AppDatabase;
  lang: Language;
  setLang: (lang: Language) => void;
  role: RoleId;
  setRole: (role: RoleId) => void;
  isOnline: boolean;
  pendingSyncCount: number;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  // Sync & Backup
  syncNow: () => void;
  resetDemoData: () => void;
  importDatabase: (json: AppDatabase) => boolean;
  // Registrations
  addRegistration: (
    data: Omit<Registration, 'id' | 'reference' | 'submittedAt' | 'status'>
  ) => Registration;
  updateRegistrationStatus: (id: string, status: Registration['status']) => void;
  convertRegistrationToStudent: (
    regId: string,
    cohortId: string,
    tuitionTotalDzd: number,
    initialPaymentDzd: number,
    paymentMethod: Payment['method']
  ) => Student | null;
  deleteRegistration: (id: string) => void;
  // Students
  addStudent: (data: Omit<Student, 'id' | 'matricule'>) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  // Specialties
  updateSpecialty: (id: string, patch: Partial<Specialty>) => void;
  addSpecialtyModule: (
    specialtyId: string,
    nameAr: string,
    nameFr: string,
    descAr: string,
    descFr: string
  ) => void;
  // Cohorts
  addCohort: (data: Omit<Cohort, 'id'>) => Cohort;
  updateCohort: (id: string, patch: Partial<Cohort>) => void;
  deleteCohort: (id: string) => void;
  // Instructors
  addInstructor: (data: Omit<Instructor, 'id'>) => Instructor;
  updateInstructor: (id: string, patch: Partial<Instructor>) => void;
  deleteInstructor: (id: string) => void;
  // Attendance
  saveAttendanceBatch: (
    cohortId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus; note: string }[]
  ) => void;
  // Payments & Invoices
  addPayment: (data: Omit<Payment, 'id' | 'receiptNo'>) => Payment;
  deletePayment: (id: string) => void;
  addInvoice: (data: Omit<Invoice, 'id' | 'invoiceNo'>) => Invoice;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  // Certificates
  issueCertificate: (data: Omit<Certificate, 'id' | 'certificateNo'>) => Certificate;
  deleteCertificate: (id: string) => void;
  // Announcements
  addAnnouncement: (data: Omit<Announcement, 'id'>) => Announcement;
  updateAnnouncement: (id: string, patch: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialDb(): AppDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && Array.isArray(parsed.specialties) && Array.isArray(parsed.students)) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to seed if localStorage is unavailable or corrupted
  }
  return createInitialSeed();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<AppDatabase>(() => loadInitialDb());
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'fr' ? 'fr' : 'ar';
    } catch {
      return 'ar';
    }
  });
  const [role, setRoleState] = useState<RoleId>(() => {
    try {
      const saved = localStorage.getItem(ROLE_KEY) as RoleId | null;
      if (saved && ['director', 'admin', 'accountant', 'instructor', 'reception'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'director';
  });
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist DB locally on every update (ready to plug into IndexedDB / SQLite / Cloud Sync API)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore quota errors gracefully
    }
  }, [db]);

  // Apply RTL/LTR and HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_KEY, role);
    } catch {
      // ignore
    }
  }, [role]);

  // Track online/offline status for offline-first workflows
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const pushToast = useCallback((text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const mutateWithSync = useCallback(
    (
      updater: (prev: AppDatabase) => AppDatabase,
      entity: SyncQueueItem['entity'],
      action: SyncQueueItem['action'],
      label: string
    ) => {
      setDb((prev) => {
        const next = updater(prev);
        const queueItem: SyncQueueItem = {
          id: uid('sync'),
          entity,
          action,
          label,
          timestamp: new Date().toISOString(),
          status: 'pending',
        };
        return {
          ...next,
          syncQueue: [queueItem, ...next.syncQueue].slice(0, 60),
        };
      });
    },
    []
  );

  const setLang = useCallback((next: Language) => setLangState(next), []);
  const setRole = useCallback((next: RoleId) => setRoleState(next), []);

  const syncNow = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      lastSyncedAt: new Date().toISOString(),
      syncQueue: prev.syncQueue.map((item) => ({ ...item, status: 'synced' })),
    }));
    pushToast(
      lang === 'ar'
        ? 'تمت مزامنة قائمة التغييرات محلياً بنجاح (Demo Mode).'
        : 'File locale synchronisée avec succès (Mode Démo).',
      'info'
    );
  }, [lang, pushToast]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeed();
    setDb(fresh);
    pushToast(
      lang === 'ar' ? 'تمت استعادة البيانات التجريبية الأصلية.' : 'Données de démonstration réinitialisées.',
      'info'
    );
  }, [lang, pushToast]);

  const importDatabase = useCallback(
    (json: AppDatabase) => {
      if (!json || !Array.isArray(json.students) || !Array.isArray(json.specialties)) {
        return false;
      }
      setDb({ ...json, syncQueue: json.syncQueue || [] });
      pushToast(
        lang === 'ar' ? 'تم استيراد النسخة الاحتياطية بنجاح.' : 'Sauvegarde importée avec succès.',
        'success'
      );
      return true;
    },
    [lang, pushToast]
  );

  const addRegistration = useCallback(
    (data: Omit<Registration, 'id' | 'reference' | 'submittedAt' | 'status'>) => {
      const reg: Registration = {
        ...data,
        id: uid('reg'),
        reference: `REG-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };
      mutateWithSync(
        (prev) => ({ ...prev, registrations: [reg, ...prev.registrations] }),
        'registration',
        'create',
        `${reg.fullName} (${reg.reference})`
      );
      return reg;
    },
    [mutateWithSync]
  );

  const updateRegistrationStatus = useCallback(
    (id: string, status: Registration['status']) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          registrations: prev.registrations.map((r) => (r.id === id ? { ...r, status } : r)),
        }),
        'registration',
        'update',
        `Status → ${status}`
      );
    },
    [mutateWithSync]
  );

  const deleteRegistration = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, registrations: prev.registrations.filter((r) => r.id !== id) }),
        'registration',
        'delete',
        `Deleted registration ${id}`
      );
    },
    [mutateWithSync]
  );

  const convertRegistrationToStudent = useCallback(
    (
      regId: string,
      cohortId: string,
      tuitionTotalDzd: number,
      initialPaymentDzd: number,
      paymentMethod: Payment['method']
    ) => {
      const reg = db.registrations.find((r) => r.id === regId);
      if (!reg) return null;

      const studentCount = db.students.length + 101;
      const student: Student = {
        id: uid('stu'),
        matricule: `MG-2026-0${studentCount}`,
        fullName: reg.fullName,
        phone: reg.phone,
        email: reg.email,
        age: reg.age || 20,
        campusId: reg.campusId,
        specialtyId: reg.specialtyId,
        cohortId,
        enrollmentDate: new Date().toISOString().slice(0, 10),
        status: 'active',
        tuitionTotalDzd,
        notes: reg.notes,
      };

      const today = new Date().toISOString().slice(0, 10);
      const specName =
        db.specialties.find((s) => s.id === reg.specialtyId)?.name[lang] || reg.selectedModule;

      mutateWithSync(
        (prev) => {
          const nextPayments = [...prev.payments];
          const nextInvoices = [...prev.invoices];
          let paymentId: string | null = null;
          if (initialPaymentDzd > 0) {
            const p: Payment = {
              id: uid('pay'),
              receiptNo: `REC-2026-${String(prev.payments.length + 1).padStart(3, '0')}`,
              studentId: student.id,
              cohortId,
              amountDzd: initialPaymentDzd,
              method: paymentMethod,
              date: today,
              installmentLabel: lang === 'ar' ? 'قسط التسجيل' : 'Acompte initial',
              note: reg.reference,
            };
            paymentId = p.id;
            nextPayments.unshift(p);
          }

          const invStatus: Invoice['status'] =
            initialPaymentDzd >= tuitionTotalDzd
              ? 'paid'
              : initialPaymentDzd > 0
                ? 'partial'
                : 'unpaid';

          const inv: Invoice = {
            id: uid('inv'),
            invoiceNo: `FAC-2026-${1001 + prev.invoices.length}`,
            studentId: student.id,
            paymentId,
            issueDate: today,
            dueDate: today,
            description: specName,
            amountDzd: tuitionTotalDzd,
            paidDzd: initialPaymentDzd,
            status: invStatus,
          };
          nextInvoices.unshift(inv);

          return {
            ...prev,
            students: [student, ...prev.students],
            registrations: prev.registrations.map((r) =>
              r.id === regId ? { ...r, status: 'accepted' } : r
            ),
            payments: nextPayments,
            invoices: nextInvoices,
          };
        },
        'student',
        'create',
        `Converted ${student.fullName}`
      );
      pushToast(
        lang === 'ar'
          ? `تم تحويل ${student.fullName} إلى ملف طالب رسمي (${student.matricule}).`
          : `${student.fullName} a été converti(e) en élève (${student.matricule}).`
      );
      return student;
    },
    [db.registrations, db.specialties, db.students.length, lang, mutateWithSync, pushToast]
  );

  const addStudent = useCallback(
    (data: Omit<Student, 'id' | 'matricule'>) => {
      const student: Student = {
        ...data,
        id: uid('stu'),
        matricule: `MG-2026-${String(db.students.length + 101).padStart(4, '0')}`,
      };
      mutateWithSync(
        (prev) => ({ ...prev, students: [student, ...prev.students] }),
        'student',
        'create',
        student.fullName
      );
      return student;
    },
    [db.students.length, mutateWithSync]
  );

  const updateStudent = useCallback(
    (id: string, patch: Partial<Student>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }),
        'student',
        'update',
        `Updated student ${id}`
      );
    },
    [mutateWithSync]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, students: prev.students.filter((s) => s.id !== id) }),
        'student',
        'delete',
        `Deleted student ${id}`
      );
    },
    [mutateWithSync]
  );

  const updateSpecialty = useCallback(
    (id: string, patch: Partial<Specialty>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          specialties: prev.specialties.map((sp) => (sp.id === id ? { ...sp, ...patch } : sp)),
        }),
        'specialty',
        'update',
        `Updated specialty ${id}`
      );
    },
    [mutateWithSync]
  );

  const addSpecialtyModule = useCallback(
    (specialtyId: string, nameAr: string, nameFr: string, descAr: string, descFr: string) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          specialties: prev.specialties.map((sp) =>
            sp.id === specialtyId
              ? {
                  ...sp,
                  modules: [
                    ...sp.modules,
                    {
                      id: uid('mod'),
                      name: { ar: nameAr, fr: nameFr || nameAr },
                      description: { ar: descAr, fr: descFr || descAr },
                    },
                  ],
                }
              : sp
          ),
        }),
        'specialty',
        'update',
        `Added module ${nameAr}`
      );
    },
    [mutateWithSync]
  );

  const addCohort = useCallback(
    (data: Omit<Cohort, 'id'>) => {
      const cohort: Cohort = { ...data, id: uid('coh') };
      mutateWithSync(
        (prev) => ({ ...prev, cohorts: [cohort, ...prev.cohorts] }),
        'cohort',
        'create',
        cohort.name
      );
      return cohort;
    },
    [mutateWithSync]
  );

  const updateCohort = useCallback(
    (id: string, patch: Partial<Cohort>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          cohorts: prev.cohorts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }),
        'cohort',
        'update',
        `Updated cohort ${id}`
      );
    },
    [mutateWithSync]
  );

  const deleteCohort = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, cohorts: prev.cohorts.filter((c) => c.id !== id) }),
        'cohort',
        'delete',
        `Deleted cohort ${id}`
      );
    },
    [mutateWithSync]
  );

  const addInstructor = useCallback(
    (data: Omit<Instructor, 'id'>) => {
      const inst: Instructor = { ...data, id: uid('inst') };
      mutateWithSync(
        (prev) => ({ ...prev, instructors: [inst, ...prev.instructors] }),
        'instructor',
        'create',
        inst.fullName
      );
      return inst;
    },
    [mutateWithSync]
  );

  const updateInstructor = useCallback(
    (id: string, patch: Partial<Instructor>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          instructors: prev.instructors.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        }),
        'instructor',
        'update',
        `Updated instructor ${id}`
      );
    },
    [mutateWithSync]
  );

  const deleteInstructor = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, instructors: prev.instructors.filter((i) => i.id !== id) }),
        'instructor',
        'delete',
        `Deleted instructor ${id}`
      );
    },
    [mutateWithSync]
  );

  const saveAttendanceBatch = useCallback(
    (
      cohortId: string,
      date: string,
      entries: { studentId: string; status: AttendanceStatus; note: string }[]
    ) => {
      mutateWithSync(
        (prev) => {
          const remaining = prev.attendance.filter(
            (a) => !(a.cohortId === cohortId && a.date === date)
          );
          const newRecords: AttendanceRecord[] = entries.map((e) => ({
            id: uid('att'),
            cohortId,
            date,
            studentId: e.studentId,
            status: e.status,
            note: e.note,
          }));
          return { ...prev, attendance: [...newRecords, ...remaining] };
        },
        'attendance',
        'update',
        `${cohortId} · ${date} (${entries.length})`
      );
    },
    [mutateWithSync]
  );

  const addPayment = useCallback(
    (data: Omit<Payment, 'id' | 'receiptNo'>) => {
      const payment: Payment = {
        ...data,
        id: uid('pay'),
        receiptNo: `REC-2026-${String(db.payments.length + 1).padStart(3, '0')}`,
      };
      mutateWithSync(
        (prev) => {
          const updatedInvoices = prev.invoices.map((inv) => {
            if (inv.studentId === data.studentId && inv.status !== 'paid') {
              const newPaid = Math.min(inv.amountDzd, inv.paidDzd + data.amountDzd);
              return {
                ...inv,
                paidDzd: newPaid,
                status: newPaid >= inv.amountDzd ? ('paid' as const) : ('partial' as const),
              };
            }
            return inv;
          });
          return {
            ...prev,
            payments: [payment, ...prev.payments],
            invoices: updatedInvoices,
          };
        },
        'payment',
        'create',
        `${payment.receiptNo} (${payment.amountDzd} DA)`
      );
      return payment;
    },
    [db.payments.length, mutateWithSync]
  );

  const deletePayment = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, payments: prev.payments.filter((p) => p.id !== id) }),
        'payment',
        'delete',
        `Deleted payment ${id}`
      );
    },
    [mutateWithSync]
  );

  const addInvoice = useCallback(
    (data: Omit<Invoice, 'id' | 'invoiceNo'>) => {
      const invoice: Invoice = {
        ...data,
        id: uid('inv'),
        invoiceNo: `FAC-2026-${1001 + db.invoices.length}`,
      };
      mutateWithSync(
        (prev) => ({ ...prev, invoices: [invoice, ...prev.invoices] }),
        'invoice',
        'create',
        invoice.invoiceNo
      );
      return invoice;
    },
    [db.invoices.length, mutateWithSync]
  );

  const updateInvoice = useCallback(
    (id: string, patch: Partial<Invoice>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          invoices: prev.invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv)),
        }),
        'invoice',
        'update',
        `Updated invoice ${id}`
      );
    },
    [mutateWithSync]
  );

  const issueCertificate = useCallback(
    (data: Omit<Certificate, 'id' | 'certificateNo'>) => {
      const cert: Certificate = {
        ...data,
        id: uid('cert'),
        certificateNo: `CERT-DEMO-2026-${String(db.certificates.length + 1).padStart(3, '0')}`,
      };
      mutateWithSync(
        (prev) => ({ ...prev, certificates: [cert, ...prev.certificates] }),
        'certificate',
        'create',
        cert.certificateNo
      );
      return cert;
    },
    [db.certificates.length, mutateWithSync]
  );

  const deleteCertificate = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, certificates: prev.certificates.filter((c) => c.id !== id) }),
        'certificate',
        'delete',
        `Deleted certificate ${id}`
      );
    },
    [mutateWithSync]
  );

  const addAnnouncement = useCallback(
    (data: Omit<Announcement, 'id'>) => {
      const ann: Announcement = { ...data, id: uid('ann') };
      mutateWithSync(
        (prev) => ({ ...prev, announcements: [ann, ...prev.announcements] }),
        'announcement',
        'create',
        ann.title.ar
      );
      return ann;
    },
    [mutateWithSync]
  );

  const updateAnnouncement = useCallback(
    (id: string, patch: Partial<Announcement>) => {
      mutateWithSync(
        (prev) => ({
          ...prev,
          announcements: prev.announcements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        }),
        'announcement',
        'update',
        `Updated announcement ${id}`
      );
    },
    [mutateWithSync]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      mutateWithSync(
        (prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }),
        'announcement',
        'delete',
        `Deleted announcement ${id}`
      );
    },
    [mutateWithSync]
  );

  const pendingSyncCount = useMemo(
    () => db.syncQueue.filter((item) => item.status === 'pending').length,
    [db.syncQueue]
  );

  const value: AppContextValue = {
    db,
    lang,
    setLang,
    role,
    setRole,
    isOnline,
    pendingSyncCount,
    toasts,
    pushToast,
    syncNow,
    resetDemoData,
    importDatabase,
    addRegistration,
    updateRegistrationStatus,
    convertRegistrationToStudent,
    deleteRegistration,
    addStudent,
    updateStudent,
    deleteStudent,
    updateSpecialty,
    addSpecialtyModule,
    addCohort,
    updateCohort,
    deleteCohort,
    addInstructor,
    updateInstructor,
    deleteInstructor,
    saveAttendanceBatch,
    addPayment,
    deletePayment,
    addInvoice,
    updateInvoice,
    issueCertificate,
    deleteCertificate,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
