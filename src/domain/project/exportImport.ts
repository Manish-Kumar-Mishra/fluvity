import type { FluvityProject } from '@/domain/openapi/types';
import type { ApiFlow } from '@/domain/flow/types';

export interface FluvityProjectBundle {
  fluvityVersion: string;
  exportedAt: string;
  project: FluvityProject;
  flows: ApiFlow[];
  settings?: Record<string, any>;
}

export function exportProjectBundle(project: FluvityProject, flows: ApiFlow[], settings?: Record<string, any>) {
  const bundle: FluvityProjectBundle = {
    fluvityVersion: '1.0',
    exportedAt: new Date().toISOString(),
    project,
    flows,
    settings,
  };

  const jsonStr = JSON.stringify(bundle, null, 2);
  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'project';
  const fileName = `${slug}.fluvity.json`;

  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseFluvityProjectBundle(jsonString: string): FluvityProjectBundle | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed && parsed.project && parsed.project.name && Array.isArray(parsed.project.endpoints)) {
      return parsed as FluvityProjectBundle;
    }
    return null;
  } catch {
    return null;
  }
}
