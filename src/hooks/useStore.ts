// ============================================================
// ENTREGA CLARA — Hook principal de estado
// ============================================================

import { useState, useCallback, useEffect } from 'react';
import type {
  UserSettings, Subject, Delivery, DeliverySection,
  Doubt, Reference, ChecklistItem, SubjectColor,
  DeliveryType, DeliveryPriority, DeliveryStatus, DeliveryLanguage,
  SectionStatus, SectionDifficulty, DoubtStatus, ReferenceType,
} from '../types';
import * as storage from '../storage/localStorage';
import type { AppStore } from '../types';
import {
  generateId, now, DEFAULT_CHECKLIST_ITEMS,
} from '../utils';

export function useStore() {
  const [userSettings, setUserSettingsState] = useState<UserSettings | null>(
    () => storage.getUserSettings(),
  );
  const [subjects, setSubjectsState] = useState<Subject[]>(
    () => storage.getSubjects(),
  );
  const [deliveries, setDeliveriesState] = useState<Delivery[]>(
    () => storage.getDeliveries(),
  );
  const [sections, setSectionsState] = useState<DeliverySection[]>(
    () => storage.getSections(),
  );
  const [doubts, setDoubtsState] = useState<Doubt[]>(
    () => storage.getDoubts(),
  );
  const [references, setReferencesState] = useState<Reference[]>(
    () => storage.getReferences(),
  );
  const [checklistItems, setChecklistState] = useState<ChecklistItem[]>(
    () => storage.getChecklist(),
  );

  // ---- Persist helpers ----

  const setSubjects = useCallback((s: Subject[]) => {
    setSubjectsState(s);
    storage.saveSubjects(s);
  }, []);

  const setDeliveries = useCallback((d: Delivery[]) => {
    setDeliveriesState(d);
    storage.saveDeliveries(d);
  }, []);

  const setSections = useCallback((s: DeliverySection[]) => {
    setSectionsState(s);
    storage.saveSections(s);
  }, []);

  const setDoubts = useCallback((d: Doubt[]) => {
    setDoubtsState(d);
    storage.saveDoubts(d);
  }, []);

  const setReferences = useCallback((r: Reference[]) => {
    setReferencesState(r);
    storage.saveReferences(r);
  }, []);

  const setChecklist = useCallback((c: ChecklistItem[]) => {
    setChecklistState(c);
    storage.saveChecklist(c);
  }, []);

  // ---- User ----

  const saveUserSettings = useCallback((settings: UserSettings) => {
    setUserSettingsState(settings);
    storage.saveUserSettings(settings);
  }, []);

  // ---- Subjects CRUD ----

  const createSubject = useCallback((data: {
    name: string;
    teacher?: string;
    color: SubjectColor;
    description?: string;
    notes?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const subject: Subject = {
      id: generateId(),
      status: 'activa',
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    setSubjects([...subjects, subject]);
    return subject;
  }, [subjects, setSubjects]);

  const updateSubject = useCallback((id: string, data: Partial<Subject>) => {
    setSubjects(subjects.map((s) => s.id === id ? { ...s, ...data, updatedAt: now() } : s));
  }, [subjects, setSubjects]);

  const deleteSubject = useCallback((id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id));
    // Remove associated deliveries and their data
    const subjectDeliveries = deliveries.filter((d) => d.subjectId === id);
    const deliveryIds = subjectDeliveries.map((d) => d.id);
    setDeliveries(deliveries.filter((d) => d.subjectId !== id));
    setSections(sections.filter((s) => !deliveryIds.includes(s.deliveryId)));
    setDoubts(doubts.filter((d) => !deliveryIds.includes(d.deliveryId)));
    setReferences(references.filter((r) => !deliveryIds.includes(r.deliveryId)));
    setChecklist(checklistItems.filter((c) => !deliveryIds.includes(c.deliveryId)));
  }, [subjects, deliveries, sections, doubts, references, checklistItems,
    setSubjects, setDeliveries, setSections, setDoubts, setReferences, setChecklist]);

  const archiveSubject = useCallback((id: string) => {
    updateSubject(id, { status: 'archivada' });
  }, [updateSubject]);

  // ---- Deliveries CRUD ----

  const createDelivery = useCallback((data: {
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
  }) => {
    const delivery: Delivery = {
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    setDeliveries([...deliveries, delivery]);

    // Create default checklist
    const defaultItems: ChecklistItem[] = DEFAULT_CHECKLIST_ITEMS.map((text) => ({
      id: generateId(),
      deliveryId: delivery.id,
      text,
      completed: false,
      isDefault: true,
      createdAt: now(),
      updatedAt: now(),
    }));
    setChecklist([...checklistItems, ...defaultItems]);

    return delivery;
  }, [deliveries, checklistItems, setDeliveries, setChecklist]);

  const updateDelivery = useCallback((id: string, data: Partial<Delivery>) => {
    setDeliveries(deliveries.map((d) => d.id === id ? { ...d, ...data, updatedAt: now() } : d));
  }, [deliveries, setDeliveries]);

  const deleteDelivery = useCallback((id: string) => {
    setDeliveries(deliveries.filter((d) => d.id !== id));
    setSections(sections.filter((s) => s.deliveryId !== id));
    setDoubts(doubts.filter((d) => d.deliveryId !== id));
    setReferences(references.filter((r) => r.deliveryId !== id));
    setChecklist(checklistItems.filter((c) => c.deliveryId !== id));
  }, [deliveries, sections, doubts, references, checklistItems,
    setDeliveries, setSections, setDoubts, setReferences, setChecklist]);

  // ---- Sections CRUD ----

  const createSection = useCallback((data: {
    deliveryId: string;
    title: string;
    description?: string;
    difficulty: SectionDifficulty;
    estimatedTime?: string;
    notes?: string;
  }) => {
    const maxOrder = sections
      .filter((s) => s.deliveryId === data.deliveryId)
      .reduce((m, s) => Math.max(m, s.order), -1);
    const section: DeliverySection = {
      id: generateId(),
      status: 'pendiente',
      order: maxOrder + 1,
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    setSections([...sections, section]);
    return section;
  }, [sections, setSections]);

  const updateSection = useCallback((id: string, data: Partial<DeliverySection>) => {
    setSections(sections.map((s) => s.id === id ? { ...s, ...data, updatedAt: now() } : s));
  }, [sections, setSections]);

  const deleteSection = useCallback((id: string) => {
    setSections(sections.filter((s) => s.id !== id));
  }, [sections, setSections]);

  const setSectionStatus = useCallback((id: string, status: SectionStatus) => {
    updateSection(id, { status });
  }, [updateSection]);

  // ---- Doubts CRUD ----

  const createDoubt = useCallback((data: {
    deliveryId: string;
    sectionId?: string;
    question: string;
    status: DoubtStatus;
    answer?: string;
    source?: string;
  }) => {
    const doubt: Doubt = {
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    setDoubts([...doubts, doubt]);
    return doubt;
  }, [doubts, setDoubts]);

  const updateDoubt = useCallback((id: string, data: Partial<Doubt>) => {
    setDoubts(doubts.map((d) => d.id === id ? { ...d, ...data, updatedAt: now() } : d));
  }, [doubts, setDoubts]);

  const deleteDoubt = useCallback((id: string) => {
    setDoubts(doubts.filter((d) => d.id !== id));
  }, [doubts, setDoubts]);

  // ---- References CRUD ----

  const createReference = useCallback((data: {
    deliveryId: string;
    title: string;
    type: ReferenceType;
    description?: string;
    url?: string;
    location?: string;
  }) => {
    const ref: Reference = {
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    setReferences([...references, ref]);
    return ref;
  }, [references, setReferences]);

  const updateReference = useCallback((id: string, data: Partial<Reference>) => {
    setReferences(references.map((r) => r.id === id ? { ...r, ...data, updatedAt: now() } : r));
  }, [references, setReferences]);

  const deleteReference = useCallback((id: string) => {
    setReferences(references.filter((r) => r.id !== id));
  }, [references, setReferences]);

  // ---- Checklist ----

  const toggleChecklistItem = useCallback((id: string) => {
    setChecklist(checklistItems.map((c) =>
      c.id === id ? { ...c, completed: !c.completed, updatedAt: now() } : c,
    ));
  }, [checklistItems, setChecklist]);

  const addChecklistItem = useCallback((deliveryId: string, text: string) => {
    const item: ChecklistItem = {
      id: generateId(),
      deliveryId,
      text,
      completed: false,
      isDefault: false,
      createdAt: now(),
      updatedAt: now(),
    };
    setChecklist([...checklistItems, item]);
  }, [checklistItems, setChecklist]);

  const deleteChecklistItem = useCallback((id: string) => {
    setChecklist(checklistItems.filter((c) => c.id !== id));
  }, [checklistItems, setChecklist]);

  // ---- Export / Import ----

  const exportData = useCallback(() => storage.exportStore(), []);

  const importData = useCallback((data: AppStore) => {
    storage.importStore(data);
    setUserSettingsState(storage.getUserSettings());
    setSubjectsState(storage.getSubjects());
    setDeliveriesState(storage.getDeliveries());
    setSectionsState(storage.getSections());
    setDoubtsState(storage.getDoubts());
    setReferencesState(storage.getReferences());
    setChecklistState(storage.getChecklist());
  }, []);

  const clearAll = useCallback(() => {
    storage.clearAllData();
    setUserSettingsState(null);
    setSubjectsState([]);
    setDeliveriesState([]);
    setSectionsState([]);
    setDoubtsState([]);
    setReferencesState([]);
    setChecklistState([]);
  }, []);

  return {
    // State
    userSettings,
    subjects,
    deliveries,
    sections,
    doubts,
    references,
    checklistItems,
    // User
    saveUserSettings,
    // Subjects
    createSubject,
    updateSubject,
    deleteSubject,
    archiveSubject,
    // Deliveries
    createDelivery,
    updateDelivery,
    deleteDelivery,
    // Sections
    createSection,
    updateSection,
    deleteSection,
    setSectionStatus,
    // Doubts
    createDoubt,
    updateDoubt,
    deleteDoubt,
    // References
    createReference,
    updateReference,
    deleteReference,
    // Checklist
    toggleChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
    // Data management
    exportData,
    importData,
    clearAll,
  };
}

export type Store = ReturnType<typeof useStore>;
