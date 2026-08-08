import type { EndpointDetail } from '@/domain/api/types';
import type { ApiFlow, FlowStep } from '@/domain/flow/types';
import { StepInspector } from './StepInspector';
import { FlowDetailsInspector } from './FlowDetailsInspector';

interface FlowInspectorProps {
  flow: ApiFlow;
  selectedStepId: string | null;
  projectId: string;
  availableEndpoints?: EndpointDetail[];
  onMoveEarlier: (stepId: string) => void;
  onMoveLater: (stepId: string) => void;
  onRemoveStep: (stepId: string) => void;
  onUpdateNote: (stepId: string, note: string) => void;
  onRenameStep?: (stepId: string, title: string) => void;
  onDuplicateStep?: (stepId: string) => void;
  onToggleStatus: () => void;
  onEditDetails: () => void;
}

export function FlowInspector({
  flow,
  selectedStepId,
  projectId,
  availableEndpoints,
  onMoveEarlier,
  onMoveLater,
  onRemoveStep,
  onUpdateNote,
  onRenameStep,
  onDuplicateStep,
  onToggleStatus,
  onEditDetails,
}: FlowInspectorProps) {
  const sortedSteps = [...flow.steps].sort((a, b) => a.order - b.order);
  const selectedStepIndex = sortedSteps.findIndex((s) => s.id === selectedStepId);
  const selectedStep: FlowStep | undefined = sortedSteps[selectedStepIndex];

  return (
    <aside className="flowInspectorPanel">
      {selectedStep ? (
        <StepInspector
          step={selectedStep}
          stepNumber={String(selectedStepIndex + 1).padStart(2, '0')}
          isFirst={selectedStepIndex === 0}
          isLast={selectedStepIndex === sortedSteps.length - 1}
          projectId={projectId}
          availableEndpoints={availableEndpoints}
          onMoveEarlier={onMoveEarlier}
          onMoveLater={onMoveLater}
          onRemoveStep={onRemoveStep}
          onUpdateNote={onUpdateNote}
          onRenameStep={onRenameStep}
          onDuplicateStep={onDuplicateStep}
        />
      ) : (
        <FlowDetailsInspector
          flow={flow}
          onToggleStatus={onToggleStatus}
          onEditDetails={onEditDetails}
        />
      )}
    </aside>
  );
}
