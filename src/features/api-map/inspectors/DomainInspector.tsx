import { Button, MethodBadge } from '@/components/ui';
import { Tag, ArrowRight } from 'lucide-react';
import type { FluvityProject } from '@/domain/openapi/types';

interface DomainInspectorProps {
  domainName: string;
  projectId: string;
  project: FluvityProject;
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];

export function DomainInspector({ domainName, projectId, project }: DomainInspectorProps) {
  const domainSummary = project.domains.find((d) => d.name === domainName);

  if (!domainSummary) {
    return <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Domain information not found.</div>;
  }

  return (
    <div>
      <div className="inspectorTitleRow">
        <Tag size={18} style={{ color: 'var(--accent)' }} />
        <h3 className="inspectorTitle">{domainSummary.name}</h3>
      </div>
      <p className="inspectorDesc">
        Contains {domainSummary.endpointCount} operation definitions within the {domainSummary.name} domain scope.
      </p>

      <div className="inspectorSection">
        <div className="inspectorSectionLabel">Method Breakdown</div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
          {METHODS.map((m) => {
            const count = domainSummary.methodCounts[m];
            if (!count || count <= 0) return null;
            return <MethodBadge key={m} method={m} count={count} size="sm" />;
          })}
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        <Button
          to={`/project/${projectId}/endpoints`}
          variant="secondary"
          size="sm"
          rightIcon={<ArrowRight size={14} />}
          style={{ width: '100%' }}
        >
          Open in Endpoint Explorer
        </Button>
      </div>
    </div>
  );
}
