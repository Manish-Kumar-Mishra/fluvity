import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ChevronDown, Edit3, Copy, Download, Settings, Trash2 } from 'lucide-react';
import type { ApiProjectDetails } from '@/domain/project/types';
import { useProjectStore } from '../store/useProjectStore';
import { useFlowsStore } from '@/features/flows/store/useFlowsStore';
import { exportProjectBundle } from '@/domain/project/exportImport';
import { RenameProjectModal } from '../modals/RenameProjectModal';
import { DeleteProjectDialog } from '../modals/DeleteProjectDialog';

interface ProjectHeaderProps {
  project: ApiProjectDetails;
}

export function ProjectHeader({ project }: ProjectHeaderProps) {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const rawProject = useProjectStore((state) => state.getProject(project.id));
  const updateProject = useProjectStore((state) => state.updateProject);
  const duplicateProject = useProjectStore((state) => state.duplicateProject);
  const removeProject = useProjectStore((state) => state.removeProject);

  const getProjectFlows = useFlowsStore((state) => state.getProjectFlows);
  const duplicateProjectFlows = useFlowsStore((state) => state.duplicateProjectFlows);
  const removeAllProjectFlows = useFlowsStore((state) => state.removeAllProjectFlows);

  const projectFlows = getProjectFlows(project.id);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRenameSubmit = (name: string, version: string, description: string) => {
    updateProject(project.id, { name, apiVersion: version, description });
  };

  const handleDuplicate = () => {
    setIsDropdownOpen(false);
    const newProjectId = duplicateProject(project.id);
    if (newProjectId) {
      duplicateProjectFlows(project.id, newProjectId);
      navigate(`/project/${newProjectId}`);
    }
  };

  const handleExport = () => {
    setIsDropdownOpen(false);
    if (rawProject) {
      exportProjectBundle(rawProject, projectFlows);
    }
  };

  const handleDeleteConfirm = () => {
    removeProject(project.id);
    removeAllProjectFlows(project.id);
    navigate('/');
  };

  return (
    <>
      <header className="overviewHeader">
        <div className="overviewHeaderContent">
          <div className="overviewEyebrow">Project Overview</div>
          <h1 className="overviewTitle">{project.name}</h1>
          <p className="overviewDescription">{project.description}</p>
          <div className="overviewMetaRow">
            <span>OpenAPI <code className="font-mono">{project.openApiVersion}</code></span>
            <span className="overviewMetaDot">•</span>
            <span>API v<code className="font-mono">{project.version}</code></span>
            <span className="overviewMetaDot">•</span>
            <span>Imported {project.importedAt}</span>
          </div>
        </div>

        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ChevronDown size={14} />}
            onClick={() => setIsDropdownOpen((prev) => !prev)}
          >
            Project Actions
          </Button>

          {isDropdownOpen && (
            <div
              className="overflowMenu"
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '6px',
                width: '200px',
                zIndex: 50,
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                padding: '4px',
              }}
            >
              <button
                type="button"
                className="overflowItem"
                onClick={() => {
                  setIsDropdownOpen(false);
                  setIsRenameOpen(true);
                }}
              >
                <Edit3 size={14} style={{ marginRight: '8px' }} /> Rename Project
              </button>

              <button type="button" className="overflowItem" onClick={handleDuplicate}>
                <Copy size={14} style={{ marginRight: '8px' }} /> Duplicate Project
              </button>

              <button type="button" className="overflowItem" onClick={handleExport}>
                <Download size={14} style={{ marginRight: '8px' }} /> Export Project (.json)
              </button>

              <button
                type="button"
                className="overflowItem"
                onClick={() => {
                  setIsDropdownOpen(false);
                  navigate(`/project/${project.id}/settings`);
                }}
              >
                <Settings size={14} style={{ marginRight: '8px' }} /> Project Settings
              </button>

              <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)', margin: '4px 0' }} />

              <button
                type="button"
                className="overflowItem overflowItemDanger"
                onClick={() => {
                  setIsDropdownOpen(false);
                  setIsDeleteOpen(true);
                }}
              >
                <Trash2 size={14} style={{ marginRight: '8px' }} /> Delete Project
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Rename Modal */}
      <RenameProjectModal
        isOpen={isRenameOpen}
        projectId={project.id}
        initialName={project.name}
        initialVersion={project.version}
        initialDescription={project.description}
        onClose={() => setIsRenameOpen(false)}
        onSubmit={handleRenameSubmit}
      />

      {/* Delete Dialog */}
      <DeleteProjectDialog
        isOpen={isDeleteOpen}
        projectName={project.name}
        endpointCount={project.statistics.endpoints}
        flowCount={projectFlows.length}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

