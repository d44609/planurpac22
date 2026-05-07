import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, Archive, Trash2, Edit } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout, PageHeader } from '../components/layout/Layout';
import { Button, ConfirmDialog, EmptyState } from '../components/ui/Forms';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import SubjectForm from '../components/forms/SubjectForm';
import { calcProgress, formatDate, SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG } from '../utils';
import type { Subject } from '../types';

export default function SubjectsPage() {
  const store = useStoreCtx();
  const navigate = useNavigate();
  const { subjects, deliveries, sections, checklistItems } = store;

  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'activa' | 'archivada'>('activa');

  const filtered = useMemo(
    () => subjects.filter((s) => s.status === filter),
    [subjects, filter],
  );

  const handleCreate = (data: Parameters<typeof store.createSubject>[0]) => {
    store.createSubject(data);
    setShowForm(false);
  };

  const handleEdit = (data: Parameters<typeof store.updateSubject>[1]) => {
    if (editingSubject) {
      store.updateSubject(editingSubject.id, data);
      setEditingSubject(null);
    }
  };

  const handleDelete = () => {
    if (deleteId) {
      store.deleteSubject(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <PageLayout>
      <PageHeader
        title="Materias"
        subtitle="Gestiona tus asignaturas del semestre"
        action={
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Nueva materia
          </Button>
        }
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['activa', 'archivada'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${
              filter === f
                ? 'bg-accent/20 text-accent font-medium'
                : 'text-muted hover:text-white'
            }`}
          >
            {f === 'activa' ? 'Activas' : 'Archivadas'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="📚"
          title={filter === 'activa' ? 'No tienes materias activas.' : 'No tienes materias archivadas.'}
          description={filter === 'activa' ? 'Crea tu primera materia para empezar.' : ''}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              deliveriesCount={deliveries.filter((d) => d.subjectId === subject.id).length}
              pendingCount={deliveries.filter((d) => d.subjectId === subject.id && d.status !== 'completada').length}
              avgProgress={(() => {
                const subs = deliveries.filter((d) => d.subjectId === subject.id);
                if (!subs.length) return 0;
                return Math.round(subs.reduce((s, d) => s + calcProgress(d, sections, checklistItems).percentage, 0) / subs.length);
              })()}
              nextDeadline={(() => {
                const pending = deliveries.filter((d) => d.subjectId === subject.id && d.status !== 'completada');
                if (!pending.length) return undefined;
                return pending.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0].deadline;
              })()}
              onOpen={() => navigate(`/materias/${subject.id}`)}
              onEdit={() => setEditingSubject(subject)}
              onArchive={() => store.archiveSubject(subject.id)}
              onDelete={() => setDeleteId(subject.id)}
            />
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva materia">
        <SubjectForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editingSubject} onClose={() => setEditingSubject(null)} title="Editar materia">
        {editingSubject && (
          <SubjectForm
            initial={editingSubject}
            onSubmit={handleEdit}
            onCancel={() => setEditingSubject(null)}
          />
        )}
      </Modal>

      {/* Confirm delete */}
      <ConfirmDialog
        open={!!deleteId}
        title="Eliminar materia"
        message="Se eliminarán también todas las entregas, apartados, dudas y referencias asociadas. Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </PageLayout>
  );
}

// ---- SubjectCard ----

function SubjectCard({
  subject, deliveriesCount, pendingCount, avgProgress, nextDeadline,
  onOpen, onEdit, onArchive, onDelete,
}: {
  subject: Subject;
  deliveriesCount: number;
  pendingCount: number;
  avgProgress: number;
  nextDeadline?: string;
  onOpen: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="bg-surface-1 border border-white/8 rounded-2xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-lg"
            style={{ backgroundColor: SUBJECT_COLOR_BG[subject.color] }}
          >
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: SUBJECT_COLOR_MAP[subject.color] }} />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-white truncate">{subject.name}</h3>
            {subject.teacher && <p className="text-xs text-muted truncate">{subject.teacher}</p>}
          </div>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button onClick={onEdit} title="Editar" className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all">
            <Edit size={14} />
          </button>
          {subject.status === 'activa' && (
            <button onClick={onArchive} title="Archivar" className="p-1.5 text-muted hover:text-amber-400 hover:bg-amber-900/20 rounded-lg transition-all">
              <Archive size={14} />
            </button>
          )}
          <button onClick={onDelete} title="Eliminar" className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-xs text-muted">
        <span>{deliveriesCount} entregas</span>
        <span>{pendingCount} pendientes</span>
        {nextDeadline && <span>Próx: {formatDate(nextDeadline)}</span>}
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>Progreso medio</span>
          <span>{avgProgress}%</span>
        </div>
        <ProgressBar value={avgProgress} size="sm" />
      </div>

      {/* Open button */}
      <button
        onClick={onOpen}
        className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-sm text-white/70 hover:text-white transition-all border border-white/6 group"
      >
        Ver detalle
        <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
