import clsx from 'clsx';
import type { DeliveryStatus, DeliveryPriority, RiskLevel, SectionStatus, DoubtStatus } from '../../types';
import { STATUS_LABELS, SECTION_STATUS_LABELS, DOUBT_STATUS_LABELS } from '../../utils';

// ---- Status Badge ----

const STATUS_STYLES: Record<DeliveryStatus, string> = {
  pendiente: 'bg-slate-700 text-slate-300',
  en_proceso: 'bg-blue-900/60 text-blue-300',
  casi_terminada: 'bg-amber-900/50 text-amber-300',
  completada: 'bg-emerald-900/50 text-emerald-300',
};

export function StatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', STATUS_STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}

// ---- Section Status Badge ----

const SECTION_STATUS_STYLES: Record<SectionStatus, string> = {
  pendiente: 'bg-slate-700 text-slate-300',
  en_proceso: 'bg-blue-900/60 text-blue-300',
  completado: 'bg-emerald-900/50 text-emerald-300',
};

export function SectionStatusBadge({ status }: { status: SectionStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', SECTION_STATUS_STYLES[status])}>
      {SECTION_STATUS_LABELS[status]}
    </span>
  );
}

// ---- Risk Badge ----

const RISK_STYLES: Record<RiskLevel, string> = {
  completada: 'bg-emerald-900/50 text-emerald-300',
  bajo: 'bg-slate-700 text-slate-300',
  medio: 'bg-amber-900/50 text-amber-300',
  alto: 'bg-red-900/60 text-red-300',
};

const RISK_LABELS: Record<RiskLevel, string> = {
  completada: 'Completada',
  bajo: 'Riesgo bajo',
  medio: 'Riesgo medio',
  alto: 'Riesgo alto',
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', RISK_STYLES[level])}>
      {RISK_LABELS[level]}
    </span>
  );
}

// ---- Priority Badge ----

const PRIORITY_STYLES: Record<string, string> = {
  baja: 'bg-slate-700 text-slate-400',
  media: 'bg-blue-900/50 text-blue-300',
  alta: 'bg-orange-900/50 text-orange-300',
};

const PRIORITY_LABELS: Record<string, string> = {
  baja: 'Prioridad baja',
  media: 'Prioridad media',
  alta: 'Prioridad alta',
};

export function PriorityBadge({ priority }: { priority: DeliveryPriority }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', PRIORITY_STYLES[priority])}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

// ---- Doubt Status Badge ----

const DOUBT_STATUS_STYLES: Record<DoubtStatus, string> = {
  pendiente: 'bg-amber-900/50 text-amber-300',
  resuelta: 'bg-emerald-900/50 text-emerald-300',
  preguntar_profesor: 'bg-violet-900/50 text-violet-300',
};

export function DoubtStatusBadge({ status }: { status: DoubtStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', DOUBT_STATUS_STYLES[status])}>
      {DOUBT_STATUS_LABELS[status]}
    </span>
  );
}
