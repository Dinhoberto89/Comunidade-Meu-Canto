/* ============================================================
   BUTTON COMPONENT
   ============================================================ */

import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import './Button.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'blue' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'gold',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const classNames = [
      'mc-button',
      `mc-button--${variant}`,
      `mc-button--${size}`,
      fullWidth && 'mc-button--full-width',
      isDisabled && 'mc-button--disabled',
      loading && 'mc-button--loading',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={classNames}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <span className="mc-button__spinner" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="31.4 31.4"
                style={{ opacity: 0.3 }}
              />
              <path
                d="M12 2a10 10 0 0 1 10 10"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        ) : leftIcon ? (
          <span className="mc-button__icon mc-button__icon--left">{leftIcon}</span>
        ) : null}
        <span className="mc-button__label">{children}</span>
        {!loading && rightIcon && (
          <span className="mc-button__icon mc-button__icon--right">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';