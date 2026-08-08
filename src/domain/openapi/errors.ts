export type OpenApiErrorCode =
  | 'INVALID_DOCUMENT'
  | 'INVALID_JSON'
  | 'INVALID_YAML'
  | 'MISSING_OPENAPI_VERSION'
  | 'UNSUPPORTED_OPENAPI_VERSION'
  | 'MISSING_INFO'
  | 'MISSING_PATHS';

export class OpenApiParseError extends Error {
  public readonly code: OpenApiErrorCode;
  public readonly details?: string;

  constructor(code: OpenApiErrorCode, message: string, details?: string) {
    super(message);
    this.name = 'OpenApiParseError';
    this.code = code;
    this.details = details;

    if ((Error as any).captureStackTrace) {
      (Error as any).captureStackTrace(this, OpenApiParseError);
    }
  }
}
