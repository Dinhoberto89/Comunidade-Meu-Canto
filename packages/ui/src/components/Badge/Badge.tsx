/* ============================================================
   BADGE COMPONENT
   ============================================================ */

import React, { forwardRef, HTMLAttributes } from 'react';
import './Badge.css';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'gold' | 'blue' | 'success' | 'warning' | 'error' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  dotColor?: string;
  removable?: boolean;
  onRemove?: () => void;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      children,
      variant = 'default',
      size = 'md',
      dot = false,
      dotColor,
      removable = false,
      onRemove,
      className = '',
      ...props
    },
    ref
  ) => {
    const classNames = [
      'mc-badge',
      `mc-badge--${variant}`,
      `mc-badge--${size}`,
      dot && 'mc-badge--dot',
      removable && 'mc-badge--removable',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span
        ref={ref}
        className={classNames}
        style={{
          '--badge-dot-color': dotColor,
        } as React.CSSProperties}
        {...props}
      >
        {dot && <span className="mc-badge__dot" aria-hidden="true" />}
        <span className="mc-badge__content">{children}</span>
        {removable && (
          <button
            type="button"
            className="mc-badge__remove"
            onClick={onRemove}
            aria-label="Remover"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Badge.displayName = 'Badge';