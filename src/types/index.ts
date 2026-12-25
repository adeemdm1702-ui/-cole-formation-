export type Language = 'ar' | 'fr';

export type CampusId = 'hussein_dey' | 'boumerdes';

export type RoleId =
  | 'director'
  | 'admin'
  | 'accountant'
  | 'instructor'
  | 'reception';

export type AdminModule =
  | 'overview'
  | 'students'
  | 'registrations'
  | 'specialties'
  | 'cohorts'
  | 'instructors'
  | 'attendance'
  | 'payments'
  | 'invoices'
  | 'certificates'
  | 'reports'
  | 'announcements'
  | 'roles';

export interface BilingualText {
  ar: string;
  fr: string;
}

export interface SpecialtyModule {
  id: string;
  name: BilingualText;
  description: BilingualText;
}

export interface Specialty {
  id: string;
  code: string;
  slug: 'paramedical' | 'juridique' | 'bureautique' | 'media' | 'soutien';
  name: BilingualText;
  shortDesc: BilingualText;
  fullDesc: BilingualText;
  campuses: CampusId[];
  duration: BilingualText;
  scheduleType: BilingualText;
  demoTuitionDzd: number;
  promoLabel: BilingualText | null;
  highlightNote: BilingualText;
  certificateNote: BilingualText;
  modules: SpecialtyModule[];
  publishedOnSite: boolean;
}

export interface CampusInfo {
  id: CampusId;
  name: BilingualText;
  wilaya: BilingualText;
  address: BilingualText;
  landmark: BilingualText;
  hours: BilingualText;
  phones: string[];
  coordinatesLabel: string;
}

export interface Instructor {
  id: string;
  fullName: string;
  specialtyId: string;
  campusId: CampusId;
  phone: string;
  email: string;
  bio: BilingualText;
  status: 'active' | 'on_leave';
  sessionRateDzd: number;
}

export interface Cohort {
  id: string;
  code: string;
  name: string;
  specialtyId: string;
  moduleName: string;
  instructorId: string;
  campusId: CampusId;
  room: string;
  schedule: BilingualText;
  sessionMode: 'regular' | 'evening' | 'weekend';
  startDate: string;
  endDate: string;
  capacity: number;
  status: 'active' | 'upcoming' | 'completed';
}

export interface Student {
  id: string;
  matricule: string;
  fullName: string;
  phone: string;
  email: string;
  age: number;
  campusId: CampusId;
  specialtyId: string;
  cohortId: string;
  enrollmentDate: string;
  status: 'active' | 'graduated' | 'paused';
  tuitionTotalDzd: number;
  notes: string;
}

export interface Registration {
  id: string;
  reference: string;
  fullName: string;
  phone: string;
  email: string;
  age: number;
  campusId: CampusId;
  specialtyId: string;
  selectedModule: string;
  preferredSchedule: 'regular' | 'evening' | 'weekend';
  notes: string;
  submittedAt: string;
  status: 'pending' | 'contacted' | 'accepted' | 'rejected';
  source: 'website' | 'walk_in' | 'phone';
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  cohortId: string;
  date: string;
  studentId: string;
  status: AttendanceStatus;
  note: string;
}

export type PaymentMethod = 'cash' | 'ccp' | 'bank_transfer' | 'installment';

export interface Payment {
  id: string;
  receiptNo: string;
  studentId: string;
  cohortId: string;
  amountDzd: number;
  method: PaymentMethod;
  date: string;
  installmentLabel: string;
  note: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  paymentId: string | null;
  issueDate: string;
  dueDate: string;
  description: string;
  amountDzd: number;
  paidDzd: number;
  status: 'paid' | 'partial' | 'unpaid';
}

export interface Certificate {
  id: string;
  certificateNo: string;
  studentId: string;
  specialtyId: string;
  moduleTitle: string;
  campusId: CampusId;
  issueDate: string;
  type: 'participation' | 'training_completion';
  cohortPeriod: string;
}

export interface Announcement {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  campusId: CampusId | 'all';
  specialtyId: string | 'all';
  tag: 'offer' | 'registration' | 'info' | 'event';
  publishDate: string;
  active: boolean;
  showOnWebsite: boolean;
}

export interface SyncQueueItem {
  id: string;
  entity:
    | 'student'
    | 'registration'
    | 'specialty'
    | 'cohort'
    | 'instructor'
    | 'attendance'
    | 'payment'
    | 'invoice'
    | 'certificate'
    | 'announcement';
  action: 'create' | 'update' | 'delete';
  label: string;
  timestamp: string;
  status: 'pending' | 'synced';
}

export interface AppDatabase {
  version: number;
  lastSyncedAt: string | null;
  campuses: CampusInfo[];
  specialties: Specialty[];
  instructors: Instructor[];
  cohorts: Cohort[];
  students: Student[];
  registrations: Registration[];
  attendance: AttendanceRecord[];
  payments: Payment[];
  invoices: Invoice[];
  certificates: Certificate[];
  announcements: Announcement[];
  syncQueue: SyncQueueItem[];
}

export interface RoleDefinition {
  id: RoleId;
  label: BilingualText;
  description: BilingualText;
  modules: AdminModule[];
  canDelete: boolean;
  canManageRoles: boolean;
  canManageFinance: boolean;
}
