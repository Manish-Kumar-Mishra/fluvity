import { Button } from '@/components/ui';
import { X, TriangleAlert } from 'lucide-react';
import type { ApiFlow } from '@/domain/flow/types';

interface DeleteFlowDialogProps {
  flow: ApiFlow | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteFlowDialog({ flow, onClose, onConfirm }: DeleteFlowDialogProps) {
  if (!flow) return null;

  const handleConfirm = () => {
    onConfirm(flow.id);
    onClose();
  };

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-labelledby="delete-flow-title">
      <div className="modalCard">
        <div className="modalHeader">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TriangleAlert size={18} style={{ color: 'var(--error)' }} />
            <h2 id="delete-flow-title" className="modalTitle">Delete flow?</h2>
          </div>
          <button type="button" className="overflowMenuBtn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-primary)' }}>"{flow.name}"</strong> will be permanently removed. This action cannot be undone.
        </p>

        <div className="modalFooter">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleConfirm}>
            Delete Flow
          </Button>
        </div>
      </div>
    </div>
  );
}
