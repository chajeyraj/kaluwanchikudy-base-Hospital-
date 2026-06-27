export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={`shimmer rounded-2xl bg-white/15 ${className ?? 'h-32 w-full'}`}
      aria-hidden
    />
  );
}

export function ChartSkeleton() {
  return (
    <div className="space-y-3">
      <LoadingSkeleton className="h-4 w-1/3" />
      <LoadingSkeleton className="h-48 w-full" />
    </div>
  );
}

export function TableSkeletonRows({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-white/10">
          {Array.from({ length: cols }).map((__, j) => (
            <td key={j} className="px-4 py-3">
              <LoadingSkeleton className="h-4 w-full rounded-lg" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
