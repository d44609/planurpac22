// ============================================================
// ENTREGA CLARA — Utilidades
// ============================================================

import { differenceInDays, parseISO, isValid } from 'date-fns';
import type {
  Delivery, DeliverySection, Doubt, ChecklistItem,
  DeliveryRisk, DeliveryProgress, RiskLevel,
} from '../types';

// ---- UUID simple ----

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function now(): string {
  return new Date().toISOString();
}

// ---- Fechas ----

export function daysRemaining(deadline: string): number {
  try {
    const d = parseISO(deadline);
    if (!isValid(d)) return 0;
    return differenceInDays(d, new Date());
  } catch {
    return 0;
  }
}

export function formatDate(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return '—';
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return '—';
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  } catch {
    return '—';
  }
}

// ---- Progreso ----

export function calcProgress(
  delivery: Delivery,
  sections: DeliverySection[],
  checklistItems: ChecklistItem[],
): DeliveryProgress {
  const mySections = sections.filter((s) => s.deliveryId === delivery.id);
  if (mySections.length === 0) {
    // Fall back to checklist
    const myChecklist = checklistItems.filter((c) => c.deliveryId === delivery.id);
    if (myChecklist.length === 0) {
      return { percentage: delivery.status === 'completada' ? 100 : 0, completedSections: 0, totalSections: 0 };
    }
    const done = myChecklist.filter((c) => c.completed).length;
    return {
      percentage: Math.round((done / myChecklist.length) * 100),
      completedSections: done,
      totalSections: myChecklist.length,
    };
  }
  const done = mySections.filter((s) => s.status === 'completado').length;
  return {
    percentage: Math.round((done / mySections.length) * 100),
    completedSections: done,
    totalSections: mySections.length,
  };
}

// ---- Riesgo ----

export function calcRisk(
  delivery: Delivery,
  sections: DeliverySection[],
  checklistItems: ChecklistItem[],
): DeliveryRisk {
  if (delivery.status === 'completada') {
    return { level: 'completada', daysRemaining: daysRemaining(delivery.deadline) };
  }
  const days = daysRemaining(delivery.deadline);
  const progress = calcProgress(delivery, sections, checklistItems).percentage;

  let level: RiskLevel;
  if (days <= 2 && progress < 70) level = 'alto';
  else if (days <= 5 && progress < 80) level = 'medio';
  else level = 'bajo';

  return { level, daysRemaining: days };
}

// ---- Próxima acción recomendada ----

export function getNextAction(
  delivery: Delivery,
  sections: DeliverySection[],
  doubts: Doubt[],
  checklistItems: ChecklistItem[],
): string {
  if (delivery.status === 'completada') return '✅ Esta entrega está lista para entregar.';

  const mySections = sections.filter((s) => s.deliveryId === delivery.id).sort((a, b) => a.order - b.order);
  const pending = mySections.filter((s) => s.status === 'pendiente');
  const inProgress = mySections.filter((s) => s.status === 'en_proceso');

  if (inProgress.length > 0) {
    return `▶ Terminar el apartado en proceso: "${inProgress[0].title}".`;
  }
  if (pending.length > 0) {
    return `➡ Empezar el siguiente apartado: "${pending[0].title}".`;
  }

  // Todos los apartados completados o no hay
  const myDoubts = doubts.filter((d) => d.deliveryId === delivery.id && d.status === 'pendiente');
  if (myDoubts.length > 0) {
    return `❓ Resolver ${myDoubts.length} duda(s) pendiente(s) antes de entregar.`;
  }

  const myChecklist = checklistItems.filter((c) => c.deliveryId === delivery.id && !c.completed);
  if (myChecklist.length > 0) {
    return `☑ Completar el checklist final: ${myChecklist.length} ítem(s) sin marcar.`;
  }

  return '✅ Todo parece estar en orden. Revisa y entrega cuando estés listo.';
}

// ---- Recomendación global (dashboard) ----

export function getGlobalRecommendation(
  deliveries: Delivery[],
  sections: DeliverySection[],
  checklistItems: ChecklistItem[],
): string {
  const active = deliveries.filter((d) => d.status !== 'completada');
  if (active.length === 0) {
    return '🎉 ¡Tienes todas tus entregas al día! Descansa o anticípate a la próxima.';
  }

  // Buscar riesgo alto
  const highRisk = active.filter((d) => {
    const r = calcRisk(d, sections, checklistItems);
    return r.level === 'alto';
  });

  if (highRisk.length > 0) {
    const d = highRisk[0];
    const days = daysRemaining(d.deadline);
    const prog = calcProgress(d, sections, checklistItems).percentage;
    return `🔴 Prioritario: avanza en "${d.title}" — vence en ${days} día(s) y el progreso es del ${prog}%.`;
  }

  // La más próxima
  const sorted = [...active].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
  );
  const next = sorted[0];
  const days = daysRemaining(next.deadline);
  return `📅 Próxima entrega: "${next.title}" — vence en ${days} día(s). Es un buen momento para avanzar.`;
}

// ---- Etiquetas legibles ----

export const DELIVERY_TYPE_LABELS: Record<string, string> = {
  trabajo_escrito: 'Trabajo escrito',
  ejercicios_calculos: 'Ejercicios / Cálculos',
  practica_tecnica: 'Práctica técnica',
  presentacion: 'Presentación',
  examen_preparacion: 'Examen / Preparación',
  otro: 'Otro',
};

export const PRIORITY_LABELS: Record<string, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
};

export const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  casi_terminada: 'Casi terminada',
  completada: 'Completada',
};

export const SECTION_STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completado: 'Completado',
};

export const DOUBT_STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  resuelta: 'Resuelta',
  preguntar_profesor: 'Preguntar al profesor',
};

export const REFERENCE_TYPE_LABELS: Record<string, string> = {
  apuntes: 'Apuntes',
  libro: 'Libro',
  web: 'Web',
  video: 'Vídeo',
  profesor: 'Profesor/a',
  otro: 'Otro',
};

export const LANGUAGE_LABELS: Record<string, string> = {
  español: 'Español',
  catalan: 'Catalán',
  ingles: 'Inglés',
  otro: 'Otro',
};

// ---- Default checklist items ----

export const DEFAULT_CHECKLIST_ITEMS = [
  'He respondido todos los apartados',
  'He seguido el orden del enunciado',
  'He revisado faltas de ortografía',
  'He añadido referencias si eran necesarias',
  'He comprobado cálculos si los había',
  'He revisado que el texto no suene artificial',
  'He comprobado el formato pedido',
  'He exportado el archivo correctamente',
  'He comprobado el nombre del archivo',
  'He entregado en la plataforma correcta',
];

// ---- Subject colors ----

export const SUBJECT_COLOR_MAP: Record<string, string> = {
  blue: '#3b82f6',
  violet: '#8b5cf6',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  cyan: '#06b6d4',
  indigo: '#6366f1',
  orange: '#f97316',
};

export const SUBJECT_COLOR_BG: Record<string, string> = {
  blue: 'rgba(59,130,246,0.15)',
  violet: 'rgba(139,92,246,0.15)',
  emerald: 'rgba(16,185,129,0.15)',
  amber: 'rgba(245,158,11,0.15)',
  rose: 'rgba(244,63,94,0.15)',
  cyan: 'rgba(6,182,212,0.15)',
  indigo: 'rgba(99,102,241,0.15)',
  orange: 'rgba(249,115,22,0.15)',
};

// ---- Export/import JSON ----

export function downloadJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function readJSONFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        resolve(json);
      } catch {
        reject(new Error('El archivo no es un JSON válido.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
    reader.readAsText(file);
  });
}

export function validateImportedStore(data: unknown): boolean {
  if (typeof data !== 'object' || data === null) return false;
  const d = data as Record<string, unknown>;
  return (
    Array.isArray(d.subjects) &&
    Array.isArray(d.deliveries) &&
    Array.isArray(d.sections) &&
    Array.isArray(d.doubts) &&
    Array.isArray(d.references) &&
    Array.isArray(d.checklistItems)
  );
}
