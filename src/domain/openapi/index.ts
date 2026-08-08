import { parseRawSpecification } from './parser';
import { validateOpenApiDocument } from './validator';
import { normalizeOpenApiDocument } from './normalizer';
import type { FluvityProject } from './types';

export * from './types';
export * from './errors';
export { parseRawSpecification } from './parser';
export { validateOpenApiDocument } from './validator';
export { normalizeOpenApiDocument, getSchemaNameFromRef, getDeterministicEndpointId } from './normalizer';


export function parseAndNormalizeOpenApi(content: string, filename?: string): FluvityProject {
  const { document, format } = parseRawSpecification(content, filename);
  validateOpenApiDocument(document);
  return normalizeOpenApiDocument(document, { format, filename });
}
