import { Button, MethodBadge, Badge } from '@/components/ui';
import { ArrowRight, Lock, TriangleAlert } from 'lucide-react';
import type { FluvityProject } from '@/domain/openapi/types';

interface EndpointInspectorProps {
  endpointId: string;
  projectId: string;
  project: FluvityProject;
}

export function EndpointInspector({ endpointId, projectId, project }: EndpointInspectorProps) {
  const ep = (project.endpoints || []).find((e) => e.id === endpointId);

  if (!ep) {
    return <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Endpoint details not found.</div>;
  }

  const domain = ep.tags?.[0] || 'Uncategorized';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
        <MethodBadge method={ep.method} size="sm" />
        <span className="font-mono" style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
          {ep.path}
        </span>
      </div>

      <div className="inspectorTitle" style={{ fontSize: '15px', marginBottom: '4px' }}>
        {ep.summary}
      </div>

      {ep.description && <p className="inspectorDesc">{ep.description}</p>}

      <div className="inspectorSection">
        <div className="inspectorSectionLabel">Metadata</div>
        <div className="inspectorKvGrid">
          <span className="kvKey">Domain</span>
          <span className="kvValue">{domain}</span>

          <span className="kvKey">Operation ID</span>
          <span className="kvValue font-mono">{ep.operationId}</span>

          <span className="kvKey">Security</span>
          <span className="kvValue">
            {ep.security?.required || ep.requiresAuth ? (
              <Badge variant="accent" size="sm">
                <Lock size={10} style={{ marginRight: '4px' }} />
                Auth Required
              </Badge>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Public</span>
            )}
          </span>

          {ep.deprecated && (
            <>
              <span className="kvKey">Status</span>
              <span className="kvValue">
                <Badge variant="warning" size="sm">
                  <TriangleAlert size={10} style={{ marginRight: '4px' }} />
                  Deprecated
                </Badge>
              </span>
            </>
          )}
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
          Open Endpoint Explorer
        </Button>
      </div>
    </div>
  );
}
