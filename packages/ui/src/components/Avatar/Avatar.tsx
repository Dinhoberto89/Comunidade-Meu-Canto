/* ============================================================
   AVATAR COMPONENT
   ============================================================ */

import React, { forwardRef, HTMLAttributes, useMemo } from 'react';
import './Avatar.css';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'circle' | 'square' | 'rounded';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusPosition?: 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
}

const SIZE_MAP = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
  '2xl': 96,
} as const;

const STATUS_SIZE_MAP = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 20,
} as const;

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      size = 'md',
      shape = 'circle',
      status,
      statusPosition = 'bottom-right',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const dimension = SIZE_MAP[size];
    const statusSize = STATUS_SIZE_MAP[size];
    const fontSize = Math.round(dimension * 0.35);

    const initials = useMemo(() => {
      if (!name) return '?';
      return name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    }, [name]);

    const bgColor = useMemo(() => {
      if (!name) return 'var(--color-blue-glow)';
      let hash = 0;
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
      }
      const hue = hash % 360;
      return `hsl(${hue}, 55%, 45%)`;
    }, [name]);

    const classNames = [
      'mc-avatar',
      `mc-avatar--${size}`,
      `mc-avatar--${shape}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={ref}
        className={classNames}
        style={{
          ...style,
          width: dimension,
          height: dimension,
          fontSize: `${fontSize}px`,
          '--avatar-bg': bgColor,
        } as React.CSSProperties}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="mc-avatar__image"
            loading="lazy"
          />
        ) : (
          <span className="mc-avatar__initials" style={{ background: bgColor }}>
            {initials}
          </span>
        )}
        {status && (
          <span
            className={`mc-avatar__status mc-avatar__status--${status} mc-avatar__status--${statusPosition}`}
            style={{ width: statusSize, height: statusSize }}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

/* ---- AVATAR GROUP ---- */
export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: AvatarProps['size'];
  overlap?: number;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ children, max = 5, size = 'md', overlap = 8, className = '', ...props }, ref) => {
    const childArray = React.Children.toArray(children);
    const visibleChildren = childArray.slice(0, max);
    const remainingCount = childArray.length - max;

    return (
      <div
        ref={ref}
        className={`mc-avatar-group ${className}`}
        style={{
          '--avatar-overlap': `${overlap}px`,
        } as React.CSSProperties}
      >
        {visibleChildren.map((child, index) =>
          React.isValidElement(child)
            ? React.cloneElement(child as React.ReactElement<AvatarProps>, {
                key: child.key || index,
                size,
                style: {
                  ...(child.props.style as React.CSSProperties),
                  zIndex: visibleChildren.length - index,
                },
              })
            : child
        )}
        {remainingCount > 0 && (
          <div
            className="mc-avatar-group__more"
            style={{
              width: SIZE_MAP[size],
              height: SIZE_MAP[size],
              fontSize: `${Math.round(SIZE_MAP[size] * 0.35)}px`,
            } as React.CSSProperties}
            aria-label={`${remainingCount} mais`}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';