import { GitFork, Move, MousePointerClick, Plus } from 'lucide-react';
import { Button } from '@/components/ui';

interface EmptyFlowStateProps {
  onAddStep?: () => void;
}

export function EmptyFlowState({ onAddStep }: EmptyFlowStateProps) {
  return (
    <div className="emptyFlowOverlay">
      <div className="emptyFlowIconRing">
        <GitFork size={32} style={{ color: 'var(--accent)' }} />
      </div>

      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
        Start Building Your API Flow
      </h3>

      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px', maxWidth: '380px' }}>
        Map out end-to-end API integration journeys by chaining OpenAPI endpoints into interactive sequence diagrams.
      </p>

      <div className="emptyFlowGuideGrid">
        <div className="emptyFlowGuideCard">
          <Move size={18} style={{ color: 'var(--accent)' }} />
          <span><strong>Drag & Drop</strong> endpoints from left palette</span>
        </div>
        <div className="emptyFlowGuideCard">
          <MousePointerClick size={18} style={{ color: 'var(--accent)' }} />
          <span><strong>Double-Click</strong> or right-click any endpoint</span>
        </div>
      </div>

      {onAddStep && (
         <div
          style={{
            marginTop: 20,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Button
            variant="primary"
            size="md"
            onClick={onAddStep}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <Plus size={16} />
              <span>Add First Step</span>
            </span>
          </Button>
        </div>
      )}
    </div>
  );
}

