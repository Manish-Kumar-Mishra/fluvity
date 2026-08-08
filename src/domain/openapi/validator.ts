import { OpenApiParseError } from './errors';
import type { RawOpenApiDocument } from './types';

export function validateOpenApiDocument(document: RawOpenApiDocument): void {
  if (typeof document !== 'object' || document === null) {
    throw new OpenApiParseError('INVALID_DOCUMENT', 'Document root must be an object.');
  }

  if (document.swagger && String(document.swagger).startsWith('2.')) {
    throw new OpenApiParseError(
      'UNSUPPORTED_OPENAPI_VERSION',
      'Swagger 2.0 is not supported. Please convert your specification to OpenAPI 3.0.x or 3.1.x.'
    );
  }

  if (!document.openapi || typeof document.openapi !== 'string') {
    throw new OpenApiParseError(
      'MISSING_OPENAPI_VERSION',
      'Specification is missing a valid "openapi" version string.'
    );
  }

  const version = document.openapi.trim();
  const isV3 = version.startsWith('3.0') || version.startsWith('3.1');

  if (!isV3) {
    throw new OpenApiParseError(
      'UNSUPPORTED_OPENAPI_VERSION',
      `Unsupported OpenAPI version "${version}". Fluvity V1 supports OpenAPI 3.0.x and 3.1.x.`
    );
  }

  if (!document.info || typeof document.info !== 'object') {
    throw new OpenApiParseError('MISSING_INFO', 'Specification is missing the required "info" object.');
  }

  if (!document.info.title || typeof document.info.title !== 'string') {
    throw new OpenApiParseError('MISSING_INFO', 'Specification info object is missing a valid "title" string.');
  }

  if (!document.paths || typeof document.paths !== 'object') {
    throw new OpenApiParseError('MISSING_PATHS', 'Specification is missing the required "paths" object.');
  }
}
