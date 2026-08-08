import { useState, useEffect } from 'react';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { X } from 'lucide-react';

const editSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(60, 'Name must be under 60 characters'),
  description: z.string().max(200, 'Description must be under 200 characters').optional(),
});

interface EditFlowDetailsModalProps {
  isOpen: boolean;
  initialName: string;
  initialDescription: string;
  onClose: () => void;
  onSubmit: (name: string, description: string) => void;
}

export function EditFlowDetailsModal({
  isOpen,
  initialName,
  initialDescription,
  onClose,
  onSubmit,
}: EditFlowDetailsModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setDescription(initialDescription);
      setError(null);
    }
  }, [isOpen, initialName, initialDescription]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = editSchema.safeParse({ name, description });

    if (!result.success) {
      const firstError = result.error.issues[0]?.message || 'Validation failed';
      setError(firstError);
      return;
    }

    onSubmit(result.data.name, result.data.description || '');
    onClose();
  };

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-labelledby="edit-details-title">
      <div className="modalCard">
        <div className="modalHeader">
          <h2 id="edit-details-title" className="modalTitle">Edit Flow Details</h2>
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

          <Input
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="modalFooter">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Details
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
