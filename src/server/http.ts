import { NextResponse } from 'next/server';
import { ZodError, type ZodType } from 'zod';

/**
 * Request/response plumbing for the /api/v1 handlers.
 *
 * The Go service answered failures with `{"error": "<message>"}` and the SPA's
 * axios interceptor keys off both that body and the status code, so the shape
 * is preserved exactly.
 */

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const badRequest = (message: string, code?: string) => new ApiError(400, message, code);
export const unauthorized = (message = 'authorization required') => new ApiError(401, message);
export const forbidden = (message = 'forbidden') => new ApiError(403, message);
export const notFound = (message = 'not found') => new ApiError(404, message);
export const conflict = (message: string, code?: string) => new ApiError(409, message, code);
export const tooManyRequests = (message: string, code?: string) => new ApiError(429, message, code);

export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status });
}

/**
 * Wraps a handler so thrown ApiErrors become their status code and anything
 * else becomes a 500 with the detail kept server-side. Zod failures surface as
 * 400s carrying the first field message, matching how the Gin binding errors
 * read to the client.
 */
export function handle<Args extends unknown[]>(
  fn: (...args: Args) => Promise<NextResponse>,
): (...args: Args) => Promise<NextResponse> {
  return async (...args: Args) => {
    try {
      return await fn(...args);
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json(
          error.code ? { error: error.message, code: error.code } : { error: error.message },
          { status: error.status },
        );
      }
      if (error instanceof ZodError) {
        return NextResponse.json({ error: formatZodError(error) }, { status: 400 });
      }
      console.error('[api] unhandled error', error);
      return NextResponse.json({ error: 'internal server error' }, { status: 500 });
    }
  };
}

function formatZodError(error: ZodError): string {
  const first = error.issues[0];
  if (!first) return 'invalid request';
  const path = first.path.join('.');
  return path ? `${path}: ${first.message}` : first.message;
}

/** Parses and validates a JSON body, treating an empty body as `{}`. */
export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    const text = await request.text();
    raw = text ? JSON.parse(text) : {};
  } catch {
    throw badRequest('invalid JSON body');
  }
  return schema.parse(raw);
}

/** Validates query string parameters. */
export function parseQuery<T>(request: Request, schema: ZodType<T>): T {
  const url = new URL(request.url);
  return schema.parse(Object.fromEntries(url.searchParams));
}

/**
 * Client IP and user agent, recorded on contract signatures as evidence.
 * Vercel terminates TLS at the edge, so the real address is in the leftmost
 * x-forwarded-for entry.
 */
export function requestMeta(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  return {
    ipAddress: forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || null,
    userAgent: request.headers.get('user-agent') || null,
  };
}
