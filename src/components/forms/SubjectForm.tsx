import { useState } from 'react';
import { Input, Textarea, Select, Button } from '../ui/Forms';
import type { Subject, SubjectColor } from '../../types';
import { SUBJECT_COLOR_MAP } from '../../utils';

const COLOR_OPTIONS: SubjectColor[] = ['blue', 'violet', 'emerald', 'amber', 'rose', 'cyan', 'indigo', 'orange'];

interface SubjectFormProps {
  initial?: Partial<Subject>;
  onSubmit: (data: {
    name: string;
    teacher?: string;
    color: SubjectColor;
    description?: string;
    notes?: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  onCancel: () => void;
}

export default function SubjectForm({ initial, onSubmit, onCancel }: SubjectFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [teacher, setTeacher] = useState(initial?.teacher ?? '');
  const [color, setColor] = useState<SubjectColor>(initial?.color ?? 'blue');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [startDate, setStartDate] = useState(initial?.startDate ?? '');
  const [endDate, setEndDate] = useState(initial?.endDate ?? '');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) { setError('El nombre es obligatorio.'); return; }
    onSubmit({
      name: name.trim(),
      teacher: teacher.trim() || undefined,
      color,
      description: description.trim() || undefined,
      notes: notes.trim() || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  };

  return (
    <div className="space-y-4">
      <Input
        label="Nombre *"
        value={name}
        onChange={(e) => { setName(e.target.value); setError(''); }}
        placeholder="Ej: Marketing Digital"
        error={error}
        autoFocus
      />
      <Input
        label="Profesor/a"
        value={teacher}
        onChange={(e) => setTeacher(e.target.value)}
        placeholder="Nombre del profesor/a"
      />

      {/* Color picker */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Color</span>
        <div className="flex gap-2 flex-wrap">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-surface-1 scale-110' : 'hover:scale-105'}`}
              style={{ backgroundColor: SUBJECT_COLOR_MAP[c] }}
              title={c}
            />
          ))}
        </div>
      </div>

      <Textarea
        label="Descripción"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descripción de la materia"
        rows={2}
      />
      <Textarea
        label="Notas generales"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notas, enlaces del campus, etc."
        rows={2}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Fecha de inicio"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <Input
          label="Fecha de fin"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit} className="flex-1">
          {initial?.id ? 'Guardar cambios' : 'Crear materia'}
        </Button>
      </div>
    </div>
  );
}
