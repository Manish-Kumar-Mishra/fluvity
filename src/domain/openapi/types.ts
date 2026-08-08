import type { EndpointDetail, SchemaDetail } from '@/domain/api/types';
import type { DomainSummary } from '@/domain/project/types';


export interface RawInfoObject {
  title: string;
  version: string;
  description?: string;
}

export interface RawServerObject {
  url: string;
  description?: string;
}

export interface RawParameterObject {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  description?: string;
  schema?: RawSchemaObject;
}

export interface RawMediaTypeObject {
  schema?: RawSchemaObject;
  example?: unknown;
}

export interface RawRequestBodyObject {
  description?: string;
  required?: boolean;
  content?: Record<string, RawMediaTypeObject>;
}

export interface RawResponseObject {
  description: string;
  content?: Record<string, RawMediaTypeObject>;
}

export interface RawSecurityRequirementObject {
  [schemeName: string]: string[];
}

export interface RawOperationObject {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  deprecated?: boolean;
  parameters?: RawParameterObject[];
  requestBody?: RawRequestBodyObject;
  responses?: Record<string, RawResponseObject>;
  security?: RawSecurityRequirementObject[];
}

export type RawPathItemObject = Partial<Record<'get' | 'post' | 'put' | 'patch' | 'delete' | 'head' | 'options', RawOperationObject>>;

export interface RawSchemaObject {
  type?: string;
  format?: string;
  description?: string;
  required?: string[];
  nullable?: boolean;
  enum?: string[];
  properties?: Record<string, RawSchemaObject>;
  items?: RawSchemaObject;
  $ref?: string;
  example?: unknown;
  oneOf?: RawSchemaObject[];
  anyOf?: RawSchemaObject[];
  allOf?: RawSchemaObject[];
}

export interface RawSecuritySchemeObject {
  type: string;
  description?: string;
  name?: string;
  in?: string;
  scheme?: string;
  bearerFormat?: string;
}

export interface RawComponentsObject {
  schemas?: Record<string, RawSchemaObject>;
  securitySchemes?: Record<string, RawSecuritySchemeObject>;
}

export interface RawOpenApiDocument {
  openapi?: string;
  swagger?: string;
  info?: RawInfoObject;
  servers?: RawServerObject[];
  paths?: Record<string, RawPathItemObject>;
  components?: RawComponentsObject;
  security?: RawSecurityRequirementObject[];
  tags?: { name: string; description?: string }[];
}


export type SpecFormat = 'json' | 'yaml';

export interface NormalizedSecurityScheme {
  name: string;
  type: string;
  scheme?: string;
  bearerFormat?: string;
  description?: string;
}

export interface FluvityProject {
  id: string;
  name: string;
  description: string;
  apiVersion: string;
  openapiVersion: string;
  specificationFormat: SpecFormat;
  importedAt: string;
  updatedAt?: string;
  servers: { url: string; description?: string }[];
  endpoints: EndpointDetail[];
  schemas: SchemaDetail[];
  domains: DomainSummary[];
  securitySchemes: NormalizedSecurityScheme[];
  statistics: {
    endpoints: number;
    schemas: number;
    domains: number;
    authenticated: number;
    deprecated: number;
  };
}
