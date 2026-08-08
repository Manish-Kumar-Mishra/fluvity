import type { Node, Edge } from '@xyflow/react';
import type { EndpointDetail } from '@/domain/api/types';
import type { FlowStep, FlowEdge } from '@/domain/flow/types';

export interface BuildFlowGraphOptions {
  steps: FlowStep[];
  savedEdges?: FlowEdge[];
  availableEndpoints?: EndpointDetail[];
  selectedStepId: string | null;
  selectedStepIds?: string[];
  onMoveStepEarlier: (stepId: string) => void;
  onMoveStepLater: (stepId: string) => void;
  onRemoveStep: (stepId: string) => void;
  onRenameStep?: (stepId: string, title: string) => void;
  onDuplicateStep?: (stepId: string) => void;
}

export function buildFlowGraph({
  steps,
  savedEdges,
  availableEndpoints,
  selectedStepId,
  selectedStepIds = [],
  onMoveStepEarlier,
  onMoveStepLater,
  onRemoveStep,
  onRenameStep,
  onDuplicateStep,
}: BuildFlowGraphOptions): { nodes: Node[]; edges: Edge[] } {
  const sortedSteps = [...steps].sort((a, b) => a.order - b.order);
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const endpointsList = availableEndpoints || [];

  sortedSteps.forEach((step, index) => {
    const ep = endpointsList.find((e) => e.id === step.endpointId);

    const stepNumber = String(index + 1).padStart(2, '0');
    const isFirst = index === 0;
    const isLast = index === sortedSteps.length - 1;
    const isSelected = selectedStepId === step.id || selectedStepIds.includes(step.id);

    nodes.push({
      id: step.id,
      type: 'flowStep',
      position: step.position || { x: 0, y: 0 },
      data: {
        stepId: step.id,
        order: step.order,
        stepNumber,
        title: step.title,
        endpoint: ep,
        note: step.note,
        isFirst,
        isLast,
        onMoveEarlier: () => onMoveStepEarlier(step.id),
        onMoveLater: () => onMoveStepLater(step.id),
        onRemove: () => onRemoveStep(step.id),
        onRename: onRenameStep ? (newTitle: string) => onRenameStep(step.id, newTitle) : undefined,
        onDuplicate: onDuplicateStep ? () => onDuplicateStep(step.id) : undefined,
      },
      selected: isSelected,
    });
  });

  if (savedEdges && savedEdges.length > 0) {
    const validStepIds = new Set(sortedSteps.map((s) => s.id));
    savedEdges.forEach((fe) => {
      if (validStepIds.has(fe.source) && validStepIds.has(fe.target)) {
        edges.push({
          id: fe.id,
          source: fe.source,
          target: fe.target,
          sourceHandle: fe.sourceHandle || undefined,
          targetHandle: fe.targetHandle || undefined,
          label: fe.label || undefined,
          type: 'smoothstep',
          animated: false,
        });
      }
    });
  } else {
    sortedSteps.forEach((step, index) => {
      if (index < sortedSteps.length - 1) {
        const nextStep = sortedSteps[index + 1];
        edges.push({
          id: `flow-edge-${step.id}-${nextStep.id}`,
          source: step.id,
          target: nextStep.id,
          type: 'smoothstep',
          animated: false,
        });
      }
    });
  }

  return { nodes, edges };
}

