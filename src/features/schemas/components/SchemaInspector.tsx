import { Badge } from '@/components/ui';
import type { SchemaDetail } from '@/domain/api/types';
import { SchemaInspectorTabs, type SchemaTabId } from './SchemaInspectorTabs';
import { ChevronRight } from 'lucide-react';

interface SchemaInspectorProps {
  schema: SchemaDetail | null;
  projectId: string;
  activeTab: SchemaTabId;
  onSelectTab: (tab: SchemaTabId) => void;
  onSelectSchema?: (schemaName: string) => void;
  navigationHistory: string[];
  onNavigateBreadcrumb?: (index: number) => void;
}

export function SchemaInspector({
  schema,
  projectId,
  activeTab,
  onSelectTab,
  onSelectSchema,
  navigationHistory,
  onNavigateBreadcrumb,
}: SchemaInspectorProps) {
  if (!schema) {
    return (
      <div className="schemaInspectorPanel">
        <div className="emptyState" style={{ margin: 'auto' }}>
          <div className="emptyTitle">No schema selected</div>
          <div className="emptyText">Select a model from the list to inspect its specification.</div>
        </div>
      </div>
    );
  }

  const renderUsageBadge = () => {
    switch (schema.usageType) {
      case 'both':
        return <Badge variant="accent" size="sm">Request & Response</Badge>;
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
    <div className="schemaInspectorPanel">
      <div className="schemaInspectorHeader">
        {/* Breadcrumb Navigation History */}
        {navigationHistory.length > 1 && (
          <div className="schemaBreadcrumbRow">
            {navigationHistory.map((item, idx) => (
              <span key={`${item}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {idx > 0 && <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />}
                {idx === navigationHistory.length - 1 ? (
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item}</span>
                ) : (
                  <span
                    role="button"
                    tabIndex={0}
                    className="schemaBreadcrumbLink"
                    onClick={() => onNavigateBreadcrumb?.(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        onNavigateBreadcrumb?.(idx);
                      }
                    }}
                  >
                    {item}
                  </span>
                )}
              </span>
            ))}
          </div>
        )}

        <div className="schemaInspectorTitleRow">
          <h2 className="schemaInspectorTitle">{schema.name}</h2>
          <Badge variant="outline" size="sm" style={{ textTransform: 'lowercase', fontFamily: 'var(--font-mono)' }}>
            {schema.type}
          </Badge>
          {renderUsageBadge()}
        </div>

        {schema.description && (
          <div className="schemaInspectorDescription">{schema.description}</div>
        )}

        <div className="schemaInspectorMetaRow">
          <span>{schema.type}</span>
          <span>•</span>
          <span>{schema.properties.length} properties</span>
          <span>•</span>
          <span>{schema.requiredCount} required</span>
        </div>
      </div>

      <SchemaInspectorTabs
        schema={schema}
        projectId={projectId}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onSelectSchema={onSelectSchema}
      />
    </div>
  );
}
