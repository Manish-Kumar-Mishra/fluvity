import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ApiFlow } from '@/domain/flow/types';
import { SAMPLE_FLOWS } from '../data/sampleFlows';

const STORAGE_KEY = 'fluvity:projects:flows';

interface FlowsState {
  flowsByProject: Record<string, ApiFlow[]>;
  getProjectFlows: (projectId: string) => ApiFlow[];
  getFlow: (projectId: string, flowId: string) => ApiFlow | undefined;
  createFlow: (projectId: string, name: string, description: string) => ApiFlow;
  updateFlow: (projectId: string, updatedFlow: ApiFlow) => void;
  renameFlow: (projectId: string, id: string, name: string) => void;
  duplicateFlow: (projectId: string, id: string) => ApiFlow | null;
  deleteFlow: (projectId: string, id: string) => void;
  importFlow: (projectId: string, flow: ApiFlow) => void;
  duplicateProjectFlows: (oldProjectId: string, newProjectId: string) => void;
  removeAllProjectFlows: (projectId: string) => void;
  importProjectFlows: (projectId: string, flows: ApiFlow[]) => void;
}

export const useFlowsStore = create<FlowsState>()(
  persist(
    (set, get) => ({
      flowsByProject: {
        'sample-project': SAMPLE_FLOWS,
      },

      getProjectFlows: (projectId: string) => {
        const state = get();
        if (state.flowsByProject[projectId]) {
          return state.flowsByProject[projectId];
        }
        if (projectId === 'sample-project' || projectId === 'sample') {
          return SAMPLE_FLOWS;
        }
        return [];
      },

      getFlow: (projectId: string, flowId: string) => {
        const flows = get().getProjectFlows(projectId);
        return flows.find((f) => f.id === flowId);
      },

      createFlow: (projectId: string, name: string, description: string) => {
        const newFlow: ApiFlow = {
          id: `flow-${Date.now()}`,
          name: name.trim(),
          description: description.trim(),
          status: 'draft',
          steps: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => {
          const currentFlows = state.getProjectFlows(projectId);
          return {
            flowsByProject: {
              ...state.flowsByProject,
              [projectId]: [newFlow, ...currentFlows],
            },
          };
        });

        return newFlow;
      },

      updateFlow: (projectId: string, updatedFlow: ApiFlow) => {
        set((state) => {
          const currentFlows = state.getProjectFlows(projectId);
          const updated = currentFlows.map((flow) =>
            flow.id === updatedFlow.id
              ? { ...updatedFlow, updatedAt: new Date().toISOString() }
              : flow
          );
          return {
            flowsByProject: {
              ...state.flowsByProject,
              [projectId]: updated,
            },
          };
        });
      },

      renameFlow: (projectId: string, id: string, name: string) => {
        set((state) => {
          const currentFlows = state.getProjectFlows(projectId);
          const updated = currentFlows.map((flow) =>
            flow.id === id
              ? { ...flow, name: name.trim(), updatedAt: new Date().toISOString() }
              : flow
          );
          return {
            flowsByProject: {
              ...state.flowsByProject,
              [projectId]: updated,
            },
          };
        });
      },

      duplicateFlow: (projectId: string, id: string) => {
        const currentFlows = get().getProjectFlows(projectId);
        const target = currentFlows.find((f) => f.id === id);
        if (!target) return null;

        const duplicated: ApiFlow = {
          ...target,
          id: `flow-${Date.now()}`,
          name: `${target.name} Copy`,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          flowsByProject: {
            ...state.flowsByProject,
            [projectId]: [duplicated, ...currentFlows],
          },
        }));

        return duplicated;
      },

      deleteFlow: (projectId: string, id: string) => {
        set((state) => {
          const currentFlows = state.getProjectFlows(projectId);
          return {
            flowsByProject: {
              ...state.flowsByProject,
              [projectId]: currentFlows.filter((f) => f.id !== id),
            },
          };
        });
      },

      importFlow: (projectId: string, flow: ApiFlow) => {
        set((state) => {
          const currentFlows = state.getProjectFlows(projectId);
          return {
            flowsByProject: {
              ...state.flowsByProject,
              [projectId]: [flow, ...currentFlows],
            },
          };
        });
      },

      duplicateProjectFlows: (oldProjectId: string, newProjectId: string) => {
        const sourceFlows = get().getProjectFlows(oldProjectId);
        const copiedFlows = sourceFlows.map((f) => ({
          ...f,
          id: `flow-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));

        set((state) => ({
          flowsByProject: {
            ...state.flowsByProject,
            [newProjectId]: copiedFlows,
          },
        }));
      },

      removeAllProjectFlows: (projectId: string) => {
        set((state) => {
          const { [projectId]: _, ...remaining } = state.flowsByProject;
          return {
            flowsByProject: remaining,
          };
        });
      },

      importProjectFlows: (projectId: string, flows: ApiFlow[]) => {
        set((state) => ({
          flowsByProject: {
            ...state.flowsByProject,
            [projectId]: flows,
          },
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 3,
      migrate: (persistedState: any, version: number) => {
        if (version < 3 || !persistedState || typeof persistedState.flowsByProject !== 'object') {
          return {
            flowsByProject: {
              'sample-project': SAMPLE_FLOWS,
            },
          };
        }
        return persistedState as FlowsState;
      },
    }
  )
);
