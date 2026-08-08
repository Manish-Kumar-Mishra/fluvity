import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { EndpointToolbar } from './components/EndpointToolbar';
import { EndpointList } from './components/EndpointList';
import { EndpointInspector } from './components/EndpointInspector';
import type { InspectorTabId } from './components/EndpointInspectorTabs';
import type { EndpointDetail } from '@/domain/api/types';
import './EndpointExplorer.css';

export function EndpointExplorerPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProjectId = projectId || 'sample-project';

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(activeProjectId);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('ALL');
  const [selectedDomain, setSelectedDomain] = useState('ALL');
  const [selectedAuth, setSelectedAuth] = useState('ALL');
  const [selectedDeprecated, setSelectedDeprecated] = useState('ALL');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string | null>(null);
  const [activeInspectorTab, setActiveInspectorTab] = useState<InspectorTabId>('overview');

  const projectEndpoints = useMemo(() => {
    return project?.endpoints || [];
  }, [project]);

  const availableDomains = useMemo(() => {
    const domainSet = new Set<string>();
    projectEndpoints.forEach((ep) => {
      const tags = ep.tags && ep.tags.length > 0 ? ep.tags : ['Uncategorized'];
      tags.forEach((tag) => domainSet.add(tag));
    });
    return Array.from(domainSet).sort();
  }, [projectEndpoints]);

  const availableMethods = useMemo(() => {
    const methodSet = new Set<string>();
    projectEndpoints.forEach((ep) => {
      if (ep.method) methodSet.add(ep.method.toUpperCase());
    });
    const stdOrder = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];
    return Array.from(methodSet).sort((a, b) => {
      const ia = stdOrder.indexOf(a);
      const ib = stdOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [projectEndpoints]);

  const filteredEndpoints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projectEndpoints.filter((ep) => {
      const epTags = ep.tags && ep.tags.length > 0 ? ep.tags : ['Uncategorized'];

      if (query) {
        const matchPath = ep.path.toLowerCase().includes(query);
        const matchSummary = ep.summary?.toLowerCase().includes(query) ?? false;
        const matchOpId = ep.operationId?.toLowerCase().includes(query) ?? false;
        const matchTag = epTags.some((t) => t.toLowerCase().includes(query));
        if (!matchPath && !matchSummary && !matchOpId && !matchTag) {
          return false;
        }
      }

      if (selectedMethod !== 'ALL') {
        if (ep.method.toUpperCase() !== selectedMethod) return false;
      }

      if (selectedDomain !== 'ALL') {
        if (!epTags.includes(selectedDomain)) return false;
      }

      if (selectedAuth !== 'ALL') {
        const requiresAuth = Boolean(ep.requiresAuth || ep.security?.required);
        if (selectedAuth === 'AUTHENTICATED' && !requiresAuth) return false;
        if (selectedAuth === 'PUBLIC' && requiresAuth) return false;
      }

      if (selectedDeprecated !== 'ALL') {
        if (selectedDeprecated === 'ACTIVE' && ep.deprecated) return false;
        if (selectedDeprecated === 'DEPRECATED' && !ep.deprecated) return false;
      }

      return true;
    });
  }, [projectEndpoints, searchQuery, selectedMethod, selectedDomain, selectedAuth, selectedDeprecated]);

  const selectedEndpoint: EndpointDetail | null = useMemo(() => {
    if (filteredEndpoints.length === 0) return null;
    const found = filteredEndpoints.find((ep) => ep.id === selectedEndpointId);
    return found || filteredEndpoints[0];
  }, [filteredEndpoints, selectedEndpointId]);

  const isFiltered =
    searchQuery.trim() !== '' ||
    selectedMethod !== 'ALL' ||
    selectedDomain !== 'ALL' ||
    selectedAuth !== 'ALL' ||
    selectedDeprecated !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedMethod('ALL');
    setSelectedDomain('ALL');
    setSelectedAuth('ALL');
    setSelectedDeprecated('ALL');
  };

  if (!project) {
    return (
      <div className="explorerContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
        <div
          style={{
            maxWidth: '440px',
            margin: '0 auto',
            padding: '36px 28px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
            Project not found
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
            This project is not available in this browser session. You can import an OpenAPI specification or return home.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Button to="/import" variant="primary" size="sm">
              Import OpenAPI
            </Button>
            <Button to="/" variant="secondary" size="sm">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="explorerContainer">
      <header className="explorerHeader">
        <div>
          <div className="explorerEyebrow">Endpoints</div>
          <div className="explorerTitleRow">
            <h1 className="explorerTitle">Endpoint Explorer</h1>
            <Badge variant="accent" size="sm">
              {projectEndpoints.length} operations
            </Badge>
          </div>
          <p className="explorerDescription">
            Browse and inspect operations from the imported API specification.
          </p>
        </div>
      </header>

      <EndpointToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedMethod={selectedMethod}
        onMethodChange={setSelectedMethod}
        availableMethods={availableMethods}
        selectedDomain={selectedDomain}
        onDomainChange={setSelectedDomain}
        availableDomains={availableDomains}
        selectedAuth={selectedAuth}
        onAuthChange={setSelectedAuth}
        selectedDeprecated={selectedDeprecated}
        onDeprecatedChange={setSelectedDeprecated}
        onClearFilters={handleClearFilters}
        isFiltered={isFiltered}
      />

      <div className="explorerPanel">
        <EndpointList
          endpoints={filteredEndpoints}
          totalCount={projectEndpoints.length}
          selectedId={selectedEndpoint?.id || null}
          onSelectEndpoint={(ep) => setSelectedEndpointId(ep.id)}
          onClearFilters={handleClearFilters}
          isFiltered={isFiltered}
        />

        <EndpointInspector
          endpoint={selectedEndpoint}
          projectId={activeProjectId}
          activeTab={activeInspectorTab}
          onSelectTab={setActiveInspectorTab}
        />
      </div>
    </div>
  );
}
