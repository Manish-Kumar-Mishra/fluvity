import YAML from 'yaml';
import { OpenApiParseError } from './errors';
import type { RawOpenApiDocument, SpecFormat } from './types';

export interface ParseResult {
  document: RawOpenApiDocument;
  format: SpecFormat;
}

export function parseRawSpecification(content: string, filename?: string): ParseResult {
  const trimmed = content.trim();

  if (!trimmed) {
    throw new OpenApiParseError('INVALID_DOCUMENT', 'Specification file is empty.');
  }

  const isYamlFilename = Boolean(
    filename && (filename.toLowerCase().endsWith('.yaml') || filename.toLowerCase().endsWith('.yml'))
  );
  const isJsonFilename = Boolean(filename && filename.toLowerCase().endsWith('.json'));

  const looksLikeJson = trimmed.startsWith('{') || trimmed.startsWith('[');

  if (isJsonFilename || (looksLikeJson && !isYamlFilename)) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new OpenApiParseError('INVALID_DOCUMENT', 'OpenAPI document root must be a JSON object.');
      }
      return { document: parsed as RawOpenApiDocument, format: 'json' };
    } catch (err) {
      if (err instanceof OpenApiParseError) throw err;
      throw new OpenApiParseError('INVALID_JSON', 'Failed to parse JSON specification.', (err as Error).message);
    }
  }

  try {
    const doc = YAML.parseDocument(trimmed);

    if (doc.errors && doc.errors.length > 0) {
      throw new OpenApiParseError(
        'INVALID_YAML',
        'We couldn\'t parse this YAML file. Check the file syntax and try again.',
        doc.errors[0].message
      );
    }

    const parsed = doc.toJS();

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new OpenApiParseError('INVALID_YAML', 'YAML document root must be a valid OpenAPI specification object.');
    }

    return { document: parsed as RawOpenApiDocument, format: 'yaml' };
  } catch (err) {
    if (err instanceof OpenApiParseError) throw err;
    throw new OpenApiParseError('INVALID_YAML', 'We couldn\'t parse this YAML file. Check the file syntax and try again.', (err as Error).message);
  }
}
