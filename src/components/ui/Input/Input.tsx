import { type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from '@/utils/cn';
import './Input.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  className,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={cn('inputContainer', Boolean(error) && 'inputHasError')}>
      {label && (
        <label htmlFor={inputId} className="inputLabel">
          {label}
        </label>
      )}
      <div className="inputWrapper">
        {leftIcon && <span className="inputIconLeft">{leftIcon}</span>}
        <input
          id={inputId}
          className={cn(
            'inputField',
            Boolean(leftIcon) && 'inputHasLeftIcon',
            Boolean(rightIcon) && 'inputHasRightIcon',
            className
          )}
          {...props}
        />
        {rightIcon && <span className="inputIconRight">{rightIcon}</span>}
      </div>
      {error ? (
        <span className="inputErrorText">{error}</span>
      ) : helperText ? (
        <span className="inputHelperText">{helperText}</span>
      ) : null}
    </div>
  );
}
