import { Button, MethodBadge, Badge, Input } from '@/components/ui';
import { ArrowUp, ArrowDown, Trash2, ExternalLink, Lock, TriangleAlert, Copy } from 'lucide-react';
import type { EndpointDetail } from '@/domain/api/types';
import type { FlowStep } from '@/domain/flow/types';

interface StepInspectorProps {
  step: FlowStep;
  stepNumber: string;
  isFirst: boolean;
  isLast: boolean;
  projectId: string;
  availableEndpoints?: EndpointDetail[];
  onMoveEarlier: (stepId: string) => void;
  onMoveLater: (stepId: string) => void;
  onRemoveStep: (stepId: string) => void;
  onUpdateNote: (stepId: string, note: string) => void;
  onRenameStep?: (stepId: string, title: string) => void;
  onDuplicateStep?: (stepId: string) => void;
}

export function StepInspector({
  step,
  stepNumber,
  isFirst,
  isLast,
  projectId,
  availableEndpoints = [],
  onMoveEarlier,
  onMoveLater,
  onRemoveStep,
  onUpdateNote,
  onRenameStep,
  onDuplicateStep,
}: StepInspectorProps) {
  const ep = availableEndpoints.find((e) => e.id === step.endpointId);

  if (!ep) {
    return (
      <div>
        <div className="inspectorHeaderTitle">STEP {stepNumber}</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Endpoint details not found for step ({step.endpointId}).
        </div>
        <Button
          variant="danger"
          size="sm"
          leftIcon={<Trash2 size={14} />}
          onClick={() => onRemoveStep(step.id)}
          style={{ width: '100%' }}
        >
          Remove Step
        </Button>
      </div>
    );
  }

  const domain = ep.tags?.[0] || 'Uncategorized';

  return (
    <div>
      <div className="inspectorHeaderTitle">STEP {stepNumber}</div>

      {/* Editable Step Name / Title */}
      <div className="inspectorSectionBlock" style={{ marginTop: '4px' }}>
        <div className="inspectorSectionTitle">Step Name</div>
        <Input
          value={step.title ?? ep.summary ?? ep.path}
          onChange={(e) => onRenameStep?.(step.id, e.target.value)}
          placeholder="Custom step name..."
          aria-label="Step name"
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', marginTop: '12px' }}>
        <MethodBadge method={ep.method} size="sm" />
        <span className="font-mono" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>
          {ep.path}
        </span>
      </div>

      {ep.summary && (
        <div className="inspectorMainTitle" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          {ep.summary}
        </div>
      )}

      {ep.description && <p className="inspectorMainDesc">{ep.description}</p>}

      <div className="inspectorSectionBlock">
        <div className="inspectorSectionTitle">Metadata</div>
        <div className="inspectorKvGrid">
          <span className="kvKey">Domain</span>
          <span className="kvValue">{domain}</span>

          <span className="kvKey">Operation ID</span>
          <span className="kvValue font-mono">{ep.operationId}</span>

          <span className="kvKey">Security</span>
          <span className="kvValue">
            {ep.security?.required ? (
              <Badge variant="accent" size="sm">
                <Lock size={10} style={{ marginRight: '4px' }} />
                Auth Required
              </Badge>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Public</span>
            )}
          </span>

          {ep.deprecated && (
            <>
              <span className="kvKey">Status</span>
              <span className="kvValue">
                <Badge variant="warning" size="sm">
                  <TriangleAlert size={10} style={{ marginRight: '4px' }} />
                  Deprecated
                </Badge>
              </span>
            </>
          )}
        </div>
      </div>

      {ep.requestBody?.schemaName && (
        <div className="inspectorSectionBlock">
          <div className="inspectorSectionTitle">Request Model</div>
          <Badge variant="outline" size="sm" className="font-mono">
            {ep.requestBody.schemaName}
          </Badge>
        </div>
      )}

      {ep.responses.length > 0 && (
        <div className="inspectorSectionBlock">
          <div className="inspectorSectionTitle">Responses</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {ep.responses.map((res) => (
              <Badge key={res.statusCode} variant="outline" size="sm">
                {res.statusCode} {res.schemaName ? `(${res.schemaName})` : ''}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Editable Step Note */}
      <div className="inspectorSectionBlock">
        <div className="inspectorSectionTitle">Step Context / Note</div>
        <textarea
          value={step.note || ''}
          onChange={(e) => onUpdateNote(step.id, e.target.value.slice(0, 300))}
          placeholder="Add context for this step (e.g. Order ID from this response is passed to payment request)..."
          className="noteTextarea"
          maxLength={300}
        />
        <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {(step.note || '').length}/300
        </div>
      </div>

      {/* Step Reordering & Management Actions */}
      <div className="inspectorSectionBlock">
        <div className="inspectorSectionTitle">Actions</div>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowUp size={14} />}
            onClick={() => onMoveEarlier(step.id)}
            disabled={isFirst}
            style={{ flex: 1 }}
          >
            Earlier
          </Button>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowDown size={14} />}
            onClick={() => onMoveLater(step.id)}
            disabled={isLast}
            style={{ flex: 1 }}
          >
            Later
          </Button>
        </div>

        {onDuplicateStep && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Copy size={14} />}
            onClick={() => onDuplicateStep(step.id)}
            style={{ width: '100%', marginBottom: '8px' }}
          >
            Duplicate Step
          </Button>
        )}

        <Button
          variant="danger"
          size="sm"
          leftIcon={<Trash2 size={14} />}
          onClick={() => onRemoveStep(step.id)}
          style={{ width: '100%', marginBottom: '12px' }}
        >
          Remove Step
        </Button>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Button
          to={`/project/${projectId}/endpoints`}
          variant="ghost"
          size="sm"
          rightIcon={<ExternalLink size={14} />}
          style={{ width: '100%' }}
        >
          View in Endpoint Explorer
        </Button>
      </div>
    </div>
  );
}

