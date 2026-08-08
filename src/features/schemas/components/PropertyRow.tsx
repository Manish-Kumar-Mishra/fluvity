import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui';
import type { SchemaProperty } from '@/domain/api/types';
import { cn } from '@/utils/cn';

interface PropertyRowProps {
  property: SchemaProperty;
  onSelectSchema?: (schemaName: string) => void;
}

export function PropertyRow({ property, onSelectSchema }: PropertyRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasExpandableDetails = Boolean(
    property.example || property.enum || property.nullable || property.description.length > 50
  );

  const toggleExpanded = () => {
    if (hasExpandableDetails) {
      setIsExpanded((prev) => !prev);
    }
  };

  const renderTypeDisplay = () => {
    if (property.reference) {
      return (
        <span
          role="button"
          tabIndex={0}
          className="propertyRefLink"
          onClick={(e) => {
            e.stopPropagation();
            onSelectSchema?.(property.reference!);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              onSelectSchema?.(property.reference!);
            }
          }}
        >
          {property.reference}
        </span>
      );
    }

    if (property.arrayItems?.reference) {
      return (
        <span>
          <span
            role="button"
            tabIndex={0}
            className="propertyRefLink"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSchema?.(property.arrayItems!.reference!);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                onSelectSchema?.(property.arrayItems!.reference!);
              }
            }}
          >
            {property.arrayItems.reference}
          </span>
          <span className="propertyType">[]</span>
        </span>
      );
    }

    if (property.enum && property.enum.length > 0) {
      return <span className="propertyType">string · enum</span>;
    }

    if (property.format) {
      return <span className="propertyType">{property.type} · {property.format}</span>;
    }

    return <span className="propertyType">{property.type}</span>;
  };

  return (
    <>
      <tr className="propertyRowMain" onClick={toggleExpanded}>
        <td>
          <div className="propertyName">
            {hasExpandableDetails && (
              <span className={cn('propertyChevron', isExpanded && 'propertyChevronOpen')}>
                <ChevronRight size={14} />
              </span>
            )}
            <span>{property.name}</span>
          </div>
        </td>
        <td>{renderTypeDisplay()}</td>
        <td>
          {property.required ? (
            <Badge variant="accent" size="sm">Required</Badge>
          ) : (
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Optional</span>
          )}
        </td>
        <td style={{ color: 'var(--text-secondary)' }}>{property.description}</td>
      </tr>

      {isExpanded && hasExpandableDetails && (
        <tr className="propertyRowExpanded">
          <td colSpan={4}>
            <div className="propertyDetailGroup">
              {property.description && (
                <div>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '12px' }}>Description: </strong>
                  <span style={{ color: 'var(--text-secondary)' }}>{property.description}</span>
                </div>
              )}

              {property.example !== undefined && (
                <div>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '12px' }}>Example: </strong>
                  <code className="font-mono" style={{ color: 'var(--accent)', fontSize: '12px' }}>
                    {JSON.stringify(property.example)}
                  </code>
                </div>
              )}

              {property.nullable && (
                <div>
                  <Badge variant="outline" size="sm">Nullable</Badge>
                </div>
              )}

              {property.enum && property.enum.length > 0 && (
                <div>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '12px' }}>Allowed Values:</strong>
                  <div className="enumList">
                    {property.enum.map((val) => (
                      <span key={val} className="enumToken">{val}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
