import { useState, useEffect } from 'react';
import { Button, Input } from '@/components/ui';
import { X } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';

interface RenameProjectModalProps {
  isOpen: boolean;
  projectId?: string;
  initialName: string;
  initialVersion: string;
  initialDescription?: string;
  onClose: () => void;
  onSubmit: (name: string, version: string, description: string) => void;
}

export function RenameProjectModal({
  isOpen,
  projectId,
  initialName,
  initialVersion,
  initialDescription = '',
  onClose,
  onSubmit,
}: RenameProjectModalProps) {
  const [name, setName] = useState(initialName);
  const [version, setVersion] = useState(initialVersion);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState<string | null>(null);

  const projects = useProjectStore((state) => state.projects);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setVersion(initialVersion);
      setDescription(initialDescription);
      setError(null);
    }
  }, [isOpen, initialName, initialVersion, initialDescription]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Project name cannot be empty');
      return;
    }

    const isDuplicate = Object.values(projects).some(
      (p) => p.id !== projectId && p.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      setError('A project with this name already exists');
      return;
    }

    onSubmit(trimmedName, version.trim() || '1.0.0', description.trim());
    onClose();
  };

  return (
    <div className="modalBackdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="rename-proj-title">
      <div className="modalCard" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2 id="rename-proj-title" className="modalTitle">Rename Project</h2>
          <button type="button" className="overflowMenuBtn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modalForm" style={{ marginTop: '16px' }}>
          <Input
            label="Project Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            autoFocus
          />

          <div style={{ marginTop: '12px' }}>
            <Input
              label="Version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="e.g. 1.0.0"
            />
          </div>

          <div style={{ marginTop: '12px' }}>
            <Input
              label="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this API project"
            />
          </div>

          <div className="modalFooter" style={{ marginTop: '20px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
