import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  enablePasswordToggle?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightAdornment,
  enablePasswordToggle = false,
  type = 'text',
  id,
  className = '',
  disabled,
  required,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordType = type === 'password' && enablePasswordToggle;
  const resolvedType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  const hasRightContent = Boolean(rightAdornment || isPasswordType);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {rightAdornment && (
          <div className="text-xs font-medium">{rightAdornment}</div>
        )}
      </div>

      <div className="relative">
        {leftIcon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : helperText ? helperId : undefined
          }
          className={`block w-full min-h-[44px] sm:min-h-[42px] rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800/70 dark:disabled:text-slate-400 ${
            leftIcon ? 'pl-10' : ''
          } ${hasRightContent && isPasswordType ? 'pr-11' : ''} ${
            error
              ? 'border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/25 dark:border-rose-500'
              : 'border-slate-300 hover:border-slate-400 focus-visible:border-blue-600 dark:border-slate-700 dark:hover:border-slate-600 dark:focus-visible:border-blue-500'
          } ${className}`}
          {...props}
        />

        {isPasswordType && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center rounded-r-lg text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:text-blue-600 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      ) : helperText ? (
        <p
          id={helperId}
          className="mt-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
