import { Badge } from '@/components/ui';
import type { EndpointDetail } from '@/domain/api/types';

interface RequestTabProps {
  endpoint: EndpointDetail;
}

export function RequestTab({ endpoint }: RequestTabProps) {
  if (!endpoint.requestBody) {
    return (
      <div className="emptyState">
        <div className="emptyTitle">No request body</div>
        <div className="emptyText">This operation does not define a request body.</div>
      </div>
    );
  }

  const { contentType, schemaName, schemaPreview, description } = endpoint.requestBody;

  return (
    <div>
      <div className="tabSection">
        <div className="tabSectionTitle">Request Details</div>
        <div className="keyValueGrid">
          <span className="kvKey">Content-Type</span>
          <span className="kvValue">
            <Badge variant="outline">{contentType}</Badge>
          </span>

          <span className="kvKey">Schema</span>
          <span className="kvValue font-mono" style={{ color: 'var(--accent)' }}>
            {schemaName}
          </span>

          {description && (
            <>
              <span className="kvKey">Description</span>
              <span className="kvValue" style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>
                {description}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="tabSection">
        <div className="tabSectionTitle">Schema Preview</div>
        <pre className="codeBlock">{schemaPreview}</pre>
      </div>
    </div>
  );
}
