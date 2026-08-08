import { type ButtonHTMLAttributes, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/utils/cn';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type ButtonAsButtonProps = BaseButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
    to?: never;
    href?: never;
    type?: 'button' | 'submit' | 'reset';
  };

export type ButtonAsLinkProps = BaseButtonProps &
  Omit<LinkProps, 'to'> & {
    to: LinkProps['to'];
    href?: never;
    disabled?: boolean;
  };

export type ButtonAsAnchorProps = BaseButtonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    to?: never;
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps | ButtonAsAnchorProps;

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  to,
  href,
  type = 'button',
  ...props
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'variantPrimary'
      : variant === 'secondary'
        ? 'variantSecondary'
        : variant === 'ghost'
          ? 'variantGhost'
          : 'variantDanger';

  const sizeClass = size === 'sm' ? 'sizeSm' : size === 'lg' ? 'sizeLg' : 'sizeMd';
  const classes = cn('button', variantClass, sizeClass, disabled && 'isDisabled', className);

  const content = (
    <>
      {isLoading ? (
        <span className="spinner" aria-hidden="true" />
      ) : leftIcon ? (
        <span className="buttonIcon" aria-hidden="true">{leftIcon}</span>
      ) : null}
      {children != null && <span className="buttonLabel">{children}</span>}
      {!isLoading && rightIcon && (
        <span className="buttonIcon" aria-hidden="true">{rightIcon}</span>
      )}
    </>
  );

  if (to && !disabled) {
    const { ...linkProps } = props as Omit<LinkProps, 'to'>;
    return (
      <Link to={to} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    const { ...anchorProps } = props as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a href={href} className={classes} {...anchorProps}>
        {content}
      </a>
    );
  }

  const { ...buttonProps } = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={type as 'button' | 'submit' | 'reset'}
      className={classes}
      disabled={disabled || isLoading}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
