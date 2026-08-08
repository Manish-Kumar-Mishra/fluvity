import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Button } from '@/components/ui';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { SchemaToolbar } from './components/SchemaToolbar';
import { SchemaList } from './components/SchemaList';
import { SchemaInspector } from './components/SchemaInspector';
import type { SchemaTabId } from './components/SchemaInspectorTabs';
import type { SchemaDetail } from '@/domain/api/types';
import './SchemaExplorer.css';

export function SchemaExplorerPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProjectId = projectId || 'sample-project';

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(activeProjectId);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedUsage, setSelectedUsage] = useState('ALL');
  const [selectedSchemaId, setSelectedSchemaId] = useState<string | null>(null);
  const [activeInspectorTab, setActiveInspectorTab] = useState<SchemaTabId>('properties');
  const [navigationHistory, setNavigationHistory] = useState<string[]>([]);

  const projectSchemas = useMemo(() => {
    return project?.schemas || [];
  }, [project]);

  const filteredSchemas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projectSchemas.filter((s) => {
      if (query) {
        const matchName = s.name.toLowerCase().includes(query);
        const matchDesc = s.description?.toLowerCase().includes(query) ?? false;
        const matchProp = s.properties.some(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            (p.description && p.description.toLowerCase().includes(query))
        );
        if (!matchName && !matchDesc && !matchProp) {
          return false;
        }
      }

      if (selectedType !== 'ALL') {
        if (selectedType === 'primitive') {
          if (!['string', 'number', 'integer', 'boolean'].includes(s.type)) return false;
        } else if (selectedType === 'enum') {
          const isEnumSchema = s.type === 'enum' || s.properties.some((p) => p.enum && p.enum.length > 0);
          if (!isEnumSchema) return false;
        } else if (s.type !== selectedType) {
          return false;
        }
      }

      if (selectedUsage !== 'ALL') {
        if (selectedUsage === 'request') {
          if (s.usageType !== 'request' && s.usageType !== 'both') return false;
        } else if (selectedUsage === 'response') {
          if (s.usageType !== 'response' && s.usageType !== 'both') return false;
        } else if (selectedUsage === 'both') {
          if (s.usageType !== 'both') return false;
        } else if (selectedUsage === 'unused') {
          if (s.usageType !== 'unused') return false;
        }
      }

      return true;
    });
  }, [projectSchemas, searchQuery, selectedType, selectedUsage]);

  const selectedSchema: SchemaDetail | null = useMemo(() => {
    if (filteredSchemas.length === 0) return null;
    const found = filteredSchemas.find((s) => s.id === selectedSchemaId);
    return found || filteredSchemas[0];
  }, [filteredSchemas, selectedSchemaId]);

  const isFiltered =
    searchQuery.trim() !== '' || selectedType !== 'ALL' || selectedUsage !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedType('ALL');
    setSelectedUsage('ALL');
  };

  const handleSelectListSchema = (schema: SchemaDetail) => {
    setSelectedSchemaId(schema.id);
    setNavigationHistory([schema.name]);
  };

  const handleSelectSchemaByName = (targetName: string) => {
    const target = projectSchemas.find(
      (s) => s.name.toLowerCase() === targetName.toLowerCase()
    );
    if (target) {
      setSelectedSchemaId(target.id);
      if (!navigationHistory.includes(target.name)) {
        setNavigationHistory((prev) => [...prev, target.name]);
      }
    }
  };

  const handleNavigateBreadcrumb = (index: number) => {
    const targetName = navigationHistory[index];
    const target = projectSchemas.find(
      (s) => s.name.toLowerCase() === targetName.toLowerCase()
    );
    if (target) {
      setSelectedSchemaId(target.id);
      setNavigationHistory((prev) => prev.slice(0, index + 1));
    }
  };

  if (!project) {
    return (
      <div className="schemaContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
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
    <div className="schemaContainer">
      <header className="schemaHeader">
        <div>
          <div className="schemaEyebrow">Schemas</div>
          <div className="schemaTitleRow">
            <h1 className="schemaTitle">Schema Explorer</h1>
            <Badge variant="accent" size="sm">
              {projectSchemas.length} schemas
            </Badge>
          </div>
          <p className="schemaDescription">
            Browse data models, inspect properties, and understand schema relationships.
          </p>
        </div>
      </header>

      <SchemaToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedUsage={selectedUsage}
        onUsageChange={setSelectedUsage}
        onClearFilters={handleClearFilters}
        isFiltered={isFiltered}
      />

      <div className="schemaPanel">
        <SchemaList
          schemas={filteredSchemas}
          totalCount={projectSchemas.length}
          selectedId={selectedSchema?.id || null}
          onSelectSchema={handleSelectListSchema}
          onClearFilters={handleClearFilters}
          isFiltered={isFiltered}
        />

        <SchemaInspector
          schema={selectedSchema}
          projectId={activeProjectId}
          activeTab={activeInspectorTab}
          onSelectTab={setActiveInspectorTab}
          onSelectSchema={handleSelectSchemaByName}
          navigationHistory={navigationHistory.length > 0 ? navigationHistory : selectedSchema ? [selectedSchema.name] : []}
          onNavigateBreadcrumb={handleNavigateBreadcrumb}
        />
      </div>
    </div>
  );
}
