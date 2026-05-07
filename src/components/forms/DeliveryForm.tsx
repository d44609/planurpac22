import { useState } from 'react';
import { Input, Textarea, Select, Button } from '../ui/Forms';
import type {
  Delivery, DeliveryType, DeliveryPriority, DeliveryStatus, DeliveryLanguage,
} from '../../types';
import { useStoreCtx } from '../../hooks/useStoreCtx';

interface DeliveryFormProps {
  initial?: Partial<Delivery>;
  defaultSubjectId?: string;
  onSubmit: (data: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const TYPE_OPTIONS = [
  { value: 'trabajo_escrito', label: 'Trabajo escrito' },
  { value: 'ejercicios_calculos', label: 'Ejercicios / Cálculos' },
  { value: 'practica_tecnica', label: 'Práctica técnica' },
  { value: 'presentacion', label: 'Presentación' },
  { value: 'examen_preparacion', label: 'Examen / Preparación' },
  { value: 'otro', label: 'Otro' },
];

const PRIORITY_OPTIONS = [
  { value: 'baja', label: 'Baja' },
  { value: 'media', label: 'Media' },
  { value: 'alta', label: 'Alta' },
];

const STATUS_OPTIONS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'casi_terminada', label: 'Casi terminada' },
  { value: 'completada', label: 'Completada' },
];

const LANGUAGE_OPTIONS = [
  { value: 'español', label: 'Español' },
  { value: 'catalan', label: 'Catalán' },
  { value: 'ingles', label: 'Inglés' },
  { value: 'otro', label: 'Otro' },
];

export default function DeliveryForm({ initial, defaultSubjectId, onSubmit, onCancel }: DeliveryFormProps) {
  const { subjects } = useStoreCtx();
  const activeSubjects = subjects.filter((s) => s.status === 'activa');

  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? defaultSubjectId ?? activeSubjects[0]?.id ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [deadline, setDeadline] = useState(initial?.deadline ?? '');
  const [type, setType] = useState<DeliveryType>(initial?.type ?? 'trabajo_escrito');
  const [priority, setPriority] = useState<DeliveryPriority>(initial?.priority ?? 'media');
  const [status, setStatus] = useState<DeliveryStatus>(initial?.status ?? 'pendiente');
  const [language, setLanguage] = useState<DeliveryLanguage>(initial?.language ?? 'español');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [statementText, setStatementText] = useState(initial?.statementText ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'El nombre es obligatorio.';
    if (!subjectId) e.subjectId = 'Debes seleccionar una materia.';
    if (!deadline) e.deadline = 'La fecha límite es obligatoria.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      subjectId,
      title: title.trim(),
      deadline,
      type,
      priority,
      status,
      language,
      description: description.trim() || undefined,
      statementText: statementText.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  const subjectOptions = activeSubjects.map((s) => ({ value: s.id, label: s.name }));
  if (subjectOptions.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm text-muted">No tienes materias activas. Crea una materia primero.</p>
        <Button variant="ghost" onClick={onCancel} className="mt-4">Cerrar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Input
        label="Nombre de la entrega *"
        value={title}
        onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
        placeholder="Ej: PAC 3 – Análisis de mercado"
        error={errors.title}
        autoFocus
      />

      <Select
        label="Materia *"
        value={subjectId}
        onChange={(e) => { setSubjectId(e.target.value); setErrors((p) => ({ ...p, subjectId: '' })); }}
        options={subjectOptions}
        error={errors.subjectId}
      />

      <Input
        label="Fecha límite *"
        type="date"
        value={deadline}
        onChange={(e) => { setDeadline(e.target.value); setErrors((p) => ({ ...p, deadline: '' })); }}
        error={errors.deadline}
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Tipo"
          value={type}
          onChange={(e) => setType(e.target.value as DeliveryType)}
          options={TYPE_OPTIONS}
        />
        <Select
          label="Idioma"
          value={language}
          onChange={(e) => setLanguage(e.target.value as DeliveryLanguage)}
          options={LANGUAGE_OPTIONS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Prioridad"
          value={priority}
          onChange={(e) => setPriority(e.target.value as DeliveryPriority)}
          options={PRIORITY_OPTIONS}
        />
        <Select
          label="Estado"
          value={status}
          onChange={(e) => setStatus(e.target.value as DeliveryStatus)}
          options={STATUS_OPTIONS}
        />
      </div>

      <Textarea
        label="Descripción general"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe brevemente la entrega"
        rows={2}
      />

      <Textarea
        label="Enunciado (opcional)"
        value={statementText}
        onChange={(e) => setStatementText(e.target.value)}
        placeholder="Pega aquí el enunciado completo"
        rows={3}
      />

      <Textarea
        label="Notas iniciales"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notas, ideas, etc."
        rows={2}
      />

      <div className="flex gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit} className="flex-1">
          {initial?.id ? 'Guardar cambios' : 'Crear entrega'}
        </Button>
      </div>
    </div>
  );
}
