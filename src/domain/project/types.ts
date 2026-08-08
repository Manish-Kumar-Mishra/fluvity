import type { HttpMethod } from '@/domain/api/types';

export interface ApiProjectSummary {
  id: string;
  name: string;
  version: string;
  description?: string;
  endpointCount: number;
  schemaCount: number;
  updatedAt: string;
}

export interface DomainSummary {
  name: string;
  endpointCount: number;
  methodCounts: Partial<Record<HttpMethod, number>>;
}

export interface ApiProjectDetails {
  id: string;
  name: string;
  version: string;
  openApiVersion: string;
  description: string;
  format: 'JSON' | 'YAML';
  server: string;
  security: string;
  importedAt: string;
  statistics: {
    endpoints: number;
    schemas: number;
    domains: number;
    authenticated: number;
    deprecated: number;
  };
  domains: DomainSummary[];
}
