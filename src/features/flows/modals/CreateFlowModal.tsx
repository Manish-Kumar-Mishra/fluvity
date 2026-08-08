import { useState } from 'react';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { X } from 'lucide-react';

const createFlowSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(60, 'Name must be under 60 characters'),
  description: z.string().max(200, 'Description must be under 200 characters').optional(),
});

interface CreateFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => void;
}

export function CreateFlowModal({ isOpen, onClose, onSubmit }: CreateFlowModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = createFlowSchema.safeParse({ name, description });

    if (!result.success) {
      const firstError = result.error.issues[0]?.message || 'Validation failed';
      setError(firstError);
      return;
    }

    onSubmit(result.data.name, result.data.description || '');
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-labelledby="create-flow-title">
      <div className="modalCard">
        <div className="modalHeader">
          <h2 id="create-flow-title" className="modalTitle">Create API Flow</h2>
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
            placeholder="e.g. Checkout Flow"
            error={error || undefined}
            autoFocus
          />

          <Input
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this API journey represent?"
          />

          <div className="modalFooter">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Flow
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
