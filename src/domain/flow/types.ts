export type FlowStatus = 'draft' | 'complete';

export interface FlowStepPosition {
  x: number;
  y: number;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
}

export interface FlowStep {
  id: string;
  endpointId: string;
  order: number;
  title?: string;
  note?: string;
  position?: FlowStepPosition;
}

export interface ApiFlow {
  id: string;
  name: string;
  description: string;
  status: FlowStatus;
  steps: FlowStep[];
  edges?: FlowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiFlowSummary {
  id: string;
  projectId: string;
  name: string;
  nodeCount: number;
  updatedAt: string;
}

