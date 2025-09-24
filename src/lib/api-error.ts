// Standardized API error response utility
export type ApiErrorResponse = {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
};

export function createApiErrorResponse(
  error: string,
  message: string,
  statusCode: number = 500,
  details?: any
): ApiErrorResponse {
  return { error, message, statusCode, ...(details ? { details } : {}) };
}

// Usage example:
// return Response.json(createApiErrorResponse('Not Found', 'User not found', 404));
