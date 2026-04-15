import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label text (required for accessibility) */
  label: string;
  /** Error message shown below the input */
  error?: string | undefined;
  /** Helper text shown below the input */
  helperText?: string | undefined;
  /** Hides the label visually but keeps it for screen readers */
  hideLabel?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, hideLabel, id: customId, type, ...props }, ref) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    const describedBy = [
      error ? errorId : null,
      helperText ? helperId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={id}
          className={cn(
            'block text-sm font-medium text-gray-700',
            hideLabel && 'sr-only',
          )}
        >
          {label}
          {props.required && (
            <span className="text-[#b00020] ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        <input
          type={type}
          id={id}
          ref={ref}
          className={cn(
            'flex h-11 w-full min-h-[44px] rounded-lg border bg-white px-3 py-2 text-base leading-relaxed text-gray-900 transition-colors',
            'placeholder:text-gray-400',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error
              ? 'border-[#b00020] focus-visible:ring-[#b00020]'
              : 'border-gray-300 hover:border-gray-400',
            className,
          )}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-sm text-[#b00020]" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="text-sm text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input };
