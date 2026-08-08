import { MethodBadge, Badge } from '@/components/ui';
import { Lock, Tag, TriangleAlert } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';
import { EndpointInspectorTabs, type InspectorTabId } from './EndpointInspectorTabs';

interface EndpointInspectorProps {
  endpoint: EndpointDetail | null;
  projectId: string;
  activeTab: InspectorTabId;
  onSelectTab: (tab: InspectorTabId) => void;
}

export function EndpointInspector({
  endpoint,
  projectId,
  activeTab,
  onSelectTab,
}: EndpointInspectorProps) {
  if (!endpoint) {
    return (
      <div className="explorerInspectorPanel">
        <div className="emptyState" style={{ margin: 'auto' }}>
          <div className="emptyTitle">No endpoint selected</div>
          <div className="emptyText">Select an operation from the list to view its specification.</div>
        </div>
      </div>
    );
  }

  const domain = endpoint.tags?.[0] || 'Uncategorized';

  return (
    <div className="explorerInspectorPanel">
      <div className="inspectorHeader">
        <div className="inspectorHeaderTop">
          <MethodBadge method={endpoint.method} size="md" />
          <span className="inspectorPath">{endpoint.path}</span>
        </div>

        <div className="inspectorSummary">{endpoint.summary}</div>

        {endpoint.description && (
          <div className="inspectorDescription">{endpoint.description}</div>
        )}

        <div className="inspectorMetaRow">
          <div className="inspectorMetaItem">
            <Tag size={13} />
            <span>{domain}</span>
          </div>

          <div className="inspectorMetaItem">
            <span style={{ color: 'var(--text-muted)' }}>opId:</span>
            <code className="font-mono" style={{ color: 'var(--text-primary)' }}>{endpoint.operationId}</code>
          </div>

          {endpoint.security.required && (
            <div className="inspectorMetaItem" style={{ color: 'var(--accent)' }}>
              <Lock size={13} />
              <span>Auth required</span>
            </div>
          )}

          {endpoint.deprecated && (
            <div className="inspectorMetaItem">
              <Badge variant="warning" size="sm">
                <TriangleAlert size={12} style={{ marginRight: '4px' }} />
                Deprecated
              </Badge>
            </div>
          )}
        </div>
      </div>

      <EndpointInspectorTabs
        endpoint={endpoint}
        projectId={projectId}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
      />
    </div>
  );
}
