import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { FluvityProject } from '@/domain/openapi/types';
import { parseAndNormalizeOpenApi } from '@/domain/openapi';
import commerceApiFixture from '@/domain/openapi/__fixtures__/commerce-api.json';

const STORAGE_KEY = 'fluvity:projects-store';

export interface ProjectSettings {
  defaultServerUrl?: string;
  layoutOrientation?: 'horizontal' | 'vertical';
  theme?: 'dark' | 'light' | 'system';
}

interface ProjectState {
  projects: Record<string, FluvityProject>;
  activeProjectId: string | null;
  recentProjects: Record<string, number>;
  projectSettings: Record<string, ProjectSettings>;

  addProject: (project: FluvityProject) => string;
  getProject: (projectId: string) => FluvityProject | undefined;
  setActiveProjectId: (projectId: string | null) => void;
  updateProject: (projectId: string, updates: { name?: string; apiVersion?: string; description?: string }) => void;
  duplicateProject: (projectId: string) => string | null;
  removeProject: (projectId: string) => void;
  hasProject: (projectId: string) => boolean;
  ensureSampleProject: () => FluvityProject;
  recordRecentProject: (projectId: string) => void;
  updateSettings: (projectId: string, settings: Partial<ProjectSettings>) => void;
}

function generateUniqueProjectId(baseId: string, existingProjects: Record<string, FluvityProject>): string {
  const sanitized = baseId.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  const idToUse = sanitized || 'project';

  if (!existingProjects[idToUse]) {
    return idToUse;
  }

  let counter = 2;
  while (existingProjects[`${idToUse}-${counter}`]) {
    counter += 1;
  }
  return `${idToUse}-${counter}`;
}

export function createSampleProject(): FluvityProject {
  const sampleJsonStr = JSON.stringify(commerceApiFixture);
  const sample = parseAndNormalizeOpenApi(sampleJsonStr, 'commerce-api.json');
  return {
    ...sample,
    id: 'sample-project',
    name: 'Commerce API (Sample)',
  };
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: {
        'sample-project': createSampleProject(),
      },
      activeProjectId: 'sample-project',
      recentProjects: {
        'sample-project': Date.now(),
      },
      projectSettings: {},

      addProject: (project) => {
        const state = get();
        const uniqueId = generateUniqueProjectId(project.id, state.projects);
        const updatedProject: FluvityProject = {
          ...project,
          id: uniqueId,
        };

        set({
          projects: {
            ...state.projects,
            [uniqueId]: updatedProject,
          },
          activeProjectId: uniqueId,
          recentProjects: {
            ...state.recentProjects,
            [uniqueId]: Date.now(),
          },
        });

        return uniqueId;
      },

      getProject: (projectId) => {
        const state = get();
        if (!state.projects[projectId] && (projectId === 'sample-project' || projectId === 'sample')) {
          return createSampleProject();
        }
        return state.projects[projectId];
      },

      setActiveProjectId: (projectId) => {
        if (!projectId) {
          set({ activeProjectId: null });
          return;
        }
        const state = get();
        set({
          activeProjectId: projectId,
          recentProjects: {
            ...state.recentProjects,
            [projectId]: Date.now(),
          },
        });
      },

      updateProject: (projectId, updates) => {
        set((state) => {
          const target = state.projects[projectId];
          if (!target) return state;

          const updated: FluvityProject = {
            ...target,
            name: updates.name !== undefined ? updates.name.trim() : target.name,
            apiVersion: updates.apiVersion !== undefined ? updates.apiVersion.trim() : target.apiVersion,
            description: updates.description !== undefined ? updates.description.trim() : target.description,
            updatedAt: new Date().toISOString(),
          };

          return {
            projects: {
              ...state.projects,
              [projectId]: updated,
            },
            recentProjects: {
              ...state.recentProjects,
              [projectId]: Date.now(),
            },
          };
        });
      },

      duplicateProject: (projectId) => {
        const state = get();
        const target = state.projects[projectId];
        if (!target) return null;

        let newName = `${target.name} (Copy)`;
        let nameCounter = 2;
        const isNameTaken = (n: string) =>
          Object.values(state.projects).some((p) => p.name.toLowerCase() === n.toLowerCase());
        while (isNameTaken(newName)) {
          newName = `${target.name} (Copy ${nameCounter})`;
          nameCounter++;
        }

        const baseId = target.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        let newId = `${baseId}-copy`;
        let idCounter = 2;
        while (state.projects[newId]) {
          newId = `${baseId}-copy-${idCounter}`;
          idCounter++;
        }

        const now = new Date().toISOString();

        const duplicated: FluvityProject = {
          ...JSON.parse(JSON.stringify(target)),
          id: newId,
          name: newName,
          importedAt: now,
          updatedAt: now,
        };

        set({
          projects: {
            ...state.projects,
            [newId]: duplicated,
          },
          activeProjectId: newId,
          recentProjects: {
            ...state.recentProjects,
            [newId]: Date.now(),
          },
        });

        return newId;
      },

      removeProject: (projectId) => {
        const state = get();
        const { [projectId]: _, ...remainingProjects } = state.projects;
        const { [projectId]: __, ...remainingRecents } = state.recentProjects;
        const { [projectId]: ___, ...remainingSettings } = state.projectSettings;

        const nextActiveId =
          state.activeProjectId === projectId
            ? Object.keys(remainingProjects)[0] || null
            : state.activeProjectId;

        set({
          projects: remainingProjects,
          recentProjects: remainingRecents,
          projectSettings: remainingSettings,
          activeProjectId: nextActiveId,
        });
      },

      hasProject: (projectId) => {
        const state = get();
        return Boolean(state.projects[projectId]);
      },

      ensureSampleProject: () => {
        const state = get();
        let sample = state.projects['sample-project'];
        if (!sample) {
          sample = createSampleProject();
          set({
            projects: {
              ...state.projects,
              'sample-project': sample,
            },
          });
        }
        return sample;
      },

      recordRecentProject: (projectId) => {
        set((state) => ({
          recentProjects: {
            ...state.recentProjects,
            [projectId]: Date.now(),
          },
        }));
      },

      updateSettings: (projectId, updates) => {
        set((state) => ({
          projectSettings: {
            ...state.projectSettings,
            [projectId]: {
              ...(state.projectSettings[projectId] || {}),
              ...updates,
            },
          },
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 2,
    }
  )
);

