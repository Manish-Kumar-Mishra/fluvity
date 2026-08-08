import { Button } from '@/components/ui';
import type { EndpointDetail } from '@/domain/api/types';
import { EndpointListItem } from './EndpointListItem';

interface EndpointListProps {
  endpoints: EndpointDetail[];
  totalCount: number;
  selectedId: string | null;
  onSelectEndpoint: (endpoint: EndpointDetail) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
}

export function EndpointList({
  endpoints,
  totalCount,
  selectedId,
  onSelectEndpoint,
  onClearFilters,
  isFiltered,
}: EndpointListProps) {
  return (
    <div className="explorerListPanel">
      <div className="listHeader">
        <span>Operations</span>
        <span className="font-mono">{endpoints.length} / {totalCount}</span>
      </div>

      <div className="listScrollArea">
        {totalCount === 0 ? (
          <div className="emptyState">
            <div className="emptyTitle">No endpoints available</div>
            <div className="emptyText">This OpenAPI specification does not define any operations.</div>
          </div>
        ) : endpoints.length > 0 ? (
          endpoints.map((ep) => (
            <EndpointListItem
              key={ep.id}
              endpoint={ep}
              isSelected={ep.id === selectedId}
              onSelect={onSelectEndpoint}
            />
          ))
        ) : (
          <div className="emptyState">
            <div className="emptyTitle">No endpoints found</div>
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
