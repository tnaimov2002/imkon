import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Makes the card a clickable link */
  as?: 'div' | 'article';
  /** Adds hover & focus ring styles */
  interactive?: boolean;
}

export function Card({
  children,
  className,
  as: Tag = 'div',
  interactive = false,
}: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-xl border border-gray-200 bg-white shadow-sm',
        interactive &&
          'cursor-pointer transition-all hover:shadow-md hover:border-[#0050b3]/30 focus-within:ring-2 focus-within:ring-[#ff6b00] focus-within:ring-offset-2',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('px-6 pt-6 pb-2', className)}>{children}</div>
  );
}

export function CardContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}

export function CardFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'px-6 pb-6 pt-2 flex items-center gap-3 border-t border-gray-100',
        className,
      )}
    >
      {children}
    </div>
  );
}
