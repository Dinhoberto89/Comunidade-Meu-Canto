/* ============================================================
   INPUT COMPONENT
   ============================================================ */

import React, { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import './Input.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftIcon,
      rightIcon,
      fullWidth = true,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`mc-field ${fullWidth ? 'mc-field--full-width' : ''} ${className}`}>
        {label && (
          <label htmlFor={inputId} className="mc-field__label">
            {label}
            {hint && !error && <span className="mc-field__hint">{hint}</span>}
          </label>
        )}
        <div className="mc-field__input-wrapper">
          {leftIcon && <span className="mc-field__icon mc-field__icon--left">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={`mc-field__input ${error ? 'mc-field__input--error' : ''}`}
            aria-describedby={describedBy}
            aria-invalid={!!error}
            {...props}
          />
          {rightIcon && <span className="mc-field__icon mc-field__icon--right">{rightIcon}</span>}
        </div>
        {error && (
          <p id={errorId} className="mc-field__error" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="mc-field__hint-text">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

/* ---- TEXTAREA ---- */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      hint,
      error,
      fullWidth = true,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || React.useId();
    const hintId = hint ? `${textareaId}-hint` : undefined;
    const errorId = error ? `${textareaId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`mc-field ${fullWidth ? 'mc-field--full-width' : ''} ${className}`}>
        {label && (
          <label htmlFor={textareaId} className="mc-field__label">
            {label}
            {hint && !error && <span className="mc-field__hint">{hint}</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`mc-field__textarea ${error ? 'mc-field__textarea--error' : ''}`}
          aria-describedby={describedBy}
          aria-invalid={!!error}
          {...props}
        />
        {error && (
          <p id={errorId} className="mc-field__error" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="mc-field__hint-text">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

/* ---- SELECT ---- */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      options,
      placeholder,
      fullWidth = true,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || React.useId();
    const hintId = hint ? `${selectId}-hint` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`mc-field ${fullWidth ? 'mc-field--full-width' : ''} ${className}`}>
        {label && (
          <label htmlFor={selectId} className="mc-field__label">
            {label}
            {hint && !error && <span className="mc-field__hint">{hint}</span>}
          </label>
        )}
        <div className="mc-field__select-wrapper">
          <select
            ref={ref}
            id={selectId}
            className={`mc-field__select ${error ? 'mc-field__select--error' : ''}`}
            aria-describedby={describedBy}
            aria-invalid={!!error}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="mc-field__select-icon" aria-hidden="true">
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
              <path
                d="M1 2L6 7L11 2"
                stroke="var(--color-text-dim)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
        {error && (
          <p id={errorId} className="mc-field__error" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="mc-field__hint-text">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';