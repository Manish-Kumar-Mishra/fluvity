import { Button } from '@/components/ui';
import { X, TriangleAlert } from 'lucide-react';

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

export function UnsavedChangesModal({ isOpen, onKeepEditing, onDiscard }: UnsavedChangesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-labelledby="unsaved-modal-title">
      <div className="modalCard">
        <div className="modalHeader">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TriangleAlert size={18} style={{ color: 'var(--warning)' }} />
            <h2 id="unsaved-modal-title" className="modalTitle">Discard unsaved changes?</h2>
          </div>
          <button type="button" className="overflowMenuBtn" onClick={onKeepEditing} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Your changes haven't been saved. Going back will discard your edits.
        </p>

        <div className="modalFooter">
          <Button type="button" variant="secondary" size="sm" onClick={onKeepEditing}>
            Keep Editing
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={onDiscard}>
            Discard Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
