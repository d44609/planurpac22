import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BookOpen, ClipboardList, CheckCircle, TrendingUp, ChevronRight } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout, PageHeader } from '../components/layout/Layout';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge, RiskBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/Forms';
import {
  calcProgress, calcRisk, getGlobalRecommendation,
  formatDateShort, daysRemaining, SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG,
} from '../utils';
import type { Delivery } from '../types';

export default function DashboardPage() {
  const store = useStoreCtx();
  const navigate = useNavigate();

  const {
    userSettings, subjects, deliveries, sections, checklistItems,
  } = store;

  const activeSubjects = useMemo(() => subjects.filter((s) => s.status === 'activa'), [subjects]);

  const pendingDeliveries = useMemo(
    () => deliveries.filter((d) => d.status !== 'completada'),
    [deliveries],
  );

  const completedThisMonth = useMemo(() => {
    const now = new Date();
    return deliveries.filter((d) => {
      if (d.status !== 'completada') return false;
      const u = new Date(d.updatedAt);
      return u.getMonth() === now.getMonth() && u.getFullYear() === now.getFullYear();
    }).length;
  }, [deliveries]);

  const highRiskDeliveries = useMemo(
    () => pendingDeliveries.filter((d) => calcRisk(d, sections, checklistItems).level === 'alto'),
    [pendingDeliveries, sections, checklistItems],
  );

  const urgentDeliveries = useMemo((): Delivery[] => {
    return [...pendingDeliveries]
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0, 3);
  }, [pendingDeliveries]);

  const recommendation = useMemo(
    () => getGlobalRecommendation(deliveries, sections, checklistItems),
    [deliveries, sections, checklistItems],
  );

  const globalProgress = useMemo(() => {
    if (deliveries.length === 0) return 0;
    const avg = deliveries.reduce((sum, d) => {
      return sum + calcProgress(d, sections, checklistItems).percentage;
    }, 0);
    return Math.round(avg / deliveries.length);
  }, [deliveries, sections, checklistItems]);

  const isEmpty = deliveries.length === 0 && subjects.length === 0;

  return (
    <PageLayout>
      <PageHeader
        title={`Hola, ${userSettings?.userName ?? 'usuario'} 👋`}
        subtitle="Esto es lo que tienes hoy"
      />

      {isEmpty ? (
        <EmptyState
          icon="📚"
          title="No tienes materias ni entregas todavía."
          description="Crea tu primera materia para empezar a organizar tus entregas."
        />
      ) : (
        <div className="space-y-8">
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Materias activas"
              value={activeSubjects.length}
              icon={<BookOpen size={18} />}
              color="text-accent"
            />
            <StatCard
              label="Pendientes"
              value={pendingDeliveries.length}
              icon={<ClipboardList size={18} />}
              color="text-blue-400"
            />
            <StatCard
              label="Riesgo alto"
              value={highRiskDeliveries.length}
              icon={<AlertTriangle size={18} />}
              color={highRiskDeliveries.length > 0 ? 'text-red-400' : 'text-muted'}
            />
            <StatCard
              label="Completadas (mes)"
              value={completedThisMonth}
              icon={<CheckCircle size={18} />}
              color="text-emerald-400"
            />
          </div>

          {/* Progress + Recommendation */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Global progress */}
            <div className="bg-surface-1 border border-white/8 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={16} className="text-accent" />
                <span className="text-sm font-medium text-white/80">Progreso global</span>
              </div>
              <div className="flex items-end gap-3">
                <span className="text-3xl font-semibold text-white">{globalProgress}%</span>
                <span className="text-sm text-muted mb-1">de {deliveries.length} entrega(s)</span>
              </div>
              <ProgressBar value={globalProgress} size="md" className="mt-3" />
            </div>

            {/* Recommendation */}
            <div className="bg-surface-1 border border-white/8 rounded-2xl p-5">
              <p className="text-xs font-medium text-muted uppercase tracking-wide mb-3">Próxima acción recomendada</p>
              <p className="text-sm text-white/80 leading-relaxed">{recommendation}</p>
            </div>
          </div>

          {/* Urgent deliveries */}
          {urgentDeliveries.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4">
                Entregas urgentes
              </h2>
              <div className="space-y-3">
                {urgentDeliveries.map((d) => {
                  const subject = subjects.find((s) => s.id === d.subjectId);
                  const risk = calcRisk(d, sections, checklistItems);
                  const prog = calcProgress(d, sections, checklistItems);
                  const days = daysRemaining(d.deadline);
                  return (
                    <button
                      key={d.id}
                      onClick={() => navigate(`/entregas/${d.id}`)}
                      className="w-full text-left bg-surface-1 border border-white/8 rounded-2xl p-4 hover:border-accent/30 hover:bg-surface-2 transition-all group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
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
                            <RiskBadge level={risk.level} />
                          </div>
                          <p className="font-medium text-white truncate">{d.title}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-muted">
                              {days < 0 ? `Vencida hace ${Math.abs(days)}d` : days === 0 ? 'Vence hoy' : `${days} día(s)`}
                            </span>
                            <span className="text-xs text-muted">{formatDateShort(d.deadline)}</span>
                          </div>
                          <ProgressBar value={prog.percentage} className="mt-2" />
                        </div>
                        <ChevronRight size={16} className="text-muted group-hover:text-accent transition-colors mt-1 flex-shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* By subject */}
          {activeSubjects.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4">
                Por materia
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {activeSubjects.map((subject) => {
                  const subDeliveries = deliveries.filter((d) => d.subjectId === subject.id);
                  const pendingCount = subDeliveries.filter((d) => d.status !== 'completada').length;
                  const avgProg = subDeliveries.length === 0 ? 0
                    : Math.round(subDeliveries.reduce((s, d) => s + calcProgress(d, sections, checklistItems).percentage, 0) / subDeliveries.length);
                  const maxRisk = subDeliveries
                    .map((d) => calcRisk(d, sections, checklistItems).level)
                    .find((l) => l === 'alto') ?? subDeliveries
                    .map((d) => calcRisk(d, sections, checklistItems).level)
                    .find((l) => l === 'medio') ?? 'bajo';

                  return (
                    <button
                      key={subject.id}
                      onClick={() => navigate(`/materias/${subject.id}`)}
                      className="text-left bg-surface-1 border border-white/8 rounded-2xl p-5 hover:border-white/20 hover:bg-surface-2 transition-all group"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: SUBJECT_COLOR_MAP[subject.color] }}
                        />
                        <span className="font-medium text-white">{subject.name}</span>
                        <ChevronRight size={14} className="text-muted group-hover:text-accent ml-auto transition-colors" />
                      </div>
                      <div className="flex gap-4 text-xs text-muted mb-3">
                        <span>{subDeliveries.length} entregas</span>
                        <span>{pendingCount} pendientes</span>
                        {subDeliveries.length > 0 && <RiskBadge level={maxRisk} />}
                      </div>
                      <ProgressBar value={avgProg} />
                      <p className="text-xs text-muted mt-1.5">{avgProg}% completado</p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </PageLayout>
  );
}

function StatCard({ label, value, icon, color }: {
  label: string; value: number; icon: React.ReactNode; color: string;
}) {
  return (
    <div className="bg-surface-1 border border-white/8 rounded-2xl p-4">
      <div className={`${color} mb-2`}>{icon}</div>
      <div className="text-2xl font-semibold text-white">{value}</div>
      <div className="text-xs text-muted mt-0.5">{label}</div>
    </div>
  );
}
