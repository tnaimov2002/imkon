import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  /** Accessible label for screen readers */
  label?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className, label = 'Loading...', style }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-gray-200',
        className,
      )}
      role="status"
      aria-label={label}
      style={style}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** Card skeleton for loading states */
export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4" role="status" aria-label="Loading content">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
      <span className="sr-only">Loading content</span>
    </div>
  );
}

/** Avatar skeleton */
export function SkeletonAvatar({ size = 40 }: { size?: number }) {
  return (
    <Skeleton
      className="rounded-full"
      label="Loading avatar"
      style={{ width: size, height: size }}
    />
  );
}
