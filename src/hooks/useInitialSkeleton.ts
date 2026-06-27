import { useEffect, useState } from 'react';

/** Brief skeleton flash for smoother perceived loading (200ms) */
export function useInitialSkeleton(ms = 220) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), ms);
    return () => window.clearTimeout(timer);
  }, [ms]);

  return loading;
}
