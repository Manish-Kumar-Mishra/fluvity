import type { SchemaDetail } from '@/domain/api/types';
import { PropertyTable } from '../PropertyTable';
import { SchemaExample } from '../SchemaExample';

interface PropertiesTabProps {
  schema: SchemaDetail;
  onSelectSchema?: (schemaName: string) => void;
}

export function PropertiesTab({ schema, onSelectSchema }: PropertiesTabProps) {
  return (
    <div>
      <div style={{ marginBottom: '16px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        Properties ({schema.properties.length})
      </div>

      <PropertyTable
        properties={schema.properties}
        onSelectSchema={onSelectSchema}
      />

      {schema.exampleJson && (
        <SchemaExample json={schema.exampleJson} />
      )}
    </div>
  );
}
