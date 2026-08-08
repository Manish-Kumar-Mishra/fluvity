import { Handle, Position } from '@xyflow/react';
import { Database } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import './Nodes.css';

interface SchemaNodeProps {
  data: {
    id: string;
    name: string;
    type: string;
    propertyCount: number;
    requiredCount: number;
    usageType: string;
    isSearchMatch?: boolean;
  };
  selected?: boolean;
}

export function SchemaNode({ data, selected }: SchemaNodeProps) {
  const { name, type, propertyCount, requiredCount, usageType, isSearchMatch } = data;

  const renderBadge = () => {
    if (usageType === 'both') return <Badge variant="accent" size="sm">Req & Res</Badge>;
    if (usageType === 'request') return <Badge variant="default" size="sm">Request</Badge>;
    if (usageType === 'response') return <Badge variant="default" size="sm">Response</Badge>;
    return <Badge variant="outline" size="sm">Unused</Badge>;
  };

  return (
    <div
      className={cn(
        'mapNode schemaNodeCard',
        selected && 'nodeSelected',
        isSearchMatch && 'nodeHighlight'
      )}
    >
      <Handle type="target" position={Position.Left} className="handleStyle" />

      <div className="nodeHeader">
        <div className="nodeHeaderTitle">
          <Database size={15} style={{ color: 'var(--success)', flexShrink: 0 }} />
          <span className="nodeTitleText">{name}</span>
        </div>
      </div>

      <div className="nodeBody">
        <div className="nodeMetaRow">
          <span className="nodeSubtitle">{type} · {propertyCount} props</span>
          <span style={{ marginLeft: 'auto' }}>{renderBadge()}</span>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
          {requiredCount} required fields
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="handleStyle" />
    </div>
  );
}
