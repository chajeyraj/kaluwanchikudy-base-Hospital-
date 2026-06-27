import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

export function GlassCard({
  children,
  className,
  hover = false,
  glow = false,
}: GlassCardProps) {
  return (
    <div
      className={clsx(
        'glass rounded-[24px] p-6 shadow-lg shadow-blue-500/5 transition-shadow duration-200',
        glow && 'gradient-border',
        hover && 'cursor-pointer hover:shadow-xl hover:shadow-green-500/10',
        className
      )}
    >
      {children}
    </div>
  );
}
