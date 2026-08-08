import { Badge } from '@/components/ui';
import type { EndpointDetail } from '@/domain/api/types';

interface ResponsesTabProps {
  endpoint: EndpointDetail;
}

export function ResponsesTab({ endpoint }: ResponsesTabProps) {
  const getStatusClass = (code: number | string) => {
    const num = Number(code);
    if (num >= 200 && num < 300) return 'status2xx';
    if (num >= 400 && num < 500) return 'status4xx';
    if (num >= 500) return 'status5xx';
    return 'status2xx';
  };

  return (
    <div>
      <div className="tabSectionTitle" style={{ marginBottom: '16px' }}>
        Response Definitions ({endpoint.responses.length})
      </div>

      {endpoint.responses.map((res) => (
        <div key={res.statusCode} className="responseCard">
          <div className="responseHeader">
            <span className={getStatusClass(res.statusCode)}>
              {res.statusCode}
            </span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {res.description}
            </span>
            {res.schemaName && (
              <Badge variant="outline" size="sm" style={{ marginLeft: 'auto' }}>
                {res.schemaName}
              </Badge>
            )}
          </div>
          {res.example && (
            <div className="responseBody">
              <pre className="codeBlock" style={{ margin: 0 }}>{res.example}</pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
