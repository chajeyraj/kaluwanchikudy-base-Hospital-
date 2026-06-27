import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { Counter } from './Counter';
import { GlassCard } from './GlassCard';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  gradient: string;
  suffix?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
  suffix,
}: StatCardProps) {
  return (
    <GlassCard hover glow className="relative overflow-hidden">
      <div
        className={clsx(
          'absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-20 blur-2xl',
          gradient
        )}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">
            <Counter value={value} />
            {suffix}
          </p>
        </div>
        <div
          className={clsx(
            'flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg',
            gradient
          )}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </GlassCard>
  );
}
