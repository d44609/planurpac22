import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, Trash2, Search } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout, PageHeader } from '../components/layout/Layout';
import { Button, ConfirmDialog, EmptyState } from '../components/ui/Forms';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge, RiskBadge } from '../components/ui/Badges';
import { Modal } from '../components/ui/Modal';
import DeliveryForm from '../components/forms/DeliveryForm';
import {
  calcProgress, calcRisk, formatDate, daysRemaining,
  DELIVERY_TYPE_LABELS, SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG,
} from '../utils';
import type { Delivery, DeliveryStatus } from '../types';

type FilterKey = 'todas' | DeliveryStatus | 'riesgo_alto';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'pendiente', label: 'Pendientes' },
  { key: 'en_proceso', label: 'En proceso' },
  { key: 'casi_terminada', label: 'Casi terminadas' },
  { key: 'completada', label: 'Completadas' },
  { key: 'riesgo_alto', label: 'Riesgo alto' },
];

export default function DeliveriesPage() {
  const store = useStoreCtx();
  const navigate = useNavigate();
  const { subjects, deliveries, sections, checklistItems } = store;

  const [filter, setFilter] = useState<FilterKey>('todas');
  const [subjectFilter, setSubjectFilter] = useState<string>('todas');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...deliveries];
    if (filter !== 'todas') {
      if (filter === 'riesgo_alto') {
        result = result.filter((d) => calcRisk(d, sections, checklistItems).level === 'alto');
      } else {
        result = result.filter((d) => d.status === filter);
      }
    }
    if (subjectFilter !== 'todas') {
      result = result.filter((d) => d.subjectId === subjectFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((d) => d.title.toLowerCase().includes(q));
    }
    return result.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [deliveries, sections, checklistItems, filter, subjectFilter, search]);

  const handleCreate = (data: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => {
    const delivery = store.createDelivery(data);
    setShowForm(false);
    navigate(`/entregas/${delivery.id}`);
  };

  const handleDelete = () => {
    if (deleteId) { store.deleteDelivery(deleteId); setDeleteId(null); }
  };

  const subjectOptions = [
    { value: 'todas', label: 'Todas las materias' },
    ...subjects.filter((s) => s.status === 'activa').map((s) => ({ value: s.id, label: s.name })),
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Entregas"
        subtitle={`${deliveries.length} entrega(s) en total`}
        action={
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Nueva entrega
          </Button>
        }
      />

      {/* Filters */}
      <div className="space-y-3 mb-6">
        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar entrega..."
            className="w-full bg-surface-1 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent/50 transition-all"
          />
        </div>

        {/* Status filter */}
        <div className="flex gap-2 flex-wrap">
          {FILTER_OPTIONS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs transition-all ${
                filter === key
                  ? 'bg-accent/20 text-accent font-medium'
                  : 'text-muted hover:text-white bg-surface-1 border border-white/8'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Subject filter */}
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="bg-surface-1 border border-white/8 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-accent/50 transition-all appearance-none"
        >
          {subjectOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-surface-2">{o.label}</option>
          ))}
        </select>
      </div>

      {deliveries.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No tienes entregas todavía."
          description="Crea tu primera entrega o hazlo desde el detalle de una materia."
        />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No hay entregas que coincidan con los filtros." />
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => {
            const subject = subjects.find((s) => s.id === d.subjectId);
            const risk = calcRisk(d, sections, checklistItems);
            const prog = calcProgress(d, sections, checklistItems);
            const days = daysRemaining(d.deadline);

            return (
              <div
                key={d.id}
                className="bg-surface-1 border border-white/8 rounded-2xl p-4 flex items-start gap-3 hover:border-white/20 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {subject && (
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{
                          color: SUBJECT_COLOR_MAP[subject.color],
                          backgroundColor: SUBJECT_COLOR_BG[subject.color],
                        }}
                      >
                        {subject.name}
                      </span>
                    )}
                    <StatusBadge status={d.status} />
                    <RiskBadge level={risk.level} />
                  </div>

                  <p className="font-medium text-white mb-1 truncate">{d.title}</p>

                  <div className="flex gap-3 text-xs text-muted mb-2 flex-wrap">
                    <span>{DELIVERY_TYPE_LABELS[d.type]}</span>
                    <span>·</span>
                    <span>{formatDate(d.deadline)}</span>
                    <span>·</span>
                    <span className={days < 0 ? 'text-red-400' : days <= 2 ? 'text-amber-400' : ''}>
                      {days < 0 ? `Vencida (${Math.abs(days)}d)` : days === 0 ? 'Hoy' : `${days}d restantes`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <ProgressBar value={prog.percentage} className="flex-1" />
                    <span className="text-xs text-muted w-10 text-right">{prog.percentage}%</span>
                  </div>
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => setDeleteId(d.id)}
                    className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                    title="Eliminar"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => navigate(`/entregas/${d.id}`)}
                    className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all"
                    title="Abrir"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva entrega" size="lg">
        <DeliveryForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Eliminar entrega"
        message="Se eliminará la entrega junto con todos sus apartados, dudas, referencias y checklist. Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </PageLayout>
  );
}
