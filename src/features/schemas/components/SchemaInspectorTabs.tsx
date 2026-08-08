import type { SchemaDetail } from '@/domain/api/types';
import { PropertiesTab } from './tabs/PropertiesTab';
import { ReferencesTab } from './tabs/ReferencesTab';
import { UsageTab } from './tabs/UsageTab';
import { cn } from '@/utils/cn';

export type SchemaTabId = 'properties' | 'references' | 'usage';

interface SchemaInspectorTabsProps {
  schema: SchemaDetail;
  projectId: string;
  activeTab: SchemaTabId;
  onSelectTab: (tab: SchemaTabId) => void;
  onSelectSchema?: (schemaName: string) => void;
}

export function SchemaInspectorTabs({
  schema,
  projectId,
  activeTab,
  onSelectTab,
  onSelectSchema,
}: SchemaInspectorTabsProps) {
  const totalRefs = schema.references.length + schema.referencedBy.length;
  const totalUsage = schema.usedByOperations.length;

  const tabs: { id: SchemaTabId; label: string; badge?: number }[] = [
    { id: 'properties', label: 'Properties', badge: schema.properties.length },
    { id: 'references', label: 'References', badge: totalRefs },
    { id: 'usage', label: 'Usage', badge: totalUsage },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="schemaTabsBar" role="tablist" aria-label="Schema inspection views">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`schema-panel-${t.id}`}
              className={cn('schemaTabButton', isActive && 'schemaTabButtonActive')}
              onClick={() => onSelectTab(t.id)}
            >
              <span>{t.label}</span>
              {t.badge !== undefined && t.badge > 0 && (
                <span style={{ fontSize: '11px', opacity: 0.7, marginLeft: '4px' }}>
                  ({t.badge})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="schemaContentArea" id={`schema-panel-${activeTab}`} role="tabpanel">
        {activeTab === 'properties' && (
          <PropertiesTab schema={schema} onSelectSchema={onSelectSchema} />
        )}
        {activeTab === 'references' && (
          <ReferencesTab schema={schema} onSelectSchema={onSelectSchema} />
        )}
        {activeTab === 'usage' && (
          <UsageTab schema={schema} projectId={projectId} />
        )}
      </div>
    </div>
  );
}
