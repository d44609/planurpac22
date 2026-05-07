import { useState, useRef } from 'react';
import { Download, Upload, Trash2, User, Info, AlertTriangle } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout, PageHeader } from '../components/layout/Layout';
import { Button, Input, ConfirmDialog } from '../components/ui/Forms';
import { downloadJSON, readJSONFile, validateImportedStore } from '../utils';
import type { AppStore } from '../types';
import { now } from '../utils';

export default function SettingsPage() {
  const store = useStoreCtx();
  const [userName, setUserName] = useState(store.userSettings?.userName ?? '');
  const [nameSaved, setNameSaved] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveName = () => {
    if (!userName.trim()) return;
    store.saveUserSettings({
      userName: userName.trim(),
      createdAt: store.userSettings?.createdAt ?? now(),
    });
    setNameSaved(true);
  };

  const handleExport = () => {
    const data = store.exportData();
    const filename = `entrega-clara-backup-${new Date().toISOString().slice(0, 10)}.json`;
    downloadJSON(data, filename);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess('');
    try {
      const data = await readJSONFile(file);
      if (!validateImportedStore(data)) {
        setImportError('El archivo no tiene el formato correcto de Entrega Clara.');
        return;
      }
      store.importData(data as AppStore);
      setImportSuccess('✓ Datos importados correctamente.');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Error al importar.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearAll = () => {
    store.clearAll();
    setConfirmClear(false);
    // Reload to show onboarding
    window.location.reload();
  };

  const stats = {
    subjects: store.subjects.length,
    deliveries: store.deliveries.length,
    sections: store.sections.length,
    doubts: store.doubts.length,
  };

  return (
    <PageLayout>
      <PageHeader title="Ajustes" subtitle="Configuración y gestión de datos" />

      <div className="space-y-6 max-w-xl">

        {/* User name */}
        <section className="bg-surface-1 border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-accent" />
            <h2 className="font-semibold text-white">Nombre de usuario</h2>
          </div>
          <div className="flex gap-3">
            <Input
              value={userName}
              onChange={(e) => { setUserName(e.target.value); setNameSaved(false); }}
              placeholder="Tu nombre"
              className="flex-1"
            />
            <Button
              variant="primary"
              onClick={handleSaveName}
              disabled={nameSaved || !userName.trim()}
            >
              Guardar
            </Button>
          </div>
          {nameSaved && store.userSettings && (
            <p className="text-xs text-muted mt-2">
              Guardado como <span className="text-accent">{store.userSettings.userName}</span>
            </p>
          )}
        </section>

        {/* Data management */}
        <section className="bg-surface-1 border border-white/8 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-1">Gestión de datos</h2>
          <p className="text-xs text-muted mb-5">
            Todos los datos se guardan localmente en tu navegador. Exporta copias de seguridad regularmente.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-6 p-4 bg-surface-2 rounded-xl">
            <div className="text-center">
              <div className="text-lg font-semibold text-white">{stats.subjects}</div>
              <div className="text-xs text-muted">Materias</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-white">{stats.deliveries}</div>
              <div className="text-xs text-muted">Entregas</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-white">{stats.sections}</div>
              <div className="text-xs text-muted">Apartados</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-white">{stats.doubts}</div>
              <div className="text-xs text-muted">Dudas</div>
            </div>
          </div>

          <div className="space-y-3">
            {/* Export */}
            <button
              onClick={handleExport}
              className="w-full flex items-center gap-3 p-4 bg-surface-2 hover:bg-surface-3 rounded-xl transition-all text-left border border-white/6 group"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-900/40 flex items-center justify-center flex-shrink-0">
                <Download size={15} className="text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Exportar copia de seguridad</p>
                <p className="text-xs text-muted">Descarga un archivo JSON con todos tus datos</p>
              </div>
            </button>

            {/* Import */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 p-4 bg-surface-2 hover:bg-surface-3 rounded-xl transition-all text-left border border-white/6"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
                <Upload size={15} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Importar copia de seguridad</p>
                <p className="text-xs text-muted">Restaura datos desde un archivo JSON</p>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />

            {importError && (
              <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-800/40 rounded-xl">
                <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-300">{importError}</p>
              </div>
            )}
            {importSuccess && (
              <div className="p-3 bg-emerald-900/20 border border-emerald-800/40 rounded-xl">
                <p className="text-xs text-emerald-300">{importSuccess}</p>
              </div>
            )}
          </div>
        </section>

        {/* Danger zone */}
        <section className="bg-surface-1 border border-red-900/30 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-red-400" />
            <h2 className="font-semibold text-red-400">Zona peligrosa</h2>
          </div>
          <p className="text-xs text-muted mb-4">
            Borrar todos los datos eliminará permanentemente materias, entregas, apartados, dudas, referencias y el checklist. Esta acción no se puede deshacer.
          </p>
          <Button variant="danger" onClick={() => setConfirmClear(true)}>
            <Trash2 size={14} /> Borrar todos los datos
          </Button>
        </section>

        {/* About */}
        <section className="bg-surface-1 border border-white/8 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <Info size={16} className="text-muted" />
            <h2 className="font-semibold text-white">Sobre Entrega Clara</h2>
          </div>
          <p className="text-sm text-muted leading-relaxed">
            Entrega Clara es una aplicación personal para organizar materias y entregas académicas.
            Todos los datos se guardan localmente en tu navegador mediante localStorage.
          </p>
          <div className="mt-4 space-y-1 text-xs text-muted font-mono">
            <p>Versión: 1.0.0</p>
            <p>Stack: React + TypeScript + Vite + Tailwind</p>
            <p>Almacenamiento: localStorage (sin backend)</p>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="¿Borrar todos los datos?"
        message="Esta acción eliminará TODOS tus datos de forma permanente. Se recomienda exportar una copia de seguridad antes."
        confirmLabel="Sí, borrar todo"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />
    </PageLayout>
  );
}
