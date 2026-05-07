import { useState } from 'react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { now } from '../utils';

export default function OnboardingPage() {
  const store = useStoreCtx();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Por favor, escribe tu nombre.'); return; }
    store.saveUserSettings({ userName: name.trim(), createdAt: now() });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface-0">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">📋</div>
          <h1 className="text-3xl font-semibold text-white tracking-tight">Entrega Clara</h1>
          <p className="text-muted mt-2 text-sm">Tu espacio para gestionar materias y entregas académicas</p>
        </div>

        {/* Card */}
        <div className="bg-surface-1 border border-white/10 rounded-2xl p-7 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-1">Bienvenido/a</h2>
          <p className="text-sm text-muted mb-6">Para empezar, ¿cómo te llamas?</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setError(''); }}
                placeholder="Tu nombre"
                autoFocus
                className="w-full bg-surface-2 border border-white/10 rounded-xl px-4 py-3 text-base text-white placeholder-muted focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all"
              />
              {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
            </div>
            <button
              type="submit"
              className="w-full bg-accent hover:bg-accent-dim text-white font-medium py-3 rounded-xl transition-all active:scale-[0.98]"
            >
              Empezar →
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted/50 mt-6">
          Todos los datos se guardan localmente en tu dispositivo.
        </p>
      </div>
    </div>
  );
}
