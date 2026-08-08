import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui';
import type { EndpointDetail } from '@/domain/api/types';

interface OverviewTabProps {
  endpoint: EndpointDetail;
  projectId: string;
}

export function OverviewTab({ endpoint, projectId }: OverviewTabProps) {
  const domain = endpoint.tags?.[0] || 'Uncategorized';

  return (
    <div>
      <div className="tabSection">
        <div className="tabSectionTitle">Operation Summary</div>
        <div className="keyValueGrid">
          <span className="kvKey">Operation ID</span>
          <span className="kvValue font-mono">{endpoint.operationId}</span>

          <span className="kvKey">Domain</span>
          <span className="kvValue">{domain}</span>

          <span className="kvKey">Authentication</span>
          <span className="kvValue">
            {endpoint.security.required ? 'Required (OAuth2 / Bearer)' : 'Public'}
          </span>

          <span className="kvKey">Status</span>
          <span className="kvValue">
            {endpoint.deprecated ? (
              <Badge variant="warning">Deprecated</Badge>
            ) : (
              <Badge variant="success">Active</Badge>
            )}
          </span>
        </div>
      </div>

      {endpoint.description && (
        <div className="tabSection">
          <div className="tabSectionTitle">Description</div>
          <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            {endpoint.description}
          </p>
        </div>
      )}

      <div className="tabSection">
        <div className="tabSectionTitle">Schemas Involved</div>
        <div className="keyValueGrid">
          <span className="kvKey">Request Body</span>
          <span className="kvValue">
            {endpoint.requestBody ? (
              <Link
                to={`/project/${projectId}/schemas`}
                style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}
              >
                {endpoint.requestBody.schemaName}
              </Link>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>None</span>
            )}
          </span>

          <span className="kvKey">Response Schemas</span>
          <span className="kvValue" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {endpoint.responses.map((res) => (
              res.schemaName ? (
                <Link
                  key={res.statusCode}
                  to={`/project/${projectId}/schemas`}
                  style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}
                >
                  {res.schemaName} ({res.statusCode})
                </Link>
              ) : null
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
