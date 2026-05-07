import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, ChevronRight, Trash2 } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout } from '../components/layout/Layout';
import { Button, ConfirmDialog, EmptyState } from '../components/ui/Forms';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge, RiskBadge } from '../components/ui/Badges';
import DeliveryForm from '../components/forms/DeliveryForm';
import {
  calcProgress, calcRisk, formatDate, daysRemaining,
  SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG, DELIVERY_TYPE_LABELS,
} from '../utils';
import type { Delivery } from '../types';

export default function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useStoreCtx();

  const subject = store.subjects.find((s) => s.id === id);
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [deleteDeliveryId, setDeleteDeliveryId] = useState<string | null>(null);

  const myDeliveries = useMemo(
    () => store.deliveries.filter((d) => d.subjectId === id)
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
    [store.deliveries, id],
  );

  const myDoubts = useMemo(() => {
    const deliveryIds = myDeliveries.map((d) => d.id);
    return store.doubts.filter((d) => deliveryIds.includes(d.deliveryId) && d.status === 'pendiente');
  }, [store.doubts, myDeliveries]);

  if (!subject) {
    return (
      <PageLayout>
        <button onClick={() => navigate('/materias')} className="flex items-center gap-2 text-muted hover:text-white mb-6 text-sm transition-colors">
          <ArrowLeft size={16} /> Volver a materias
        </button>
        <EmptyState icon="❌" title="Materia no encontrada." />
      </PageLayout>
    );
  }

  const avgProgress = myDeliveries.length === 0 ? 0
    : Math.round(myDeliveries.reduce((s, d) => s + calcProgress(d, store.sections, store.checklistItems).percentage, 0) / myDeliveries.length);

  const handleCreateDelivery = (data: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => {
    const delivery = store.createDelivery({ ...data, subjectId: subject.id });
    setShowDeliveryForm(false);
    navigate(`/entregas/${delivery.id}`);
  };

  return (
    <PageLayout>
      <button
        onClick={() => navigate('/materias')}
        className="flex items-center gap-2 text-muted hover:text-white mb-6 text-sm transition-colors"
      >
        <ArrowLeft size={16} /> Materias
      </button>

      {/* Subject header */}
      <div className="bg-surface-1 border border-white/8 rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-4 mb-4">
          <div
            className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center"
            style={{ backgroundColor: SUBJECT_COLOR_BG[subject.color] }}
          >
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: SUBJECT_COLOR_MAP[subject.color] }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-white">{subject.name}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full ${subject.status === 'activa' ? 'bg-emerald-900/50 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>
                {subject.status === 'activa' ? 'Activa' : 'Archivada'}
              </span>
            </div>
            {subject.teacher && <p className="text-sm text-muted mt-0.5">{subject.teacher}</p>}
            {subject.description && <p className="text-sm text-white/60 mt-2">{subject.description}</p>}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 text-sm mb-4">
          <div>
            <p className="text-xs text-muted mb-0.5">Entregas</p>
            <p className="text-white font-medium">{myDeliveries.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted mb-0.5">Pendientes</p>
            <p className="text-white font-medium">{myDeliveries.filter((d) => d.status !== 'completada').length}</p>
          </div>
          <div>
            <p className="text-xs text-muted mb-0.5">Dudas abiertas</p>
            <p className="text-white font-medium">{myDoubts.length}</p>
          </div>
        </div>

        <div className="mb-1.5 text-xs text-muted flex justify-between">
          <span>Progreso medio</span>
          <span>{avgProgress}%</span>
        </div>
        <ProgressBar value={avgProgress} size="md" />

        {subject.notes && (
          <div className="mt-4 pt-4 border-t border-white/8">
            <p className="text-xs text-muted mb-1 uppercase tracking-wide font-medium">Notas generales</p>
            <p className="text-sm text-white/60">{subject.notes}</p>
          </div>
        )}
      </div>

      {/* Deliveries */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Entregas</h2>
        <Button variant="primary" size="sm" onClick={() => setShowDeliveryForm(true)}>
          <Plus size={14} /> Nueva entrega
        </Button>
      </div>

      {myDeliveries.length === 0 ? (
        <EmptyState icon="📋" title="Todavía no hay entregas en esta materia." />
      ) : (
        <div className="space-y-3">
          {myDeliveries.map((d) => {
            const risk = calcRisk(d, store.sections, store.checklistItems);
            const prog = calcProgress(d, store.sections, store.checklistItems);
            const days = daysRemaining(d.deadline);

            return (
              <div
                key={d.id}
                className="bg-surface-1 border border-white/8 rounded-2xl p-4 flex items-start gap-3 hover:border-white/20 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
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
                      {days < 0 ? `Vencida` : days === 0 ? 'Hoy' : `${days}d restantes`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ProgressBar value={prog.percentage} className="flex-1" />
                    <span className="text-xs text-muted w-10 text-right">{prog.percentage}%</span>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setDeleteDeliveryId(d.id)} className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                    <Trash2 size={14} />
                  </button>
                  <button onClick={() => navigate(`/entregas/${d.id}`)} className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all">
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showDeliveryForm} onClose={() => setShowDeliveryForm(false)} title="Nueva entrega" size="lg">
        <DeliveryForm
          defaultSubjectId={subject.id}
          onSubmit={handleCreateDelivery}
          onCancel={() => setShowDeliveryForm(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteDeliveryId}
        title="Eliminar entrega"
        message="Se eliminará la entrega y todos sus datos. Esta acción no se puede deshacer."
        onConfirm={() => { if (deleteDeliveryId) { store.deleteDelivery(deleteDeliveryId); setDeleteDeliveryId(null); } }}
        onCancel={() => setDeleteDeliveryId(null)}
      />
    </PageLayout>
  );
}
