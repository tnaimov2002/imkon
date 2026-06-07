import { Calendar } from 'lucide-react';

interface LastUpdatedBadgeProps {
  date: string;
  version?: string;
}

export function LastUpdatedBadge({ date, version }: LastUpdatedBadgeProps) {
  return (
    <div className="page-last-updated">
      <Calendar size={14} className="page-last-updated__icon" aria-hidden="true" />
      <span>
        Oxirgi yangilanish: {date}
        {version && <> · v{version}</>}
      </span>
    </div>
  );
}
