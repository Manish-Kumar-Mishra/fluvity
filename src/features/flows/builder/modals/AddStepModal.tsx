import { useState, useMemo, useEffect } from 'react';
import { Input, MethodBadge, Button, Badge } from '@/components/ui';
import { Search, X, Check, Plus } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';

interface AddStepModalProps {
  isOpen: boolean;
  availableEndpoints: EndpointDetail[];
  onClose: () => void;
  onSelectEndpoint: (endpointId: string) => void;
}

export function AddStepModal({
  isOpen,
  availableEndpoints,
  onClose,
  onSelectEndpoint,
}: AddStepModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedEndpointId(null);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return availableEndpoints;

    return availableEndpoints.filter((ep) => {
      const matchPath = ep.path.toLowerCase().includes(query);
      const matchSummary = (ep.summary || '').toLowerCase().includes(query);
      const matchOp = ep.operationId?.toLowerCase().includes(query) ?? false;
      const matchTag = ep.tags?.some((t) => t.toLowerCase().includes(query));
      return matchPath || matchSummary || matchOp || matchTag;
    });
  }, [availableEndpoints, searchQuery]);

  const handleConfirmAdd = () => {
    if (selectedEndpointId) {
      onSelectEndpoint(selectedEndpointId);
      onClose();
    }
  };

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' && selectedEndpointId) {
        e.preventDefault();
        handleConfirmAdd();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedEndpointId, onClose]);

  if (!isOpen) return null;

  const noEndpoints = availableEndpoints.length === 0;

  return (
    <div className="modalBackdrop" onClick={onClose}>
      <div
        className="modalCard"
        style={{ maxWidth: '700px', width: '100%', display: 'flex', flexDirection: 'column', maxHeight: '85vh' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-step-title"
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            flexShrink: 0,
          }}
        >
          <div>
            <h2
              id="add-step-title"
              className="modalTitle"
              style={{ fontSize: '18px', fontWeight: 700 }}
            >
              Add Step to Flow
            </h2>
            <p
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                marginTop: '2px',
              }}
            >
              Select an OpenAPI endpoint from your project to append to the flow
            </p>
          </div>
          <button
            type="button"
            className="overflowMenuBtn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ marginBottom: '16px', flexShrink: 0 }}>
          <Input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search endpoints by path, summary, or category..."
            leftIcon={<Search size={16} />}
            aria-label="Search endpoints"
            disabled={noEndpoints}
          />
        </div>

        {/* Endpoint List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '4px',
            marginBottom: '16px',
            minHeight: '180px',
          }}
        >
          {noEndpoints ? (
            <div
              style={{
                textAlign: 'center',
                padding: '48px 16px',
                color: 'var(--text-muted)',
                fontSize: '14px',
              }}
            >
              No endpoints available.
            </div>
          ) : filtered.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '32px 16px',
                color: 'var(--text-muted)',
                fontSize: '14px',
              }}
            >
              No endpoints matching search query.
            </div>
          ) : (
            filtered.map((ep) => {
              const isSelected = selectedEndpointId === ep.id;
              const categoryTag = ep.tags?.[0] || 'General';

              return (
                <div
                  key={ep.id}
                  role="button"
                  tabIndex={0}
                  className={`endpointModalRow ${isSelected ? 'endpointModalRowSelected' : ''}`}
                  onClick={() => setSelectedEndpointId(ep.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEndpointId(ep.id);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected
                      ? '1.5px solid var(--accent, #3b82f6)'
                      : '1px solid var(--border)',
                    backgroundColor: isSelected
                      ? 'var(--accent-soft, rgba(59, 130, 246, 0.08))'
                      : 'var(--surface-elevated, var(--surface))',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden', flex: 1 }}>
                    <MethodBadge method={ep.method} size="sm" />
                    <div style={{ overflow: 'hidden', flex: 1 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          fontFamily: 'monospace',
                          color: 'var(--text-primary)',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ep.path}
                      </div>
                      {ep.summary && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-secondary)',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            marginTop: '2px',
                          }}
                        >
                          {ep.summary}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '12px', flexShrink: 0 }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                      {categoryTag}
                    </span>

                    {isSelected && (
                      <Badge variant="accent" size="sm">
                        <Check size={12} style={{ marginRight: '4px' }} /> Selected
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div
          className="modalFooter"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-subtle)',
            flexShrink: 0,
          }}
        >
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
<Button
  type="button"
  variant="primary"
  size="sm"
  disabled={!selectedEndpointId || noEndpoints}
  onClick={handleConfirmAdd}
>
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      lineHeight: 1,
    }}
  >
    <Plus size={14} />
    <span>Add Selected Step</span>
  </span>
</Button>
        </div>
      </div>
    </div>
  );
}
