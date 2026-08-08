import { OverviewTab } from './tabs/OverviewTab';
import { ParametersTab } from './tabs/ParametersTab';
import { RequestTab } from './tabs/RequestTab';
import { ResponsesTab } from './tabs/ResponsesTab';
import { SecurityTab } from './tabs/SecurityTab';
import type { EndpointDetail } from '@/domain/api/types';
import { cn } from '@/utils/cn';

export type InspectorTabId = 'overview' | 'parameters' | 'request' | 'responses' | 'security';

interface EndpointInspectorTabsProps {
  endpoint: EndpointDetail;
  projectId: string;
  activeTab: InspectorTabId;
  onSelectTab: (tab: InspectorTabId) => void;
}

export function EndpointInspectorTabs({
  endpoint,
  projectId,
  activeTab,
  onSelectTab,
}: EndpointInspectorTabsProps) {
  const tabs: { id: InspectorTabId; label: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'parameters', label: 'Parameters', badge: endpoint.parameters?.length },
    { id: 'request', label: 'Request' },
    { id: 'responses', label: 'Responses', badge: endpoint.responses?.length },
    { id: 'security', label: 'Security' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="inspectorTabsBar" role="tablist" aria-label="Endpoint inspection views">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${t.id}`}
              className={cn('tabButton', isActive && 'tabButtonActive')}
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

      <div className="inspectorContentArea" id={`panel-${activeTab}`} role="tabpanel">
        {activeTab === 'overview' && <OverviewTab endpoint={endpoint} projectId={projectId} />}
        {activeTab === 'parameters' && <ParametersTab endpoint={endpoint} />}
        {activeTab === 'request' && <RequestTab endpoint={endpoint} />}
        {activeTab === 'responses' && <ResponsesTab endpoint={endpoint} />}
        {activeTab === 'security' && <SecurityTab endpoint={endpoint} />}
      </div>
    </div>
  );
}
