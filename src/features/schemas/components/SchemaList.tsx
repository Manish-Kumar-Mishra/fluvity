import { Button } from '@/components/ui';
import type { SchemaDetail } from '@/domain/api/types';
import { SchemaListItem } from './SchemaListItem';

interface SchemaListProps {
  schemas: SchemaDetail[];
  totalCount: number;
  selectedId: string | null;
  onSelectSchema: (schema: SchemaDetail) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
}

export function SchemaList({
  schemas,
  totalCount,
  selectedId,
  onSelectSchema,
  onClearFilters,
  isFiltered,
}: SchemaListProps) {
  return (
    <div className="schemaListPanel">
      <div className="schemaListHeader">
        <span>Schemas</span>
        <span className="font-mono">{schemas.length} / {totalCount}</span>
      </div>

      <div className="schemaListScrollArea">
        {totalCount === 0 ? (
          <div className="emptyState">
            <div className="emptyTitle">No schemas found</div>
            <div className="emptyText">This OpenAPI specification does not define any components.schemas.</div>
          </div>
        ) : schemas.length > 0 ? (
          schemas.map((s) => (
            <SchemaListItem
              key={s.id}
              schema={s}
              isSelected={s.id === selectedId}
              onSelect={onSelectSchema}
            />
          ))
        ) : (
          <div className="emptyState">
            <div className="emptyTitle">No schemas found</div>
            <div className="emptyText">Try adjusting your search or filters.</div>
            {isFiltered && (
              <Button variant="secondary" size="sm" onClick={onClearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
