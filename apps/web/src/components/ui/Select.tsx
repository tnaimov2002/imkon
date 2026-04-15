import { forwardRef, type SelectHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Label text (required for accessibility) */
  label: string;
  /** Options to display */
  options: SelectOption[];
  /** Error message shown below the select */
  error?: string | undefined;
  /** Placeholder option text */
  placeholder?: string;
  /** Hides the label visually */
  hideLabel?: boolean;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { className, label, options, error, placeholder, hideLabel, id: customId, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const errorId = `${id}-error`;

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
        <select
          id={id}
          ref={ref}
          className={cn(
            'flex h-11 w-full min-h-[44px] rounded-lg border bg-white px-3 py-2 text-base leading-relaxed text-gray-900 transition-colors appearance-none',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error
              ? 'border-[#b00020] focus-visible:ring-[#b00020]'
              : 'border-gray-300 hover:border-gray-400',
            className,
          )}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p id={errorId} className="text-sm text-[#b00020]" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Select.displayName = 'Select';

export { Select };
