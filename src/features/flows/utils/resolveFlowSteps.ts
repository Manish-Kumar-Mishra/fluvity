import type { EndpointDetail } from '@/domain/api/types';
import type { FlowStep } from '@/domain/flow/types';

export interface ResolvedFlowStep {
  stepId: string;
  order: number;
  endpoint?: EndpointDetail;
}

export function resolveFlowSteps(
  steps: FlowStep[],
  availableEndpoints?: EndpointDetail[]
): ResolvedFlowStep[] {
  const sorted = [...steps].sort((a, b) => a.order - b.order);
  const endpointList = availableEndpoints || [];

  return sorted.map((step) => {
    const endpoint = endpointList.find((ep) => ep.id === step.endpointId);
    return {
      stepId: step.id,
      order: step.order,
      endpoint,
    };
  });
}

