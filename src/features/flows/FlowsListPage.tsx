import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Badge } from '@/components/ui';
import { Plus, GitFork } from 'lucide-react';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useFlowsStore } from './store/useFlowsStore';
import { resolveFlowSteps } from './utils/resolveFlowSteps';
import type { ApiFlow } from '@/domain/flow/types';

import { FlowsToolbar, type FlowSortOption } from './components/FlowsToolbar';
import { FlowCard } from './components/FlowCard';
import { CreateFlowModal } from './modals/CreateFlowModal';
import { RenameFlowModal } from './modals/RenameFlowModal';
import { DeleteFlowDialog } from './modals/DeleteFlowDialog';
import './Flows.css';

export function FlowsListPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const activeProjectId = projectId || 'sample-project';
  const navigate = useNavigate();

  const getProject = useProjectStore((state) => state.getProject);
  const project = getProject(activeProjectId);

  const getProjectFlows = useFlowsStore((state) => state.getProjectFlows);
  const flows = getProjectFlows(activeProjectId);
  const createFlow = useFlowsStore((state) => state.createFlow);
  const renameFlow = useFlowsStore((state) => state.renameFlow);
  const duplicateFlow = useFlowsStore((state) => state.duplicateFlow);
  const deleteFlow = useFlowsStore((state) => state.deleteFlow);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortOption, setSortOption] = useState<FlowSortOption>('updated');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ApiFlow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiFlow | null>(null);

  const filteredAndSortedFlows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const availableEndpoints = project?.endpoints || [];

    const filtered = flows.filter((flow) => {
      if (query) {
        const matchName = flow.name.toLowerCase().includes(query);
        const matchDesc = flow.description.toLowerCase().includes(query);
        const resolvedSteps = resolveFlowSteps(flow.steps, availableEndpoints);
        const matchPath = resolvedSteps.some((s) =>
          s.endpoint?.path.toLowerCase().includes(query)
        );
        if (!matchName && !matchDesc && !matchPath) return false;
      }

      if (statusFilter !== 'ALL') {
        if (flow.status !== statusFilter) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      if (sortOption === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortOption === 'steps') {
        return b.steps.length - a.steps.length;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [flows, searchQuery, statusFilter, sortOption, project]);

  const isFiltered = searchQuery.trim() !== '' || statusFilter !== 'ALL';

  const handleCreateSubmit = (name: string, description: string) => {
    const newFlow = createFlow(activeProjectId, name, description);
    navigate(`/project/${activeProjectId}/flows/${newFlow.id}`);
  };

  const handleDuplicate = (flow: ApiFlow) => {
    duplicateFlow(activeProjectId, flow.id);
  };

  const handleRenameSubmit = (id: string, newName: string) => {
    renameFlow(activeProjectId, id, newName);
  };

  const handleDeleteConfirm = (id: string) => {
    deleteFlow(activeProjectId, id);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
  };

  if (!project) {
    return (
      <div className="flowsContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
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
    <div className="flowsContainer">
      {/* Page Header */}
      <header className="flowsHeader">
        <div>
          <div className="flowsEyebrow">Flows</div>
          <div className="flowsTitleRow">
            <h1 className="flowsTitle">API Flows</h1>
            <Badge variant="accent" size="sm">
              {flows.length} flow{flows.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <p className="flowsDescription">
            Document and visualize important API journeys.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => setIsCreateOpen(true)}
        >
          New Flow
        </Button>
      </header>

      {/* Toolbar */}
      {flows.length > 0 && (
        <FlowsToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortOption={sortOption}
          onSortOptionChange={setSortOption}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      )}

      {/* Flow Cards Content */}
      {flows.length === 0 ? (
        <div className="emptyState" style={{ padding: '64px 24px' }}>
          <GitFork size={36} style={{ color: 'var(--accent)', marginBottom: '12px' }} />
          <div className="emptyTitle">No API flows yet</div>
          <div className="emptyText">Create a flow to document an important API journey.</div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsCreateOpen(true)}
          >
            Create Flow
          </Button>
        </div>
      ) : filteredAndSortedFlows.length === 0 ? (
        <div className="emptyState" style={{ padding: '48px 24px' }}>
          <div className="emptyTitle">No matching flows</div>
          <div className="emptyText">Try adjusting your search or filters.</div>
          {isFiltered && (
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'flowsGrid' : 'flowsListLayout'}>
          {filteredAndSortedFlows.map((flow) => (
            <FlowCard
              key={flow.id}
              flow={flow}
              projectId={activeProjectId}
              onDuplicate={handleDuplicate}
              onRename={(f) => setRenameTarget(f)}
              onDelete={(f) => setDeleteTarget(f)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateFlowModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />

      <RenameFlowModal
        flow={renameTarget}
        onClose={() => setRenameTarget(null)}
        onSubmit={handleRenameSubmit}
      />

      <DeleteFlowDialog
        flow={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
