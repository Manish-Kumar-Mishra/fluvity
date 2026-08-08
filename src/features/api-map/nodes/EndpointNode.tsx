import { Handle, Position } from '@xyflow/react';
import { MethodBadge } from '@/components/ui';
import { Lock, TriangleAlert } from 'lucide-react';
import { cn } from '@/utils/cn';
import './Nodes.css';

interface EndpointNodeProps {
  data: {
    id: string;
    method: string;
    path: string;
    summary: string;
    domain: string;
    requiresAuth: boolean;
    deprecated: boolean;
    isExpanded: boolean;
    isSearchMatch?: boolean;
    onToggleExpand: () => void;
  };
  selected?: boolean;
}

export function EndpointNode({ data, selected }: EndpointNodeProps) {
  const { method, path, summary, domain, requiresAuth, deprecated, isSearchMatch } = data;

  return (
    <div
      className={cn(
        'mapNode endpointNodeCard',
        selected && 'nodeSelected',
        isSearchMatch && 'nodeHighlight'
      )}
    >
      <Handle type="target" position={Position.Left} className="handleStyle" />

      <div className="nodeHeader">
        <div className="endpointHeaderRow">
          <MethodBadge method={method} size="sm" />
          <span className="nodePathText">{path}</span>
        </div>
      </div>

      <div className="nodeBody">
        <div className="nodeSummaryText">{summary}</div>
        <div className="nodeMetaRow">
          <span className="nodeTagText">{domain}</span>
          <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
            {requiresAuth && (
              <span title="Requires Auth" style={{ color: 'var(--accent)' }}>
                <Lock size={12} />
              </span>
            )}
            {deprecated && (
              <span title="Deprecated" style={{ color: 'var(--warning)' }}>
                <TriangleAlert size={12} />
              </span>
            )}
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="handleStyle" />
    </div>
  );
}
