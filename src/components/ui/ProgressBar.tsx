import clsx from 'clsx';

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  size?: 'sm' | 'md';
}

export function ProgressBar({ value, className, size = 'sm' }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  const color = pct >= 80 ? 'bg-emerald-500' : pct >= 40 ? 'bg-blue-500' : 'bg-amber-500';

  return (
    <div className={clsx('w-full bg-surface-3 rounded-full overflow-hidden', size === 'sm' ? 'h-1.5' : 'h-2.5', className)}>
      <div
        className={clsx('h-full rounded-full transition-all duration-300', color)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
