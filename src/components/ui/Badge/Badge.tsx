import { type HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import './Badge.css';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'success' | 'warning' | 'error' | 'accent';
  size?: 'sm' | 'md';
}

export function Badge({
  variant = 'default',
  size = 'md',
  className,
  children,
  ...props
}: BadgeProps) {
  const variantClass =
    variant === 'outline'
      ? 'badgeOutline'
      : variant === 'success'
        ? 'badgeSuccess'
        : variant === 'warning'
          ? 'badgeWarning'
          : variant === 'error'
            ? 'badgeError'
            : variant === 'accent'
              ? 'badgeAccent'
              : 'badgeDefault';

  return (
    <span className={cn('badge', variantClass, size === 'sm' && 'badgeSm', className)} {...props}>
      {children}
    </span>
  );
}
