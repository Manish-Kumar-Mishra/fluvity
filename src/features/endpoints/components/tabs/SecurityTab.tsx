import { Badge } from '@/components/ui';
import { ShieldCheck, Lock } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';

interface SecurityTabProps {
  endpoint: EndpointDetail;
}

export function SecurityTab({ endpoint }: SecurityTabProps) {
  const { security } = endpoint;

  if (!security.required) {
    return (
      <div className="emptyState">
        <ShieldCheck size={32} style={{ color: 'var(--success)', marginBottom: '12px' }} />
        <div className="emptyTitle">No authentication required</div>
        <div className="emptyText">This operation is public and can be accessed without credentials.</div>
      </div>
    );
  }

  return (
    <div>
      <div className="tabSection">
        <div className="tabSectionTitle" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={16} style={{ color: 'var(--accent)' }} />
          <span>Authentication Required</span>
        </div>

        <div className="keyValueGrid" style={{ marginTop: '16px' }}>
          <span className="kvKey">Scheme</span>
          <span className="kvValue">
            <Badge variant="accent">{security.scheme || 'BearerAuth'}</Badge>
          </span>

          <span className="kvKey">Type</span>
          <span className="kvValue">{security.type || 'HTTP Bearer'}</span>

          {security.format && (
            <>
              <span className="kvKey">Format</span>
              <span className="kvValue font-mono">{security.format}</span>
            </>
          )}

          {security.description && (
            <>
              <span className="kvKey">Requirements</span>
              <span className="kvValue" style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>
                {security.description}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
