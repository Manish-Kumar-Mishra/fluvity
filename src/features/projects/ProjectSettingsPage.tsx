import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components/ui';
import { useProjectStore } from './store/useProjectStore';
import { useFlowsStore } from '@/features/flows/store/useFlowsStore';
import { exportProjectBundle } from '@/domain/project/exportImport';
import { DeleteProjectDialog } from './modals/DeleteProjectDialog';
import { Settings, Shield, Sliders, Download, Trash2, RotateCcw, AlertTriangle, Check } from 'lucide-react';
import './ProjectOverview.css';

export function ProjectSettingsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const currentProjectId = projectId || 'sample-project';

  const getProject = useProjectStore((state) => state.getProject);
  const updateProject = useProjectStore((state) => state.updateProject);
  const removeProject = useProjectStore((state) => state.removeProject);
  const projectSettings = useProjectStore((state) => state.projectSettings[currentProjectId]);
  const updateSettings = useProjectStore((state) => state.updateSettings);

  const getProjectFlows = useFlowsStore((state) => state.getProjectFlows);
  const removeAllProjectFlows = useFlowsStore((state) => state.removeAllProjectFlows);

  const rawProject = getProject(currentProjectId);
  const projectFlows = getProjectFlows(currentProjectId);

  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'export' | 'danger'>('general');
  const [name, setName] = useState('');
  const [version, setVersion] = useState('');
  const [description, setDescription] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [layoutOrientation, setLayoutOrientation] = useState<'horizontal' | 'vertical'>('horizontal');

  const [isSavedJustNow, setIsSavedJustNow] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isClearFlowsOpen, setIsClearFlowsOpen] = useState(false);

  useEffect(() => {
    if (rawProject) {
      setName(rawProject.name || '');
      setVersion(rawProject.apiVersion || '1.0.0');
      setDescription(rawProject.description || '');
      setServerUrl(projectSettings?.defaultServerUrl || rawProject.servers?.[0]?.url || '');
      setLayoutOrientation(projectSettings?.layoutOrientation || 'horizontal');
    }
  }, [
    rawProject?.id,
    rawProject?.name,
    rawProject?.apiVersion,
    rawProject?.description,
    projectSettings?.defaultServerUrl,
    projectSettings?.layoutOrientation,
  ]);

  if (!rawProject) {
    return (
      <div className="overviewContainer" style={{ textAlign: 'center', paddingTop: '60px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>Project Not Found</h2>
        <Button to="/" variant="secondary" size="sm">Return Home</Button>
      </div>
    );
  }

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateProject(currentProjectId, { name, apiVersion: version, description });
    updateSettings(currentProjectId, { defaultServerUrl: serverUrl });
    setIsSavedJustNow(true);
    setTimeout(() => setIsSavedJustNow(false), 2000);
  };

  const handleSaveAppearance = () => {
    updateSettings(currentProjectId, { layoutOrientation });
    setIsSavedJustNow(true);
    setTimeout(() => setIsSavedJustNow(false), 2000);
  };

  const handleExportProject = () => {
    exportProjectBundle(rawProject, projectFlows, projectSettings);
  };

  const handleExportOpenApiSpec = () => {
    const jsonStr = JSON.stringify(rawProject, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rawProject.id}-openapi.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearFlowsConfirm = () => {
    removeAllProjectFlows(currentProjectId);
    setIsClearFlowsOpen(false);
  };

  const handleDeleteConfirm = () => {
    removeProject(currentProjectId);
    removeAllProjectFlows(currentProjectId);
    navigate('/');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'appearance', label: 'Appearance & Layout', icon: Sliders },
    { id: 'export', label: 'Export Data', icon: Download },
    { id: 'danger', label: 'Danger Zone', icon: Shield },
  ];

  return (
    <div className="overviewContainer" style={{ maxWidth: '900px' }}>
      <header className="overviewHeader" style={{ marginBottom: '24px' }}>
        <div className="overviewHeaderContent">
          <div className="overviewEyebrow">Project Settings</div>
          <h1 className="overviewTitle">{rawProject.name}</h1>
          <p className="overviewDescription">Manage project details, preferences, export bundles, and workspace layout settings.</p>
        </div>
        {isSavedJustNow && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10B981', fontSize: '13px', fontWeight: 600 }}>
            <Check size={16} /> Saved!
          </div>
        )}
      </header>

      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Left Navigation Tabs */}
        <div style={{ width: '220px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                  backgroundColor: isActive ? 'var(--surface-subtle)' : 'transparent',
                  color: isActive ? (tab.id === 'danger' ? '#EF4444' : 'var(--accent)') : 'var(--text-secondary)',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Body */}
        <div style={{ flex: 1 }}>
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="panelCard" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                General Project Info
              </h2>
              <form onSubmit={handleSaveGeneral} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Input
                  label="Project Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="API Version"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                />
                <Input
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <Input
                  label="Default Server URL"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="https://api.example.com/v1"
                />
                <div style={{ marginTop: '8px' }}>
                  <Button type="submit" variant="primary" size="sm">
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="panelCard" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                Layout & Appearance Defaults
              </h2>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                  Default Flow Diagram Orientation
                </label>
                <select
                  value={layoutOrientation}
                  onChange={(e) => setLayoutOrientation(e.target.value as 'horizontal' | 'vertical')}
                  className="paletteSelect"
                  style={{ width: '100%', height: '36px', fontSize: '13px' }}
                >
                  <option value="horizontal">Horizontal (Left to Right)</option>
                  <option value="vertical">Vertical (Top to Bottom)</option>
                </select>
              </div>

              <Button type="button" variant="primary" size="sm" onClick={handleSaveAppearance}>
                Save Preferences
              </Button>
            </div>
          )}

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div className="panelCard" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                Export Project & Specifications
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', backgroundColor: 'var(--surface-elevated)' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>Fluvity Project Bundle (.fluvity.json)</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Includes metadata, OpenAPI specification, custom sequence flows, step positions, and layout settings.
                  </p>
                  <Button variant="secondary" size="sm" onClick={handleExportProject} leftIcon={<Download size={14} />}>
                    Export Project Bundle
                  </Button>
                </div>

                <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', backgroundColor: 'var(--surface-elevated)' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>Raw OpenAPI Specification</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Export raw OpenAPI JSON document for use in Postman, Swagger UI, or code generation tools.
                  </p>
                  <Button variant="secondary" size="sm" onClick={handleExportOpenApiSpec} leftIcon={<Download size={14} />}>
                    Export OpenAPI Spec (.json)
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Danger Zone Tab */}
          {activeTab === 'danger' && (
            <div className="panelCard" style={{ padding: '24px', borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: '#DC2626' }}>
                <AlertTriangle size={20} />
                <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Danger Zone</h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Reset Layout */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid #FCA5A5' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Reset Layout Defaults</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Reset flow orientation and viewport layout preferences for this project.</div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => updateSettings(currentProjectId, { layoutOrientation: 'horizontal' })} leftIcon={<RotateCcw size={14} />}>
                    Reset Layout
                  </Button>
                </div>

                {/* Clear Flows */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid #FCA5A5' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#DC2626' }}>Clear All Flows</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Permanently remove all {projectFlows.length} sequence flows created for this project.</div>
                  </div>
                  <Button variant="ghost" size="sm" style={{ color: '#DC2626' }} onClick={() => setIsClearFlowsOpen(true)}>
                    Clear Flows
                  </Button>
                </div>

                {/* Delete Project */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid #FCA5A5' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#DC2626' }}>Delete Project</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Permanently delete this project, specification data, and associated flows.</div>
                  </div>
                  <Button variant="primary" size="sm" style={{ backgroundColor: '#DC2626', borderColor: '#DC2626', color: '#FFFFFF' }} onClick={() => setIsDeleteOpen(true)} leftIcon={<Trash2 size={14} />}>
                    Delete Project
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clear Flows Modal Confirmation */}
      {isClearFlowsOpen && (
        <div className="modalBackdrop" onClick={() => setIsClearFlowsOpen(false)}>
          <div className="modalCard" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
              Clear All Flows?
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Are you sure you want to delete all {projectFlows.length} flows in "{rawProject.name}"? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <Button variant="ghost" size="sm" onClick={() => setIsClearFlowsOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" style={{ backgroundColor: '#DC2626', borderColor: '#DC2626' }} onClick={handleClearFlowsConfirm}>
                Clear All Flows
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Project Dialog */}
      <DeleteProjectDialog
        isOpen={isDeleteOpen}
        projectName={rawProject.name}
        endpointCount={rawProject.endpoints?.length || 0}
        flowCount={projectFlows.length}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
