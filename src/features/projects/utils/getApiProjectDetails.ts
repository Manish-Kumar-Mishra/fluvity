import type { FluvityProject } from '@/domain/openapi/types';
import type { ApiProjectDetails } from '@/domain/project/types';

export function getApiProjectDetails(project: FluvityProject): ApiProjectDetails {
  const server = project.servers[0]?.url || 'Not specified';
  const security =
    project.securitySchemes.length > 0
      ? project.securitySchemes.map((s) => s.name).join(', ')
      : 'None';

  return {
    id: project.id,
    name: project.name,
    version: project.apiVersion,
    openApiVersion: project.openapiVersion,
    description: project.description || 'No description provided for this specification.',
    format: project.specificationFormat.toUpperCase() as 'JSON' | 'YAML',
    server,
    security,
    importedAt: new Date(project.importedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    statistics: project.statistics,
    domains: project.domains,
  };
}
