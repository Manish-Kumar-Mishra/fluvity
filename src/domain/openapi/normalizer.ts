import type { EndpointDetail, SchemaDetail, SchemaProperty, HttpMethod, SchemaUsageItem, SchemaReferenceItem } from '@/domain/api/types';
import type { DomainSummary } from '@/domain/project/types';
import type {
  RawOpenApiDocument,
  RawOperationObject,
  RawSchemaObject,
  RawSecurityRequirementObject,
  SpecFormat,
  FluvityProject,
  NormalizedSecurityScheme,
} from './types';


export function getSchemaNameFromRef(ref?: string): string | undefined {
  if (!ref || typeof ref !== 'string') return undefined;
  const parts = ref.split('/');
  return parts[parts.length - 1];
}


export function getDeterministicEndpointId(method: string, path: string): string {
  const normalizedPath = path
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${method.toLowerCase()}-${normalizedPath}`;
}


function isOperationAuthenticated(
  opSecurity?: RawSecurityRequirementObject[],
  docSecurity?: RawSecurityRequirementObject[]
): boolean {
  if (opSecurity !== undefined) {
    if (opSecurity.length === 0) return false;
    return opSecurity.some((sec) => Object.keys(sec).length > 0);
  }

  if (docSecurity !== undefined && docSecurity.length > 0) {
    return docSecurity.some((sec) => Object.keys(sec).length > 0);
  }

  return false;
}


export function normalizeOpenApiDocument(
  document: RawOpenApiDocument,
  metadata: { format: SpecFormat; filename?: string }
): FluvityProject {
  const openapiVersion = document.openapi || '3.0.0';
  const info = document.info || { title: 'Untitled API', version: '1.0.0' };
  const title = info.title;
  const description = info.description || '';
  const apiVersion = info.version || '1.0.0';

  const servers = (document.servers || []).map((s) => ({
    url: s.url,
    description: s.description,
  }));

  const securitySchemes: NormalizedSecurityScheme[] = [];
  if (document.components?.securitySchemes) {
    Object.entries(document.components.securitySchemes).forEach(([name, scheme]) => {
      securitySchemes.push({
        name,
        type: scheme.type,
        scheme: scheme.scheme,
        bearerFormat: scheme.bearerFormat,
        description: scheme.description,
      });
    });
  }

  const endpoints: EndpointDetail[] = [];
  const requestSchemaNames = new Set<string>();
  const responseSchemaNames = new Set<string>();

  const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

  const trackSchemaRef = (schema?: RawSchemaObject, isRequest = false) => {
    if (!schema) return;
    const refName = getSchemaNameFromRef(schema.$ref);
    if (refName) {
      if (isRequest) requestSchemaNames.add(refName);
      else responseSchemaNames.add(refName);
    }
    if (schema.items) {
      const itemRefName = getSchemaNameFromRef(schema.items.$ref);
      if (itemRefName) {
        if (isRequest) requestSchemaNames.add(itemRefName);
        else responseSchemaNames.add(itemRefName);
      }
    }
  };

  if (document.paths) {
    Object.entries(document.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return;

      HTTP_METHODS.forEach((methodLower) => {
        const opKey = methodLower.toLowerCase() as keyof typeof pathItem;
        const op = pathItem[opKey] as RawOperationObject | undefined;

        if (!op) return;

        const method = methodLower.toUpperCase() as HttpMethod;
        const id = getDeterministicEndpointId(method, path);
        const tags = op.tags && op.tags.length > 0 ? op.tags : ['Uncategorized'];
        const authenticated = isOperationAuthenticated(op.security, document.security);
        const deprecated = Boolean(op.deprecated);

        const parameters = (op.parameters || []).map((p) => ({
          name: p.name,
          in: (['path', 'query', 'header', 'cookie'].includes(p.in) ? p.in : 'query') as any,
          type: (p.schema?.type || 'string') as string,
          required: Boolean(p.required),
          description: p.description || '',
        }));

        let requestBody: EndpointDetail['requestBody'];
        if (op.requestBody) {
          const jsonContent = op.requestBody.content?.['application/json'] || Object.values(op.requestBody.content || {})[0];
          const reqSchema = jsonContent?.schema;
          const reqSchemaName = getSchemaNameFromRef(reqSchema?.$ref) || (reqSchema?.items ? getSchemaNameFromRef(reqSchema.items.$ref) : undefined);

          trackSchemaRef(reqSchema, true);

          requestBody = {
            contentType: Object.keys(op.requestBody.content || {})[0] || 'application/json',
            schemaName: reqSchemaName || 'Payload',
            description: op.requestBody.description,
            schemaPreview: jsonContent?.example ? JSON.stringify(jsonContent.example, null, 2) : '{}',
          };
        }

        const responses = Object.entries(op.responses || {}).map(([statusStr, resObj]) => {
          const statusCode = parseInt(statusStr, 10) || 200;
          const jsonContent = resObj.content?.['application/json'] || Object.values(resObj.content || {})[0];
          const resSchema = jsonContent?.schema;
          const resSchemaName = getSchemaNameFromRef(resSchema?.$ref) || (resSchema?.items ? getSchemaNameFromRef(resSchema.items.$ref) : undefined);

          trackSchemaRef(resSchema, false);

          return {
            statusCode,
            description: resObj.description || '',
            schemaName: resSchemaName,
          };
        });

        endpoints.push({
          id,
          method,
          path,
          summary: op.summary || path,
          description: op.description || '',
          operationId: op.operationId || `${method.toLowerCase()}_${id}`,
          tags,
          requiresAuth: authenticated,
          deprecated,
          parameters,
          requestBody,
          responses,
          security: {
            required: authenticated,
            scheme: securitySchemes[0]?.name || 'Auth',
          },
        });
      });
    });
  }

  const rawSchemas = document.components?.schemas || {};
  const schemas: SchemaDetail[] = [];

  Object.entries(rawSchemas).forEach(([schemaName, rawSchema]) => {
    const isReq = requestSchemaNames.has(schemaName);
    const isRes = responseSchemaNames.has(schemaName);

    let usageType: SchemaDetail['usageType'] = 'unused';
    if (isReq && isRes) usageType = 'both';
    else if (isReq) usageType = 'request';
    else if (isRes) usageType = 'response';

    const requiredFields = new Set(rawSchema.required || []);
    const properties: SchemaProperty[] = [];
    const referencesList = new Set<string>();
    const exampleObject: Record<string, unknown> = {};

    if (rawSchema.properties) {
      Object.entries(rawSchema.properties).forEach(([propName, propSchema]) => {
        const propRef = getSchemaNameFromRef(propSchema.$ref);
        const itemRef = propSchema.items ? getSchemaNameFromRef(propSchema.items.$ref) : undefined;

        if (propRef) referencesList.add(propRef);
        if (itemRef) referencesList.add(itemRef);

        if (propSchema.example !== undefined) {
          exampleObject[propName] = propSchema.example;
        } else {
          exampleObject[propName] = propSchema.type === 'number' || propSchema.type === 'integer' ? 0 : propSchema.type === 'boolean' ? true : 'string';
        }

        properties.push({
          name: propName,
          type: (propSchema.type || (propRef ? 'object' : 'string')) as any,
          format: propSchema.format,
          required: requiredFields.has(propName),
          nullable: propSchema.nullable,
          description: propSchema.description || '',
          example: propSchema.example as any,
          enum: propSchema.enum,
          reference: propRef,
          arrayItems: propSchema.items ? { type: propSchema.items.type || 'string', reference: itemRef } : undefined,
        });
      });
    }

    const usedByOperations: SchemaUsageItem[] = [];
    endpoints.forEach((ep) => {
      if (ep.requestBody?.schemaName === schemaName) {
        usedByOperations.push({
          method: ep.method,
          path: ep.path,
          type: 'request',
        });
      }
      ep.responses.forEach((res) => {
        if (res.schemaName === schemaName) {
          usedByOperations.push({
            method: ep.method,
            path: ep.path,
            statusCode: res.statusCode,
            type: 'response',
          });
        }
      });
    });

    const references: SchemaReferenceItem[] = Array.from(referencesList).map((refName) => ({
      schemaName: refName,
      context: `Referenced property in ${schemaName}`,
    }));

    schemas.push({
      id: schemaName.toLowerCase(),
      name: schemaName,
      type: (rawSchema.type || 'object') as any,
      description: rawSchema.description || `${schemaName} data model.`,
      requiredCount: requiredFields.size,
      usageType,
      properties,
      references,
      referencedBy: [],
      usedByOperations,
      exampleJson: JSON.stringify(exampleObject, null, 2),
    });
  });

  schemas.forEach((schema) => {
    schema.references.forEach((ref) => {
      const targetSchema = schemas.find((s) => s.name === ref.schemaName);
      if (targetSchema) {
        targetSchema.referencedBy.push({
          schemaName: schema.name,
          context: `Property in ${schema.name}`,
        });
      }
    });
  });

  const domainMap = new Map<string, { count: number; methods: Record<string, number> }>();

  endpoints.forEach((ep) => {
    const dom = ep.tags?.[0] || 'Uncategorized';
    const entry = domainMap.get(dom) || { count: 0, methods: { GET: 0, POST: 0, PUT: 0, PATCH: 0, DELETE: 0 } };
    entry.count += 1;
    entry.methods[ep.method] = (entry.methods[ep.method] || 0) + 1;
    domainMap.set(dom, entry);
  });

  const domains: DomainSummary[] = Array.from(domainMap.entries()).map(([name, data]) => ({
    name,
    endpointCount: data.count,
    methodCounts: data.methods,
  }));

  const statistics = {
    endpoints: endpoints.length,
    schemas: schemas.length,
    domains: domains.length,
    authenticated: endpoints.filter((e) => e.requiresAuth).length,
    deprecated: endpoints.filter((e) => e.deprecated).length,
  };

  const projectId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'imported-project';

  return {
    id: projectId,
    name: title,
    description,
    apiVersion,
    openapiVersion,
    specificationFormat: metadata.format,
    importedAt: new Date().toISOString(),
    servers,
    endpoints,
    schemas,
    domains,
    securitySchemes,
    statistics,
  };
}
