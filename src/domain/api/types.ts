export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' | string;

export interface EndpointParameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  type: string;
  required: boolean;
  description: string;
  example?: string;
}

export interface EndpointRequestBody {
  contentType: string;
  schemaName: string;
  schemaPreview: string;
  description?: string;
}

export interface EndpointResponse {
  statusCode: number | string;
  description: string;
  schemaName?: string;
  example?: string;
}

export interface EndpointSecurity {
  required: boolean;
  scheme?: string;
  type?: string;
  format?: string;
  description?: string;
}

export interface EndpointSummary {
  id: string;
  method: HttpMethod;
  path: string;
  summary?: string;
  tags?: string[];
  requiresAuth?: boolean;
  deprecated?: boolean;
}

export interface EndpointDetail extends EndpointSummary {
  description?: string;
  operationId: string;
  parameters: EndpointParameter[];
  requestBody?: EndpointRequestBody;
  responses: EndpointResponse[];
  security: EndpointSecurity;
}

export interface SchemaProperty {
  name: string;
  type: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array';
  format?: string;
  required: boolean;
  nullable?: boolean;
  description: string;
  example?: string | number | boolean;
  enum?: string[];
  reference?: string;
  arrayItems?: { type: string; reference?: string };
}

export interface SchemaReferenceItem {
  schemaName: string;
  context: string;
}

export interface SchemaUsageItem {
  method: HttpMethod;
  path: string;
  statusCode?: string | number;
  type: 'request' | 'response';
}

export interface SchemaSummary {
  id: string;
  name: string;
  type: 'object' | 'array' | 'string' | 'enum';
  description?: string;
}

export interface SchemaDetail extends SchemaSummary {
  properties: SchemaProperty[];
  requiredCount: number;
  usageType: 'request' | 'response' | 'both' | 'unused';
  references: SchemaReferenceItem[];
  referencedBy: SchemaReferenceItem[];
  usedByOperations: SchemaUsageItem[];
  exampleJson: string;
}
