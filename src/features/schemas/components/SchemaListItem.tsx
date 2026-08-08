import { Badge } from '@/components/ui';
import type { SchemaDetail } from '@/domain/api/types';
import { cn } from '@/utils/cn';

interface SchemaListItemProps {
  schema: SchemaDetail;
  isSelected: boolean;
  onSelect: (schema: SchemaDetail) => void;
}

export function SchemaListItem({ schema, isSelected, onSelect }: SchemaListItemProps) {
  const renderUsageBadge = () => {
    switch (schema.usageType) {
      case 'both':
        return <Badge variant="accent" size="sm">Req & Res</Badge>;
      case 'request':
        return <Badge variant="default" size="sm">Request</Badge>;
      case 'response':
        return <Badge variant="default" size="sm">Response</Badge>;
      case 'unused':
        return <Badge variant="outline" size="sm">Unused</Badge>;
      default:
        return null;
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn('schemaItem', isSelected && 'schemaItemActive')}
      onClick={() => onSelect(schema)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(schema);
        }
      }}
      aria-selected={isSelected}
    >
      <div className="schemaItemTop">
        <span className="schemaItemName">{schema.name}</span>
        {renderUsageBadge()}
      </div>

      <div className="schemaItemMeta">
        <span>{schema.type}</span>
        <span>•</span>
        <span>{schema.properties.length} properties</span>
      </div>
    </div>
  );
}
