import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '../store/useProjectStore';
import { Search, Check, Plus, Upload, Layers } from 'lucide-react';
import { Input } from '@/components/ui';

interface ProjectSwitcherPopoverProps {
  currentProjectId: string;
  isOpen: boolean;
  onClose: () => void;
}

function formatRelativeTime(timestamp: number): string {
  if (!timestamp) return 'Recently';
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d ago`;
}

export function ProjectSwitcherPopover({
  currentProjectId,
  isOpen,
  onClose,
}: ProjectSwitcherPopoverProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);

  const projects = useProjectStore((state) => state.projects);
  const recentProjects = useProjectStore((state) => state.recentProjects);
  const setActiveProjectId = useProjectStore((state) => state.setActiveProjectId);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const projectList = useMemo(() => {
    const list = Object.values(projects);
    const search = query.trim().toLowerCase();
    if (!search) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.id.toLowerCase().includes(search) ||
        (p.description || '').toLowerCase().includes(search)
    );
  }, [projects, query]);

  if (!isOpen) return null;

  const handleSelect = (projectId: string) => {
    setActiveProjectId(projectId);
    onClose();
    navigate(`/project/${projectId}`);
  };

  return (
    <div
      ref={popoverRef}
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        width: '280px',
        marginTop: '6px',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16)',
        zIndex: 100,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Search Bar */}
      <div style={{ padding: '10px 12px 6px 12px' }}>
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects..."
          leftIcon={<Search size={14} />}
          style={{ height: '32px', fontSize: '12px' }}
        />
      </div>

      {/* Projects List */}
      <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '4px 8px' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', padding: '6px 8px 4px 8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Projects ({projectList.length})
        </div>

        {projectList.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
            No projects found.
          </div>
        ) : (
          projectList.map((p) => {
            const isCurrent = p.id === currentProjectId;
            const lastOpened = recentProjects[p.id] ? formatRelativeTime(recentProjects[p.id]) : 'Recently';
            const epCount = p.endpoints?.length || 0;

            return (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelect(p.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  backgroundColor: isCurrent ? 'var(--surface-subtle)' : 'transparent',
                  marginBottom: '2px',
                  transition: 'background-color 0.15s ease',
                }}
                className="overflowItem"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Layers size={13} />
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      v{p.apiVersion} • {epCount} endpoints • {lastOpened}
                    </div>
                  </div>
                </div>

                {isCurrent && <Check size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Actions */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '6px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        <button
          type="button"
          className="overflowItem"
          onClick={() => {
            onClose();
            navigate('/import');
          }}
          style={{ fontSize: '12px', padding: '6px 8px' }}
        >
          <Plus size={14} style={{ marginRight: '6px', color: 'var(--accent)' }} /> New Project
        </button>

        <button
          type="button"
          className="overflowItem"
          onClick={() => {
            onClose();
            navigate('/import');
          }}
          style={{ fontSize: '12px', padding: '6px 8px' }}
        >
          <Upload size={14} style={{ marginRight: '6px' }} /> Import OpenAPI
        </button>

        <button
          type="button"
          className="overflowItem"
          onClick={() => {
            onClose();
            navigate('/projects');
          }}
          style={{ fontSize: '12px', padding: '6px 8px', color: 'var(--accent)', fontWeight: 600 }}
        >
          <Layers size={14} style={{ marginRight: '6px' }} /> Manage Projects
        </button>
      </div>
    </div>
  );
}
