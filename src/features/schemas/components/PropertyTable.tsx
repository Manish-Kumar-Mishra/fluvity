import type { SchemaProperty } from '@/domain/api/types';
import { PropertyRow } from './PropertyRow';

interface PropertyTableProps {
  properties: SchemaProperty[];
  onSelectSchema?: (schemaName: string) => void;
}

export function PropertyTable({ properties, onSelectSchema }: PropertyTableProps) {
  return (
    <table className="propertyTable">
      <thead>
        <tr>
          <th style={{ width: '25%' }}>Property</th>
          <th style={{ width: '22%' }}>Type</th>
          <th style={{ width: '15%' }}>Required</th>
          <th style={{ width: '38%' }}>Description</th>
        </tr>
      </thead>
      <tbody>
        {properties.map((prop) => (
          <PropertyRow
            key={prop.name}
            property={prop}
            onSelectSchema={onSelectSchema}
          />
        ))}
      </tbody>
    </table>
  );
}
