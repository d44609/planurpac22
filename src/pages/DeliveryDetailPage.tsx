import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit, Trash2, Plus, Check, X,
  ExternalLink,
} from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout } from '../components/layout/Layout';
import { Button, ConfirmDialog, EmptyState, Input, Textarea, Select } from '../components/ui/Forms';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge, RiskBadge, PriorityBadge, SectionStatusBadge, DoubtStatusBadge } from '../components/ui/Badges';
import DeliveryForm from '../components/forms/DeliveryForm';
import {
  calcProgress, calcRisk, getNextAction, formatDate, daysRemaining,
  DELIVERY_TYPE_LABELS, LANGUAGE_LABELS, SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG,
  REFERENCE_TYPE_LABELS,
} from '../utils';
import type {
  DeliverySection, Doubt, Reference, SectionStatus,
  SectionDifficulty, DoubtStatus, ReferenceType, Delivery,
} from '../types';


type TabKey = 'apartados' | 'dudas' | 'referencias' | 'checklist' | 'notas';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'apartados', label: 'Apartados' },
  { key: 'dudas', label: 'Dudas' },
  { key: 'referencias', label: 'Referencias' },
  { key: 'checklist', label: 'Checklist final' },
  { key: 'notas', label: 'Notas' },
];

export default function DeliveryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useStoreCtx();

  const delivery = store.deliveries.find((d) => d.id === id);
  const subject = delivery ? store.subjects.find((s) => s.id === delivery.subjectId) : null;

  const [tab, setTab] = useState<TabKey>('apartados');
  const [showEditForm, setShowEditForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const mySections = useMemo(
    () => store.sections.filter((s) => s.deliveryId === id).sort((a, b) => a.order - b.order),
    [store.sections, id],
  );
  const myDoubts = useMemo(
    () => store.doubts.filter((d) => d.deliveryId === id),
    [store.doubts, id],
  );
  const myRefs = useMemo(
    () => store.references.filter((r) => r.deliveryId === id),
    [store.references, id],
  );
  const myChecklist = useMemo(
    () => store.checklistItems.filter((c) => c.deliveryId === id),
    [store.checklistItems, id],
  );

  if (!delivery) {
    return (
      <PageLayout>
        <button onClick={() => navigate('/entregas')} className="flex items-center gap-2 text-muted hover:text-white mb-6 text-sm transition-colors">
          <ArrowLeft size={16} /> Volver a entregas
        </button>
        <EmptyState icon="❌" title="Entrega no encontrada." />
      </PageLayout>
    );
  }

  const risk = calcRisk(delivery, store.sections, store.checklistItems);
  const prog = calcProgress(delivery, store.sections, store.checklistItems);
  const nextAction = getNextAction(delivery, mySections, myDoubts, myChecklist);
  const days = daysRemaining(delivery.deadline);

  const handleEditSubmit = (data: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => {
    store.updateDelivery(delivery.id, data);
    setShowEditForm(false);
  };

  const handleDeleteDelivery = () => {
    store.deleteDelivery(delivery.id);
    navigate('/entregas');
  };

  return (
    <PageLayout>
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-muted hover:text-white mb-6 text-sm transition-colors"
      >
        <ArrowLeft size={16} /> Volver
      </button>

      {/* Header */}
      <div className="bg-surface-1 border border-white/8 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-2">
              {subject && (
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ color: SUBJECT_COLOR_MAP[subject.color], backgroundColor: SUBJECT_COLOR_BG[subject.color] }}
                >
                  {subject.name}
                </span>
              )}
              <StatusBadge status={delivery.status} />
              <RiskBadge level={risk.level} />
              <PriorityBadge priority={delivery.priority} />
            </div>
            <h1 className="text-xl font-semibold text-white">{delivery.title}</h1>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button variant="secondary" size="sm" onClick={() => setShowEditForm(true)}>
              <Edit size={14} /> Editar
            </Button>
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
          <div>
            <p className="text-xs text-muted mb-0.5">Fecha límite</p>
            <p className="text-white">{formatDate(delivery.deadline)}</p>
          </div>
          <div>
            <p className="text-xs text-muted mb-0.5">Días restantes</p>
            <p className={`font-medium ${days < 0 ? 'text-red-400' : days <= 2 ? 'text-amber-400' : 'text-white'}`}>
              {days < 0 ? `Vencida (${Math.abs(days)}d)` : days === 0 ? 'Hoy' : `${days} días`}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted mb-0.5">Tipo</p>
            <p className="text-white">{DELIVERY_TYPE_LABELS[delivery.type]}</p>
          </div>
          <div>
            <p className="text-xs text-muted mb-0.5">Idioma</p>
            <p className="text-white">{LANGUAGE_LABELS[delivery.language]}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-muted mb-1.5">
            <span>Progreso ({prog.completedSections}/{prog.totalSections} apartados)</span>
            <span>{prog.percentage}%</span>
          </div>
          <ProgressBar value={prog.percentage} size="md" />
        </div>

        {/* Next action */}
        <div className="bg-surface-2 rounded-xl px-4 py-3 text-sm text-white/80 border border-white/6">
          <span className="text-xs text-muted block mb-1 uppercase tracking-wide font-medium">Próxima acción</span>
          {nextAction}
        </div>

        {delivery.description && (
          <p className="text-sm text-muted mt-4 border-t border-white/8 pt-4">{delivery.description}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-1 border border-white/8 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm transition-all ${
              tab === key ? 'bg-accent/20 text-accent font-medium' : 'text-muted hover:text-white'
            }`}
          >
            {label}
            {key === 'apartados' && mySections.length > 0 && (
              <span className="ml-1.5 text-xs opacity-60">{mySections.length}</span>
            )}
            {key === 'dudas' && myDoubts.length > 0 && (
              <span className="ml-1.5 text-xs opacity-60">{myDoubts.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'apartados' && (
        <SectionsTab
          deliveryId={delivery.id}
          sections={mySections}
          store={store}
        />
      )}
      {tab === 'dudas' && (
        <DoubtsTab
          deliveryId={delivery.id}
          doubts={myDoubts}
          sections={mySections}
          store={store}
        />
      )}
      {tab === 'referencias' && (
        <ReferencesTab
          deliveryId={delivery.id}
          references={myRefs}
          store={store}
        />
      )}
      {tab === 'checklist' && (
        <ChecklistTab
          deliveryId={delivery.id}
          items={myChecklist}
          store={store}
        />
      )}
      {tab === 'notas' && (
        <NotasTab delivery={delivery} store={store} />
      )}

      {/* Edit modal */}
      <Modal open={showEditForm} onClose={() => setShowEditForm(false)} title="Editar entrega" size="lg">
        <DeliveryForm
          initial={delivery}
          onSubmit={handleEditSubmit}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>

      {/* Statement modal can be added later */}
      <ConfirmDialog
        open={confirmDelete}
        title="Eliminar entrega"
        message="Se eliminará esta entrega y todos sus datos asociados. Esta acción no se puede deshacer."
        onConfirm={handleDeleteDelivery}
        onCancel={() => setConfirmDelete(false)}
      />
    </PageLayout>
  );
}

// =============================================
// SECTIONS TAB
// =============================================

function SectionsTab({ deliveryId, sections, store }: {
  deliveryId: string;
  sections: DeliverySection[];
  store: ReturnType<typeof useStoreCtx>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const editing = sections.find((s) => s.id === editingId);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted">{sections.length} apartado(s)</p>
        <Button variant="primary" size="sm" onClick={() => setShowForm(true)}>
          <Plus size={14} /> Añadir apartado
        </Button>
      </div>

      {sections.length === 0 ? (
        <EmptyState
          icon="📝"
          title="Añade los apartados principales de esta entrega"
          description="Los apartados se usarán para calcular el progreso."
        />
      ) : (
        <div className="space-y-3">
          {sections.map((s) => (
            <SectionCard
              key={s.id}
              section={s}
              onEdit={() => setEditingId(s.id)}
              onDelete={() => setDeleteId(s.id)}
              onStatusChange={(status) => store.setSectionStatus(s.id, status)}
            />
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nuevo apartado">
        <SectionForm
          onSubmit={(data) => { store.createSection({ deliveryId, ...data }); setShowForm(false); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      <Modal open={!!editingId} onClose={() => setEditingId(null)} title="Editar apartado">
        {editing && (
          <SectionForm
            initial={editing}
            onSubmit={(data) => { store.updateSection(editing.id, data); setEditingId(null); }}
            onCancel={() => setEditingId(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Eliminar apartado"
        message="¿Eliminar este apartado?"
        onConfirm={() => { if (deleteId) { store.deleteSection(deleteId); setDeleteId(null); } }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

function SectionCard({ section, onEdit, onDelete, onStatusChange }: {
  section: DeliverySection;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: SectionStatus) => void;
}) {
  const DIFF_LABEL: Record<string, string> = { baja: 'Dif. baja', media: 'Dif. media', alta: 'Dif. alta' };
  const NEXT_STATUS: Record<SectionStatus, SectionStatus> = {
    pendiente: 'en_proceso', en_proceso: 'completado', completado: 'pendiente',
  };

  return (
    <div className="bg-surface-1 border border-white/8 rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <SectionStatusBadge status={section.status} />
            <span className="text-xs text-muted">{DIFF_LABEL[section.difficulty]}</span>
            {section.estimatedTime && (
              <span className="text-xs text-muted">⏱ {section.estimatedTime}</span>
            )}
          </div>
          <p className="font-medium text-white">{section.title}</p>
          {section.description && <p className="text-sm text-muted mt-1">{section.description}</p>}
          {section.notes && <p className="text-xs text-muted/70 mt-1 italic">{section.notes}</p>}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button onClick={() => onStatusChange(NEXT_STATUS[section.status])} title="Cambiar estado" className="p-1.5 text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all">
            <Check size={14} />
          </button>
          <button onClick={onEdit} className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all">
            <Edit size={14} />
          </button>
          <button onClick={onDelete} className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionForm({ initial, onSubmit, onCancel }: {
  initial?: Partial<DeliverySection>;
  onSubmit: (data: { title: string; description?: string; difficulty: SectionDifficulty; estimatedTime?: string; notes?: string }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [difficulty, setDifficulty] = useState<SectionDifficulty>(initial?.difficulty ?? 'media');
  const [estimatedTime, setEstimatedTime] = useState(initial?.estimatedTime ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState('');

  return (
    <div className="space-y-4">
      <Input label="Título *" value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} placeholder="Ej: Introducción y contexto" error={error} autoFocus />
      <Textarea label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Qué debe incluir este apartado" />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Dificultad" value={difficulty} onChange={(e) => setDifficulty(e.target.value as SectionDifficulty)} options={[{ value: 'baja', label: 'Baja' }, { value: 'media', label: 'Media' }, { value: 'alta', label: 'Alta' }]} />
        <Input label="Tiempo estimado" value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} placeholder="Ej: 2h" />
      </div>
      <Textarea label="Notas" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notas sobre este apartado" />
      <div className="flex gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button variant="primary" onClick={() => { if (!title.trim()) { setError('El título es obligatorio.'); return; } onSubmit({ title: title.trim(), description: description.trim() || undefined, difficulty, estimatedTime: estimatedTime.trim() || undefined, notes: notes.trim() || undefined }); }} className="flex-1">
          {initial?.id ? 'Guardar' : 'Añadir'}
        </Button>
      </div>
    </div>
  );
}

// =============================================
// DOUBTS TAB
// =============================================

function DoubtsTab({ deliveryId, doubts, sections, store }: {
  deliveryId: string;
  doubts: Doubt[];
  sections: DeliverySection[];
  store: ReturnType<typeof useStoreCtx>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<DoubtStatus | 'todas'>('todas');

  const filtered = doubts.filter((d) => filterStatus === 'todas' || d.status === filterStatus);
  const editing = doubts.find((d) => d.id === editingId);

  return (
    <div>
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <div className="flex gap-2">
          {(['todas', 'pendiente', 'resuelta', 'preguntar_profesor'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-3 py-1 rounded-full text-xs transition-all ${
                filterStatus === f ? 'bg-accent/20 text-accent' : 'text-muted hover:text-white bg-surface-1 border border-white/8'
              }`}
            >
              {f === 'todas' ? 'Todas' : f === 'pendiente' ? 'Pendientes' : f === 'resuelta' ? 'Resueltas' : 'Preguntar'}
            </button>
          ))}
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(true)}>
          <Plus size={14} /> Añadir duda
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="❓" title="No hay dudas registradas para esta entrega." />
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => {
            const relSection = sections.find((s) => s.id === d.sectionId);
            return (
              <div key={d.id} className="bg-surface-1 border border-white/8 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <DoubtStatusBadge status={d.status} />
                      {relSection && <span className="text-xs text-muted">§ {relSection.title}</span>}
                    </div>
                    <p className="font-medium text-white mb-1">{d.question}</p>
                    {d.answer && <p className="text-sm text-emerald-300 mt-2">✓ {d.answer}</p>}
                    {d.source && (
                      <p className="text-xs text-muted mt-1">Fuente: {d.source}</p>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => setEditingId(d.id)} className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all">
                      <Edit size={14} />
                    </button>
                    <button onClick={() => setDeleteId(d.id)} className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva duda">
        <DoubtForm sections={sections} onSubmit={(data) => { store.createDoubt({ deliveryId, ...data }); setShowForm(false); }} onCancel={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editingId} onClose={() => setEditingId(null)} title="Editar duda">
        {editing && (
          <DoubtForm
            initial={editing}
            sections={sections}
            onSubmit={(data) => { store.updateDoubt(editing.id, data); setEditingId(null); }}
            onCancel={() => setEditingId(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Eliminar duda"
        message="¿Eliminar esta duda?"
        onConfirm={() => { if (deleteId) { store.deleteDoubt(deleteId); setDeleteId(null); } }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

function DoubtForm({ initial, sections, onSubmit, onCancel }: {
  initial?: Partial<Doubt>;
  sections: DeliverySection[];
  onSubmit: (data: { question: string; sectionId?: string; status: DoubtStatus; answer?: string; source?: string }) => void;
  onCancel: () => void;
}) {
  const [question, setQuestion] = useState(initial?.question ?? '');
  const [sectionId, setSectionId] = useState(initial?.sectionId ?? '');
  const [status, setStatus] = useState<DoubtStatus>(initial?.status ?? 'pendiente');
  const [answer, setAnswer] = useState(initial?.answer ?? '');
  const [source, setSource] = useState(initial?.source ?? '');
  const [error, setError] = useState('');

  const sectionOptions = [{ value: '', label: '— Sin apartado —' }, ...sections.map((s) => ({ value: s.id, label: s.title }))];

  return (
    <div className="space-y-4">
      <Textarea label="Pregunta / Duda *" value={question} onChange={(e) => { setQuestion(e.target.value); setError(''); }} rows={2} placeholder="¿Qué no tienes claro?" error={error} autoFocus />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Apartado relacionado" value={sectionId} onChange={(e) => setSectionId(e.target.value)} options={sectionOptions} />
        <Select label="Estado" value={status} onChange={(e) => setStatus(e.target.value as DoubtStatus)} options={[{ value: 'pendiente', label: 'Pendiente' }, { value: 'resuelta', label: 'Resuelta' }, { value: 'preguntar_profesor', label: 'Preguntar al profesor' }]} />
      </div>
      <Textarea label="Respuesta / Solución" value={answer} onChange={(e) => setAnswer(e.target.value)} rows={2} placeholder="Cuando la resuelvas, escribe aquí la respuesta" />
      <Input label="Fuente o enlace" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Apuntes pág. 42, URL, etc." />
      <div className="flex gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button variant="primary" onClick={() => { if (!question.trim()) { setError('La pregunta es obligatoria.'); return; } onSubmit({ question: question.trim(), sectionId: sectionId || undefined, status, answer: answer.trim() || undefined, source: source.trim() || undefined }); }} className="flex-1">
          {initial?.id ? 'Guardar' : 'Añadir'}
        </Button>
      </div>
    </div>
  );
}

// =============================================
// REFERENCES TAB
// =============================================

function ReferencesTab({ deliveryId, references, store }: {
  deliveryId: string;
  references: Reference[];
  store: ReturnType<typeof useStoreCtx>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const editing = references.find((r) => r.id === editingId);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted">{references.length} referencia(s)</p>
        <Button variant="primary" size="sm" onClick={() => setShowForm(true)}>
          <Plus size={14} /> Añadir referencia
        </Button>
      </div>

      {references.length === 0 ? (
        <EmptyState icon="📎" title="No has añadido referencias todavía." />
      ) : (
        <div className="space-y-3">
          {references.map((r) => (
            <div key={r.id} className="bg-surface-1 border border-white/8 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-3 text-slate-300">
                      {REFERENCE_TYPE_LABELS[r.type]}
                    </span>
                    {r.location && <span className="text-xs text-muted">{r.location}</span>}
                  </div>
                  <p className="font-medium text-white">{r.title}</p>
                  {r.description && <p className="text-sm text-muted mt-1">{r.description}</p>}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline mt-1">
                      <ExternalLink size={11} /> Abrir enlace
                    </a>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setEditingId(r.id)} className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-all"><Edit size={14} /></button>
                  <button onClick={() => setDeleteId(r.id)} className="p-1.5 text-muted hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva referencia">
        <ReferenceForm onSubmit={(data) => { store.createReference({ deliveryId, ...data }); setShowForm(false); }} onCancel={() => setShowForm(false)} />
      </Modal>
      <Modal open={!!editingId} onClose={() => setEditingId(null)} title="Editar referencia">
        {editing && (
          <ReferenceForm initial={editing} onSubmit={(data) => { store.updateReference(editing.id, data); setEditingId(null); }} onCancel={() => setEditingId(null)} />
        )}
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Eliminar referencia" message="¿Eliminar esta referencia?" onConfirm={() => { if (deleteId) { store.deleteReference(deleteId); setDeleteId(null); } }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}

function ReferenceForm({ initial, onSubmit, onCancel }: {
  initial?: Partial<Reference>;
  onSubmit: (data: { title: string; type: ReferenceType; description?: string; url?: string; location?: string }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [type, setType] = useState<ReferenceType>(initial?.type ?? 'web');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [error, setError] = useState('');

  return (
    <div className="space-y-4">
      <Input label="Título *" value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} error={error} placeholder="Nombre del recurso" autoFocus />
      <Select label="Tipo" value={type} onChange={(e) => setType(e.target.value as ReferenceType)} options={Object.entries(REFERENCE_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
      <Textarea label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Descripción breve del recurso" />
      <Input label="Enlace (URL)" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." type="url" />
      <Input label="Página / Ubicación" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Pág. 42, Módulo 3, etc." />
      <div className="flex gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button variant="primary" onClick={() => { if (!title.trim()) { setError('El título es obligatorio.'); return; } onSubmit({ title: title.trim(), type, description: description.trim() || undefined, url: url.trim() || undefined, location: location.trim() || undefined }); }} className="flex-1">
          {initial?.id ? 'Guardar' : 'Añadir'}
        </Button>
      </div>
    </div>
  );
}

// =============================================
// CHECKLIST TAB
// =============================================

function ChecklistTab({ deliveryId, items, store }: {
  deliveryId: string;
  items: ReturnType<typeof useStoreCtx>['checklistItems'];
  store: ReturnType<typeof useStoreCtx>;
}) {
  const [newText, setNewText] = useState('');
  const completed = items.filter((i) => i.completed).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted">{completed}/{items.length} completados</p>
      </div>
      <ProgressBar value={items.length ? Math.round((completed / items.length) * 100) : 0} size="md" className="mb-6" />

      <div className="space-y-2 mb-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 bg-surface-1 border border-white/8 rounded-xl group"
          >
            <button
              onClick={() => store.toggleChecklistItem(item.id)}
              className={`w-5 h-5 rounded-md border flex-shrink-0 flex items-center justify-center transition-all ${
                item.completed ? 'bg-emerald-500 border-emerald-500' : 'border-white/20 hover:border-accent/50'
              }`}
            >
              {item.completed && <Check size={12} className="text-white" />}
            </button>
            <span className={`flex-1 text-sm transition-all ${item.completed ? 'line-through text-muted' : 'text-white/80'}`}>
              {item.text}
            </span>
            {!item.isDefault && (
              <button
                onClick={() => store.deleteChecklistItem(item.id)}
                className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all p-1 rounded"
              >
                <X size={13} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add custom item */}
      <div className="flex gap-2">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newText.trim()) {
              store.addChecklistItem(deliveryId, newText.trim());
              setNewText('');
            }
          }}
          placeholder="Añadir ítem personalizado... (Enter para guardar)"
          className="flex-1 bg-surface-1 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent/50 transition-all"
        />
        <Button
          variant="secondary"
          onClick={() => {
            if (newText.trim()) {
              store.addChecklistItem(deliveryId, newText.trim());
              setNewText('');
            }
          }}
        >
          <Plus size={14} />
        </Button>
      </div>
    </div>
  );
}

// =============================================
// NOTES TAB
// =============================================

function NotasTab({ delivery, store }: { delivery: Delivery; store: ReturnType<typeof useStoreCtx> }) {
  const [notes, setNotes] = useState(delivery.notes ?? '');
  const [saved, setSaved] = useState(true);

  const handleChange = (val: string) => {
    setNotes(val);
    setSaved(false);
  };

  const handleSave = () => {
    store.updateDelivery(delivery.id, { notes });
    setSaved(true);
  };

  return (
    <div>
      <Textarea
        value={notes}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Escribe aquí todas las notas, ideas, recordatorios o información relevante para esta entrega..."
        rows={14}
      />
      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-muted">{saved ? '✓ Guardado' : 'Sin guardar'}</p>
        <Button variant="primary" size="sm" onClick={handleSave} disabled={saved}>
          Guardar notas
        </Button>
      </div>
    </div>
  );
}
