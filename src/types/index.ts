// ============================================================
// ENTREGA CLARA — Tipos TypeScript
// ============================================================

export interface UserSettings {
  userName: string;
  createdAt: string;
}

export type SubjectStatus = 'activa' | 'archivada';
export type SubjectColor =
  | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo' | 'orange';

export interface Subject {
  id: string;
  name: string;
  teacher?: string;
  color: SubjectColor;
  status: SubjectStatus;
  description?: string;
  notes?: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryType =
  | 'trabajo_escrito'
  | 'ejercicios_calculos'
  | 'practica_tecnica'
  | 'presentacion'
  | 'examen_preparacion'
  | 'otro';

export type DeliveryPriority = 'baja' | 'media' | 'alta';

export type DeliveryStatus =
  | 'pendiente'
  | 'en_proceso'
  | 'casi_terminada'
  | 'completada';

export type DeliveryLanguage = 'español' | 'catalan' | 'ingles' | 'otro';

export interface Delivery {
  id: string;
  subjectId: string;
  title: string;
  deadline: string;
  type: DeliveryType;
  priority: DeliveryPriority;
  status: DeliveryStatus;
  language: DeliveryLanguage;
  description?: string;
  statementText?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type SectionStatus = 'pendiente' | 'en_proceso' | 'completado';
export type SectionDifficulty = 'baja' | 'media' | 'alta';

export interface DeliverySection {
  id: string;
  deliveryId: string;
  title: string;
  description?: string;
  status: SectionStatus;
  difficulty: SectionDifficulty;
  estimatedTime?: string;
  notes?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type DoubtStatus = 'pendiente' | 'resuelta' | 'preguntar_profesor';

export interface Doubt {
  id: string;
  deliveryId: string;
  sectionId?: string;
  question: string;
  status: DoubtStatus;
  answer?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReferenceType =
  | 'apuntes' | 'libro' | 'web' | 'video' | 'profesor' | 'otro';

export interface Reference {
  id: string;
  deliveryId: string;
  title: string;
  type: ReferenceType;
  description?: string;
  url?: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  deliveryId: string;
  text: string;
  completed: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// COMPUTED / DERIVED TYPES
// ============================================================

export type RiskLevel = 'completada' | 'alto' | 'medio' | 'bajo';

export interface DeliveryRisk {
  level: RiskLevel;
  daysRemaining: number;
}

export interface DeliveryProgress {
  percentage: number;
  completedSections: number;
  totalSections: number;
}

// ============================================================
// STORE TYPE
// ============================================================

export interface AppStore {
  userSettings: UserSettings | null;
  subjects: Subject[];
  deliveries: Delivery[];
  sections: DeliverySection[];
  doubts: Doubt[];
  references: Reference[];
  checklistItems: ChecklistItem[];
}
