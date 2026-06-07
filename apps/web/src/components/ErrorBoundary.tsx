import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  /** Module name for contextual error messages */
  module?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary that catches rendering errors in child components.
 * Prevents white screens — shows a recovery UI instead.
 * WCAG compliant with role="alert" and keyboard-accessible retry.
 */
class ErrorBoundaryInner extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[IMKON Error Boundary${this.props.module ? ` — ${this.props.module}` : ''}]`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  override render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center"
          style={{ color: 'var(--theme-text, #1f2937)' }}
        >
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold mb-1">
            {this.props.module ? `${this.props.module} — Xatolik yuz berdi` : "Xatolik yuz berdi"}
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--theme-text-muted, #6b7280)' }}>
            Sahifani qayta yuklash orqali muammoni hal qilishga urinib ko'ring
          </p>
          {import.meta.env.DEV && this.state.error && (
            <details className="mb-4 max-w-lg text-left">
              <summary className="text-xs cursor-pointer text-red-500">Xatolik tafsilotlari (dev)</summary>
              <pre className="mt-2 p-3 bg-red-50 rounded-lg text-xs overflow-auto max-h-40 text-red-700">
                {this.state.error.message}
                {'\n'}
                {this.state.error.stack}
              </pre>
            </details>
          )}
          <div className="flex gap-3">
            <button
              onClick={this.handleRetry}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              aria-label="Sahifani qayta yuklash"
            >
              Qayta urinish
            </button>
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="px-4 py-2 border text-sm font-medium rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              style={{ borderColor: 'var(--theme-border, #e5e7eb)', color: 'var(--theme-text, #1f2937)' }}
              aria-label="Bosh sahifaga qaytish"
            >
              Bosh sahifa
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/** Wrapper to use ErrorBoundary easily */
export function ErrorBoundary({ children, module, fallback }: ErrorBoundaryProps) {
  return (
    <ErrorBoundaryInner {...(module !== undefined ? { module } : {})} fallback={fallback}>
      {children}
    </ErrorBoundaryInner>
  );
}
