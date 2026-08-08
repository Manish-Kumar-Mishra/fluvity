import { Handle, Position } from '@xyflow/react';
import { Tag, ChevronRight, ChevronDown } from 'lucide-react';
import { MethodBadge } from '@/components/ui';
import { cn } from '@/utils/cn';
import './Nodes.css';

interface DomainNodeProps {
  data: {
    id: string;
    name: string;
    endpointCount: number;
    methodCounts: Record<string, number>;
    isExpanded: boolean;
    isSearchMatch?: boolean;
    onToggleExpand: () => void;
  };
  selected?: boolean;
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export function DomainNode({ data, selected }: DomainNodeProps) {
  const { name, endpointCount, methodCounts, isExpanded, isSearchMatch, onToggleExpand } = data;

  return (
    <div
      className={cn(
        'mapNode domainNodeCard',
        selected && 'nodeSelected',
        isSearchMatch && 'nodeHighlight'
      )}
    >
      <Handle type="target" position={Position.Left} className="handleStyle" />
      
      <div className="nodeHeader">
        <div className="nodeHeaderTitle">
          <Tag size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span className="nodeTitleText">{name}</span>
        </div>
      </div>

      <div className="nodeBody">
        <div className="nodeSubtitle">{endpointCount} operations</div>
        <div className="nodeMethodRow">
          {METHODS.map((m) => {
            const count = methodCounts[m];
            if (!count || count <= 0) return null;
            return <MethodBadge key={m} method={m} count={count} size="sm" />;
          })}
        </div>
      </div>

      <button
        type="button"
        className="nodeFooterBtn"
        onClick={(e) => {
          e.stopPropagation();
          onToggleExpand();
        }}
        aria-label={`${isExpanded ? 'Collapse' : 'Explore'} domain ${name}`}
      >
        <span>{isExpanded ? 'Collapse' : 'Explore'}</span>
        {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
      </button>

      <Handle type="source" position={Position.Right} className="handleStyle" />
    </div>
  );
}
