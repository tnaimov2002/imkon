interface PageHeaderProps {
  title: string;
  subtitle?: string;
  gradient?: 'blue' | 'green' | 'red' | 'amber' | 'purple' | 'gray';
  children?: React.ReactNode;
}

export function PageHeader({ title, subtitle, gradient = 'gray', children }: PageHeaderProps) {
  return (
    <div className={`page-header page-header--gradient-${gradient}`}>
      <div className="page-header__inner">
        {children}
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
    </div>
  );
}
