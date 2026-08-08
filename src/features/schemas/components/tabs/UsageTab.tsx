import { Link } from 'react-router-dom';
import { MethodBadge } from '@/components/ui';
import { ArrowRight } from 'lucide-react';
import type { SchemaDetail } from '@/domain/api/types';

interface UsageTabProps {
  schema: SchemaDetail;
  projectId: string;
}

export function UsageTab({ schema, projectId }: UsageTabProps) {
  const { usedByOperations } = schema;

  const requests = usedByOperations.filter((op) => op.type === 'request');
  const responses = usedByOperations.filter((op) => op.type === 'response');

  if (usedByOperations.length === 0) {
    return (
      <div className="emptyState">
        <div className="emptyTitle">Unused schema</div>
        <div className="emptyText">This schema is defined in the specification but not directly referenced in operations.</div>
      </div>
    );
  }

  const renderOpList = (ops: typeof usedByOperations, title: string) => (
    <div className="refSection">
      <div className="refSectionTitle">{title} ({ops.length})</div>
      {ops.map((op, idx) => (
        <Link
          key={`${op.method}-${op.path}-${idx}`}
          to={`/project/${projectId}/endpoints`}
          className="usageRow"
        >
          <div className="usageLeft">
            <MethodBadge method={op.method} size="sm" />
            <span className="usagePath">{op.path}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="usageContext">
              {op.type === 'request' ? 'Request Body' : `${op.statusCode || 200} Response`}
            </span>
            <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div>
      {requests.length > 0 && renderOpList(requests, 'Requests')}
      {responses.length > 0 && renderOpList(responses, 'Responses')}
    </div>
  );
}
