import React, { useId } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';

const FIELD_BASE_CLASSES =
  'w-full min-h-[44px] rounded-xl border border-[#CBD8E4] dark:border-[#2B4566] bg-white dark:bg-[#0D1B2E] text-base md:text-sm text-[#13243B] dark:text-slate-100 placeholder:text-[#5A6B82] dark:placeholder:text-slate-400 transition-colors focus:border-[#0F7A6E] dark:focus:border-[#26B7A5] focus:outline-none focus:ring-2 focus:ring-[#26B7A5]/25 disabled:opacity-60 disabled:cursor-not-allowed';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  label?: string;
  ariaLabel?: string;
  submitLabel?: string;
  showSubmitButton?: boolean;
  className?: string;
  inputClassName?: string;
  id?: string;
}

export const SearchField: React.FC<SearchFieldProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search biotechnology opportunities...',
  label,
  ariaLabel,
  submitLabel = 'Search',
  showSubmitButton = false,
  className = '',
  inputClassName = '',
  id
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-sm md:text-xs font-semibold text-[#13243B] dark:text-slate-200 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#5A6B82] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={fieldId}
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={label ? undefined : ariaLabel || placeholder}
            className={`${FIELD_BASE_CLASSES} pl-10 ${value ? 'pr-9' : 'pr-3.5'} py-2.5 ${inputClassName}`.trim()}
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5A6B82] hover:text-[#13243B] hover:bg-[#F0F6FA] dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#12243B] transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        {showSubmitButton && onSubmit && (
          <button
            type="button"
            onClick={onSubmit}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F7A6E] hover:bg-[#0C655B] text-white text-[15px] md:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {submitLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  helperText,
  error,
  containerClassName = '',
  className = '',
  id,
  required,
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;

  return (
    <div className={containerClassName}>
      <label
        htmlFor={fieldId}
        className="block text-sm md:text-xs font-semibold text-[#13243B] dark:text-slate-200 mb-1.5"
      >
        {label}
        {required && (
          <span className="text-[#BE123C] dark:text-rose-400 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`${FIELD_BASE_CLASSES} px-3.5 py-2.5 ${
          error ? 'border-[#BE123C] dark:border-rose-500 focus:ring-rose-500/20' : ''
        } ${className}`.trim()}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm md:text-xs font-medium text-[#BE123C] dark:text-rose-400">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="mt-1.5 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">
            {helperText}
          </p>
        )
      )}
    </div>
  );
};

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
  containerClassName?: string;
  hideLabel?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  helperText,
  error,
  containerClassName = '',
  className = '',
  hideLabel = false,
  id,
  required,
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className={containerClassName}>
      <label
        htmlFor={fieldId}
        className={
          hideLabel
            ? 'sr-only'
            : 'block text-sm md:text-xs font-semibold text-[#13243B] dark:text-slate-200 mb-1.5'
        }
      >
        {label}
        {required && (
          <span className="text-[#BE123C] dark:text-rose-400 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <select
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${FIELD_BASE_CLASSES} appearance-none pl-3.5 pr-9 py-2.5 cursor-pointer ${
            error ? 'border-[#BE123C] dark:border-rose-500' : ''
          } ${className}`.trim()}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-[#5A6B82] dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm md:text-xs font-medium text-[#BE123C] dark:text-rose-400">
          {error}
        </p>
      ) : (
        helperText && (
          <p className="mt-1.5 text-sm md:text-xs text-[#5A6B82] dark:text-slate-400">{helperText}</p>
        )
      )}
    </div>
  );
};
