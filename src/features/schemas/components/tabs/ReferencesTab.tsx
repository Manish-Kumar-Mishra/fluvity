import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import type { SchemaDetail } from '@/domain/api/types';

interface ReferencesTabProps {
  schema: SchemaDetail;
  onSelectSchema?: (schemaName: string) => void;
}

export function ReferencesTab({ schema, onSelectSchema }: ReferencesTabProps) {
  const { references, referencedBy } = schema;

  const hasReferences = references.length > 0;
  const hasReferencedBy = referencedBy.length > 0;

  if (!hasReferences && !hasReferencedBy) {
    return (
      <div className="emptyState">
        <div className="emptyTitle">No schema references</div>
        <div className="emptyText">This model does not reference or get referenced by other schemas.</div>
      </div>
    );
  }

  return (
    <div>
      {/* REFERENCES */}
      <div className="refSection">
        <div className="refSectionTitle">
          References ({references.length})
        </div>
        {hasReferences ? (
          references.map((ref) => (
            <div
              key={ref.schemaName}
              role="button"
              tabIndex={0}
              className="refRow"
              onClick={() => onSelectSchema?.(ref.schemaName)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSelectSchema?.(ref.schemaName);
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ArrowUpRight size={14} style={{ color: 'var(--accent)' }} />
                <span className="refName">{ref.schemaName}</span>
              </div>
              <span className="refContext">{ref.context}</span>
            </div>
          ))
        ) : (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            No outgoing references.
          </div>
        )}
      </div>

      {/* REFERENCED BY */}
      <div className="refSection">
        <div className="refSectionTitle">
          Referenced By ({referencedBy.length})
        </div>
        {hasReferencedBy ? (
          referencedBy.map((ref) => (
            <div
              key={ref.schemaName}
              role="button"
              tabIndex={0}
              className="refRow"
              onClick={() => onSelectSchema?.(ref.schemaName)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSelectSchema?.(ref.schemaName);
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ArrowDownLeft size={14} style={{ color: 'var(--success)' }} />
                <span className="refName">{ref.schemaName}</span>
              </div>
              <span className="refContext">{ref.context}</span>
            </div>
          ))
        ) : (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            No incoming references.
          </div>
        )}
      </div>
    </div>
  );
}
