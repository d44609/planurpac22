// ============================================================
// ENTREGA CLARA — Capa de almacenamiento localStorage
// ============================================================

import type {
  AppStore, UserSettings, Subject, Delivery,
  DeliverySection, Doubt, Reference, ChecklistItem,
} from '../types';

export type { AppStore };

const KEYS = {
  USER_SETTINGS: 'ec_user_settings',
  SUBJECTS: 'ec_subjects',
  DELIVERIES: 'ec_deliveries',
  SECTIONS: 'ec_sections',
  DOUBTS: 'ec_doubts',
  REFERENCES: 'ec_references',
  CHECKLIST: 'ec_checklist',
} as const;

// ---- Generic helpers ----

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- UserSettings ----

export function getUserSettings(): UserSettings | null {
  return getItem<UserSettings | null>(KEYS.USER_SETTINGS, null);
}

export function saveUserSettings(settings: UserSettings): void {
  setItem(KEYS.USER_SETTINGS, settings);
}

// ---- Subjects ----

export function getSubjects(): Subject[] {
  return getItem<Subject[]>(KEYS.SUBJECTS, []);
}

export function saveSubjects(subjects: Subject[]): void {
  setItem(KEYS.SUBJECTS, subjects);
}

// ---- Deliveries ----

export function getDeliveries(): Delivery[] {
  return getItem<Delivery[]>(KEYS.DELIVERIES, []);
}

export function saveDeliveries(deliveries: Delivery[]): void {
  setItem(KEYS.DELIVERIES, deliveries);
}

// ---- Sections ----

export function getSections(): DeliverySection[] {
  return getItem<DeliverySection[]>(KEYS.SECTIONS, []);
}

export function saveSections(sections: DeliverySection[]): void {
  setItem(KEYS.SECTIONS, sections);
}

// ---- Doubts ----

export function getDoubts(): Doubt[] {
  return getItem<Doubt[]>(KEYS.DOUBTS, []);
}

export function saveDoubts(doubts: Doubt[]): void {
  setItem(KEYS.DOUBTS, doubts);
}

// ---- References ----

export function getReferences(): Reference[] {
  return getItem<Reference[]>(KEYS.REFERENCES, []);
}

export function saveReferences(references: Reference[]): void {
  setItem(KEYS.REFERENCES, references);
}

// ---- Checklist ----

export function getChecklist(): ChecklistItem[] {
  return getItem<ChecklistItem[]>(KEYS.CHECKLIST, []);
}

export function saveChecklist(items: ChecklistItem[]): void {
  setItem(KEYS.CHECKLIST, items);
}

// ---- Full store export/import ----

export function exportStore(): AppStore {
  return {
    userSettings: getUserSettings(),
    subjects: getSubjects(),
    deliveries: getDeliveries(),
    sections: getSections(),
    doubts: getDoubts(),
    references: getReferences(),
    checklistItems: getChecklist(),
  };
}

export function importStore(store: AppStore): void {
  if (store.userSettings) saveUserSettings(store.userSettings);
  saveSubjects(store.subjects ?? []);
  saveDeliveries(store.deliveries ?? []);
  saveSections(store.sections ?? []);
  saveDoubts(store.doubts ?? []);
  saveReferences(store.references ?? []);
  saveChecklist(store.checklistItems ?? []);
}

export function clearAllData(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
