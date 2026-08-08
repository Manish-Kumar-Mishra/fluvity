import { Button, Badge } from '@/components/ui';
import { Database, ArrowRight } from 'lucide-react';
import type { FluvityProject } from '@/domain/openapi/types';

interface SchemaInspectorProps {
  schemaId: string;
  projectId: string;
  project: FluvityProject;
}

export function SchemaInspector({ schemaId, projectId, project }: SchemaInspectorProps) {
  const schema = (project.schemas || []).find(
    (s) => s.id === schemaId || s.name.toLowerCase() === schemaId.toLowerCase()
  );

  if (!schema) {
    return <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Schema details not found.</div>;
  }

  return (
    <div>
      <div className="inspectorTitleRow">
        <Database size={18} style={{ color: 'var(--success)' }} />
        <h3 className="inspectorTitle">{schema.name}</h3>
      </div>

      {schema.description && <p className="inspectorDesc">{schema.description}</p>}

      <div className="inspectorSection">
        <div className="inspectorSectionLabel">Metadata</div>
        <div className="inspectorKvGrid">
          <span className="kvKey">Type</span>
          <span className="kvValue font-mono">{schema.type}</span>

          <span className="kvKey">Properties</span>
          <span className="kvValue">{schema.properties.length} fields</span>

          <span className="kvKey">Required</span>
          <span className="kvValue">{schema.requiredCount} fields</span>
        </div>
      </div>

      {schema.references && schema.references.length > 0 && (
        <div className="inspectorSection">
          <div className="inspectorSectionLabel">References</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
            {schema.references.map((r) => (
              <Badge key={r.schemaName} variant="outline" size="sm">
                {r.schemaName}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px' }}>
        <Button
          to={`/project/${projectId}/schemas`}
          variant="secondary"
          size="sm"
          rightIcon={<ArrowRight size={14} />}
          style={{ width: '100%' }}
        >
          Open Schema Explorer
        </Button>
      </div>
    </div>
  );
}
