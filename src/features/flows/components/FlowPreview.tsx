import { MethodBadge } from '@/components/ui';
import { ArrowDown } from 'lucide-react';
import type { FlowStep } from '@/domain/flow/types';
import { resolveFlowSteps } from '../utils/resolveFlowSteps';

interface FlowPreviewProps {
  steps: FlowStep[];
}

export function FlowPreview({ steps }: FlowPreviewProps) {
  const resolved = resolveFlowSteps(steps);

  if (resolved.length === 0) {
    return (
      <div className="flowPreviewBox" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
        No steps added yet.
      </div>
    );
  }

  const visibleSteps = resolved.slice(0, 3);
  const remainingCount = resolved.length - 3;

  return (
    <div className="flowPreviewBox">
      {visibleSteps.map((step, idx) => {
        const ep = step.endpoint;
        return (
          <div key={step.stepId} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {idx > 0 && (
              <div className="previewConnector">
                <ArrowDown size={11} />
              </div>
            )}
            <div className="previewStepRow">
              <MethodBadge method={ep?.method || 'GET'} size="sm" />
              <span className="previewPath">{ep?.path || 'Endpoint missing'}</span>
            </div>
          </div>
        );
      })}

      {remainingCount > 0 && (
        <div className="previewMoreText">
          +{remainingCount} more step{remainingCount > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
