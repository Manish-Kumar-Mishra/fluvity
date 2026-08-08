import { Button, Badge } from '@/components/ui';
import { Edit2, CheckCircle, Clock } from 'lucide-react';
import type { ApiFlow } from '@/domain/flow/types';

interface FlowDetailsInspectorProps {
  flow: ApiFlow;
  onToggleStatus: () => void;
  onEditDetails: () => void;
}

export function FlowDetailsInspector({
  flow,
  onToggleStatus,
  onEditDetails,
}: FlowDetailsInspectorProps) {
  return (
    <div>
      <div className="inspectorHeaderTitle">FLOW DETAILS</div>

      <h3 className="inspectorMainTitle">{flow.name}</h3>

      <p className="inspectorMainDesc">
        {flow.description || 'No description provided for this API flow.'}
      </p>

      <div className="inspectorSectionBlock">
        <div className="inspectorSectionTitle">Metadata</div>
        <div className="inspectorKvGrid">
          <span className="kvKey">Status</span>
          <span className="kvValue">
            {flow.status === 'complete' ? (
              <Badge variant="success" size="sm">Complete</Badge>
            ) : (
              <Badge variant="outline" size="sm">Draft</Badge>
            )}
          </span>

          <span className="kvKey">Steps</span>
          <span className="kvValue">{flow.steps.length} steps</span>
        </div>
      </div>

      <div className="inspectorSectionBlock" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={flow.status === 'complete' ? <Clock size={14} /> : <CheckCircle size={14} />}
          onClick={onToggleStatus}
        >
          {flow.status === 'complete' ? 'Mark as Draft' : 'Mark Complete'}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Edit2 size={14} />}
          onClick={onEditDetails}
        >
          Edit Name & Description
        </Button>
      </div>
    </div>
  );
}
