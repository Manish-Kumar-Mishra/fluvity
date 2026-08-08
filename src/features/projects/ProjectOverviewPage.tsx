import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui';
import { Code2, Database, Boxes, Lock, TriangleAlert } from 'lucide-react';
import { useProjectStore } from './store/useProjectStore';
import { getApiProjectDetails } from './utils/getApiProjectDetails';
import { ProjectHeader } from './components/ProjectHeader';
import { ProjectMetric } from './components/ProjectMetric';
import { ApiStructurePanel } from './components/ApiStructurePanel';
import { ApiInformationPanel } from './components/ApiInformationPanel';
import { QuickActionsPanel } from './components/QuickActionsPanel';
import './ProjectOverview.css';

export function ProjectOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProjectId = projectId || 'sample-project';

  const getProject = useProjectStore((state) => state.getProject);
  const rawProject = getProject(activeProjectId);

  if (!rawProject) {
    return (
      <div className="overviewContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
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

  const project = getApiProjectDetails(rawProject);

  const metrics = [
    {
      label: 'Endpoints',
      value: project.statistics.endpoints,
      icon: <Code2 size={16} />,
      variant: 'default' as const,
    },
    {
      label: 'Schemas',
      value: project.statistics.schemas,
      icon: <Database size={16} />,
      variant: 'default' as const,
    },
    {
      label: 'Domains',
      value: project.statistics.domains,
      icon: <Boxes size={16} />,
      variant: 'default' as const,
    },
    {
      label: 'Authenticated',
      value: project.statistics.authenticated,
      icon: <Lock size={16} />,
      variant: 'authenticated' as const,
    },
    {
      label: 'Deprecated',
      value: project.statistics.deprecated,
      icon: <TriangleAlert size={16} />,
      variant: 'deprecated' as const,
    },
  ];

  return (
    <div className="overviewContainer">
      <ProjectHeader project={project} />

      <div className="metricsGrid">
        {metrics.map((m) => (
          <ProjectMetric
            key={m.label}
            label={m.label}
            value={m.value}
            icon={m.icon}
            variant={m.variant}
          />
        ))}
      </div>

      <div className="overviewMainGrid">
        <div className="overviewLeftColumn">
          <ApiStructurePanel projectId={activeProjectId} domains={project.domains} />
        </div>

        <div className="overviewRightColumn">
          <ApiInformationPanel project={project} />
          <QuickActionsPanel projectId={activeProjectId} />
        </div>
      </div>
    </div>
  );
}
