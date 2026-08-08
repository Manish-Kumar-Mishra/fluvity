import { useNavigate } from 'react-router-dom';
import { GitFork } from 'lucide-react';
import { Badge } from '@/components/ui';
import type { ApiFlow } from '@/domain/flow/types';
import { FlowPreview } from './FlowPreview';
import { FlowOverflowMenu } from './FlowOverflowMenu';

interface FlowCardProps {
  flow: ApiFlow;
  projectId: string;
  onDuplicate: (flow: ApiFlow) => void;
  onRename: (flow: ApiFlow) => void;
  onDelete: (flow: ApiFlow) => void;
}

function formatRelativeTime(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

export function FlowCard({
  flow,
  projectId,
  onDuplicate,
  onRename,
  onDelete,
}: FlowCardProps) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/project/${projectId}/flows/${flow.id}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className="flowCard"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
    >
      <div>
        <div className="cardHeaderRow">
          <div className="cardTitleGroup">
            <span className="flowIcon">
              <GitFork size={18} />
            </span>
            <span className="cardTitle">{flow.name}</span>
          </div>

          <FlowOverflowMenu
            onOpen={handleCardClick}
            onDuplicate={() => onDuplicate(flow)}
            onRename={() => onRename(flow)}
            onDelete={() => onDelete(flow)}
          />
        </div>

        {flow.description && (
          <p className="cardDescription">{flow.description}</p>
        )}

        <div className="cardMetaRow">
          <span>{flow.steps.length} steps</span>
          <span>•</span>
          <span>Updated {formatRelativeTime(flow.updatedAt)}</span>
          <span style={{ marginLeft: 'auto' }}>
            {flow.status === 'complete' ? (
              <Badge variant="success" size="sm">Complete</Badge>
            ) : (
              <Badge variant="outline" size="sm">Draft</Badge>
            )}
          </span>
        </div>
      </div>

      <FlowPreview steps={flow.steps} />
    </div>
  );
}
