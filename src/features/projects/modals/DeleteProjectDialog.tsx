import { Button } from '@/components/ui';
import { AlertTriangle, X } from 'lucide-react';

interface DeleteProjectDialogProps {
  isOpen: boolean;
  projectName: string;
  endpointCount: number;
  flowCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteProjectDialog({
  isOpen,
  projectName,
  endpointCount,
  flowCount,
  onClose,
  onConfirm,
}: DeleteProjectDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="modalBackdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="delete-proj-title">
      <div className="modalCard" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EF4444',
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={20} />
          </div>

          <div style={{ flex: 1 }}>
            <h2 id="delete-proj-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Delete Project
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>"{projectName}"</strong>?
            </p>
          </div>

          <button type="button" className="overflowMenuBtn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: '16px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Endpoints:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{endpointCount}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Flows:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{flowCount}</strong>
          </div>
        </div>

        <div
          style={{
            color: '#DC2626',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            borderRadius: 'var(--radius-md)',
            padding: '10px 12px',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '20px',
          }}
        >
          Warning: This action cannot be undone. All project data and flows will be permanently deleted from LocalStorage.
        </div>

        <div className="modalFooter" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            style={{ backgroundColor: '#DC2626', borderColor: '#DC2626', color: '#FFFFFF' }}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Delete Project
          </Button>
        </div>
      </div>
    </div>
  );
}
