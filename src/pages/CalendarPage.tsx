import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStoreCtx } from '../hooks/useStoreCtx';
import { PageLayout, PageHeader } from '../components/layout/Layout';
import { ProgressBar } from '../components/ui/ProgressBar';
import { RiskBadge, StatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/Forms';
import {
  calcProgress, calcRisk, formatDate, daysRemaining,
  SUBJECT_COLOR_MAP, SUBJECT_COLOR_BG,
} from '../utils';
import { isThisWeek, parseISO, isValid, isBefore, startOfDay } from 'date-fns';

export default function CalendarPage() {
  const store = useStoreCtx();
  const navigate = useNavigate();
  const { deliveries, subjects, sections, checklistItems } = store;

  const today = startOfDay(new Date());

  const grouped = useMemo(() => {
    const overdue: typeof deliveries = [];
    const thisWeek: typeof deliveries = [];
    const upcoming: typeof deliveries = [];
    const noDate: typeof deliveries = [];

    for (const d of deliveries) {
      if (!d.deadline) { noDate.push(d); continue; }
      const parsed = parseISO(d.deadline);
      if (!isValid(parsed)) { noDate.push(d); continue; }
      if (isBefore(parsed, today) && d.status !== 'completada') {
        overdue.push(d);
      } else if (isThisWeek(parsed, { weekStartsOn: 1 })) {
        thisWeek.push(d);
      } else {
        upcoming.push(d);
      }
    }

    const byDate = (a: typeof deliveries[0], b: typeof deliveries[0]) =>
      new Date(a.deadline).getTime() - new Date(b.deadline).getTime();

    return {
      overdue: overdue.sort(byDate),
      thisWeek: thisWeek.sort(byDate),
      upcoming: upcoming.sort(byDate),
      noDate,
    };
  }, [deliveries, today]);

  const sections2 = [
    { key: 'overdue', label: '⚠ Vencidas', items: grouped.overdue, accent: 'text-red-400' },
    { key: 'thisWeek', label: '📅 Esta semana', items: grouped.thisWeek, accent: 'text-amber-400' },
    { key: 'upcoming', label: '🗓 Próximas', items: grouped.upcoming, accent: 'text-blue-400' },
    { key: 'noDate', label: '— Sin fecha', items: grouped.noDate, accent: 'text-muted' },
  ];

  return (
    <PageLayout>
      <PageHeader
        title="Calendario"
        subtitle="Entregas ordenadas por fecha límite"
      />

      {deliveries.length === 0 ? (
        <EmptyState icon="📅" title="No tienes entregas todavía." description="Crea una entrega para verla aquí." />
      ) : (
        <div className="space-y-8">
          {sections2.map(({ key, label, items, accent }) => {
            if (items.length === 0) return null;
            return (
              <section key={key}>
                <h2 className={`text-sm font-semibold uppercase tracking-wider mb-4 ${accent}`}>{label}</h2>
                <div className="space-y-3">
                  {items.map((d) => {
                    const subject = subjects.find((s) => s.id === d.subjectId);
                    const risk = calcRisk(d, sections, checklistItems);
                    const prog = calcProgress(d, sections, checklistItems);
                    const days = daysRemaining(d.deadline);

                    return (
                      <button
                        key={d.id}
                        onClick={() => navigate(`/entregas/${d.id}`)}
                        className="w-full text-left bg-surface-1 border border-white/8 rounded-2xl p-4 hover:border-white/20 hover:bg-surface-2 transition-all group"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              {subject && (
                                <span
                                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                                  style={{ color: SUBJECT_COLOR_MAP[subject.color], backgroundColor: SUBJECT_COLOR_BG[subject.color] }}
                                >
                                  {subject.name}
                                </span>
                              )}
                              <StatusBadge status={d.status} />
                              <RiskBadge level={risk.level} />
                            </div>
                            <p className="font-medium text-white truncate">{d.title}</p>
                            <div className="flex gap-3 text-xs text-muted mt-1 flex-wrap">
                              {d.deadline && <span>{formatDate(d.deadline)}</span>}
                              {d.deadline && (
                                <span className={days < 0 ? 'text-red-400 font-medium' : days <= 2 ? 'text-amber-400 font-medium' : ''}>
                                  {days < 0 ? `Venció hace ${Math.abs(days)} día(s)` : days === 0 ? 'Vence hoy' : `${days} días restantes`}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <ProgressBar value={prog.percentage} className="flex-1" />
                              <span className="text-xs text-muted w-10 text-right">{prog.percentage}%</span>
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-muted group-hover:text-accent transition-colors mt-1 flex-shrink-0" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </PageLayout>
  );
}
