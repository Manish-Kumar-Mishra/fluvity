import { OpenApiParseError } from '@/domain/openapi/errors';

export interface DisplayError {
  title: string;
  message: string;
}

export function mapImportError(error: unknown, fileName?: string): DisplayError {
  if (error instanceof OpenApiParseError) {
    switch (error.code) {
      case 'INVALID_JSON':
        return {
          title: 'Invalid JSON file',
          message: "We couldn't parse this JSON file. Please check for syntax or formatting errors.",
        };
      case 'INVALID_YAML':
        return {
          title: 'Invalid YAML',
          message: "We couldn't parse this YAML file. Check the file syntax and try again.",
        };
      case 'MISSING_OPENAPI_VERSION':
        return {
          title: 'Missing OpenAPI version',
          message: 'This file does not appear to contain a valid "openapi" specification string.',
        };
      case 'UNSUPPORTED_OPENAPI_VERSION':
        return {
          title: 'Unsupported OpenAPI version',
          message: error.message || 'Fluvity currently supports OpenAPI 3.0 and 3.1.',
        };
      case 'MISSING_INFO':
        return {
          title: 'Missing API info',
          message: 'This specification is missing the required "info" object or API "title".',
        };
      case 'MISSING_PATHS':
        return {
          title: 'Missing API paths',
          message: 'This OpenAPI specification does not contain a valid "paths" object.',
        };
      case 'INVALID_DOCUMENT':
      default:
        return {
          title: 'Invalid OpenAPI document',
          message: error.message || 'The uploaded file could not be parsed as a valid OpenAPI document.',
        };
    }
  }

  const rawMessage = (error as Error)?.message || '';
  if (rawMessage.includes('up to 10 MB')) {
    return {
      title: 'File is too large',
      message: 'File is too large. Fluvity currently supports OpenAPI files up to 10 MB.',
    };
  }

  if (rawMessage.includes('JSON, YAML, or YML')) {
    return {
      title: 'Invalid file type',
      message: 'Choose a JSON, YAML, or YML OpenAPI file.',
    };
  }

  return {
    title: 'Import Failed',
    message: fileName ? `Failed to parse "${fileName}". Please ensure it is a valid OpenAPI 3.0 or 3.1 specification.` : 'Failed to parse file. Please try another OpenAPI specification.',
  };
}
