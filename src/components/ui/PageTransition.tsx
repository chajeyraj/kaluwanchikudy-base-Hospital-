import type { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  /** Instant switch for high-traffic screens */
  instant?: boolean;
}

export function PageTransition({ children, instant = false }: PageTransitionProps) {
  if (instant) {
    return <div className="animate-fade-in">{children}</div>;
  }

  return <div className="animate-fade-in">{children}</div>;
}
