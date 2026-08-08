import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ProjectMetricProps {
  label: string;
  value: number;
  icon: ReactNode;
  variant?: 'default' | 'authenticated' | 'deprecated';
}

export function ProjectMetric({ label, value, icon, variant = 'default' }: ProjectMetricProps) {
  const isAuth = variant === 'authenticated';
  const isDep = variant === 'deprecated';

  return (
    <div className="metricCard">
      <div className="metricHeader">
        <span
          className={cn(
            'metricIcon',
            isAuth && 'metricIconAuthenticated',
            isDep && 'metricIconDeprecated'
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
        <span>{label}</span>
      </div>
      <div
        className={cn(
          'metricValue',
          isAuth && 'metricValueAuthenticated',
          isDep && 'metricValueDeprecated'
        )}
      >
        {value}
      </div>
    </div>
  );
}
