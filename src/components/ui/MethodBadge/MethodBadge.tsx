import { type HTMLAttributes } from 'react';
import type { HttpMethod } from '@/domain/api/types';
import { cn } from '@/utils/cn';
import './MethodBadge.css';

export interface MethodBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  method: HttpMethod;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function MethodBadge({ method, count, size = 'md', className, ...props }: MethodBadgeProps) {
  const upper = method.toUpperCase();

  const methodClass =
    upper === 'GET'
      ? 'methodGet'
      : upper === 'POST'
        ? 'methodPost'
        : upper === 'PUT'
          ? 'methodPut'
          : upper === 'PATCH'
            ? 'methodPatch'
            : upper === 'DELETE'
              ? 'methodDelete'
              : 'methodOther';

  const sizeClass = size === 'sm' ? 'methodSm' : size === 'lg' ? 'methodLg' : undefined;

  return (
    <span className={cn('methodBadge', methodClass, sizeClass, className)} {...props}>
      {upper}
      {count !== undefined && <span className="methodCount">{count}</span>}
    </span>
  );
}
