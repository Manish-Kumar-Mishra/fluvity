import { MethodBadge } from '@/components/ui';
import { Lock, TriangleAlert } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';
import { cn } from '@/utils/cn';

interface EndpointListItemProps {
  endpoint: EndpointDetail;
  isSelected: boolean;
  onSelect: (endpoint: EndpointDetail) => void;
}

export function EndpointListItem({ endpoint, isSelected, onSelect }: EndpointListItemProps) {
  const domain = endpoint.tags?.[0] || 'Uncategorized';

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn('listItem', isSelected && 'listItemActive')}
      onClick={() => onSelect(endpoint)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(endpoint);
        }
      }}
      aria-selected={isSelected}
    >
      <div className="listItemTop">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <MethodBadge method={endpoint.method} size="sm" />
          <span className="listItemPath">{endpoint.path}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          {endpoint.security.required && (
            <span className="listItemLockIcon" title="Requires Authentication">
              <Lock size={12} />
            </span>
          )}
          {endpoint.deprecated && (
            <span className="listItemDepIcon" title="Deprecated Endpoint">
              <TriangleAlert size={12} />
            </span>
          )}
        </div>
      </div>

      <div className="listItemSummary">{endpoint.summary || endpoint.path}</div>

      <div className="listItemMeta">
        <span className="listItemTag">{domain}</span>
      </div>
    </div>
  );
}
