import { OpenApiParseError } from '@/domain/openapi/errors';

export const MAX_OPENAPI_FILE_SIZE = 10 * 1024 * 1024; // 10 MB in bytes
export const ALLOWED_EXTENSIONS = ['.json', '.yaml', '.yml'];

export function validateImportFile(file: File): void {
  const fileNameLower = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => fileNameLower.endsWith(ext));

  if (!hasValidExt) {
    throw new OpenApiParseError(
      'INVALID_DOCUMENT',
      'Choose a JSON, YAML, or YML OpenAPI file.'
    );
  }

  if (file.size > MAX_OPENAPI_FILE_SIZE) {
    throw new OpenApiParseError(
      'INVALID_DOCUMENT',
      'File is too large. Fluvity currently supports OpenAPI files up to 10 MB.'
    );
  }
}

export async function readFileContent(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return await file.text();
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file from browser.'));
    reader.readAsText(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
