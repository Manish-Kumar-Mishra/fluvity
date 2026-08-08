import { useState, useEffect } from 'react';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { X } from 'lucide-react';
import type { ApiFlow } from '@/domain/flow/types';

const renameSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(60, 'Name must be under 60 characters'),
});

interface RenameFlowModalProps {
  flow: ApiFlow | null;
  onClose: () => void;
  onSubmit: (id: string, newName: string) => void;
}

export function RenameFlowModal({ flow, onClose, onSubmit }: RenameFlowModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (flow) {
      setName(flow.name);
      setError(null);
    }
  }, [flow]);

  if (!flow) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = renameSchema.safeParse({ name });

    if (!result.success) {
      const firstError = result.error.issues[0]?.message || 'Validation failed';
      setError(firstError);
      return;
    }

    onSubmit(flow.id, result.data.name);
    onClose();
  };

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-labelledby="rename-flow-title">
      <div className="modalCard">
        <div className="modalHeader">
          <h2 id="rename-flow-title" className="modalTitle">Rename Flow</h2>
          <button type="button" className="overflowMenuBtn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modalForm">
          <Input
            label="Flow Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            autoFocus
          />

          <div className="modalFooter">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Rename
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
