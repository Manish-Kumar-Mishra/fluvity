import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';
import './IconButton.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon: ReactNode;
  variant?: 'ghost' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export function IconButton({
  'aria-label': ariaLabel,
  icon,
  variant = 'ghost',
  size = 'md',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  const variantClass = variant === 'secondary' ? 'iconSecondary' : 'iconGhost';
  const sizeClass = size === 'sm' ? 'iconSizeSm' : size === 'lg' ? 'iconSizeLg' : 'iconSizeMd';

  return (
    <button
      type={type}
      className={cn('iconButton', variantClass, sizeClass, className)}
      aria-label={ariaLabel}
      {...props}
    >
      {icon}
    </button>
  );
}
