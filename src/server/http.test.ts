import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { z, ZodError } from 'zod';

import {
  ApiError,
  badRequest,
  conflict,
  forbidden,
  handle,
  json,
  notFound,
  parseBody,
  parseQuery,
  requestMeta,
  tooManyRequests,
  unauthorized,
} from './http';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 14): the
 * request/response plumbing in ./http — every /api/v1 handler's failure
 * surface. The factories decide the status a client sees, `handle` decides
 * whether a thrown error becomes a 400, a 500, or a leaked stack, and
 * `parseBody` / `parseQuery` / `requestMeta` are the shared input readers.
 * A factory with the wrong status, or a `handle` that lets a ZodError
 * through as a 500, turns a client mistake into a server error.
 */

function zodError<T>(schema: z.ZodType<T>, value: unknown): ZodError {
  const parsed = schema.safeParse(value);
  if (parsed.success) throw new Error('expected a ZodError');
  return parsed.error;
}

function assertApiError(
  error: unknown,
  status: number,
  message: string,
  code?: string,
): boolean {
  assert.ok(error instanceof ApiError);
  assert.equal(error.status, status);
  assert.equal(error.message, message);
  assert.equal(error.code, code);
  return true;
}

describe('ApiError', () => {
  it('carries status, message, and an optional code, and is an Error', () => {
    const error = new ApiError(400, 'bad request', 'bad_request');
    assert.ok(error instanceof Error);
    assert.equal(error.name, 'ApiError');
    assert.equal(error.status, 400);
    assert.equal(error.message, 'bad request');
    assert.equal(error.code, 'bad_request');
  });

  it('leaves code undefined when none is given', () => {
    const error = new ApiError(404, 'not found');
    assert.equal(error.code, undefined);
  });
});

describe('status factories', () => {
  it('badRequest is a 400 with the given message and optional code', () => {
    assertApiError(badRequest('bad id'), 400, 'bad id');
    assertApiError(badRequest('bad id', 'invalid_id'), 400, 'bad id', 'invalid_id');
  });

  it('unauthorized defaults to "authorization required" at 401', () => {
    assertApiError(unauthorized(), 401, 'authorization required');
    assertApiError(unauthorized('custom'), 401, 'custom');
  });

  it('forbidden defaults to "forbidden" at 403', () => {
    assertApiError(forbidden(), 403, 'forbidden');
  });

  it('notFound defaults to "not found" at 404', () => {
    assertApiError(notFound(), 404, 'not found');
    assertApiError(notFound('contract not found'), 404, 'contract not found');
  });

  it('conflict is a 409 with an optional code', () => {
    assertApiError(conflict('room full', 'room_full'), 409, 'room full', 'room_full');
  });

  it('tooManyRequests is a 429 with an optional code', () => {
    assertApiError(tooManyRequests('slow down', 'viewer_quota'), 429, 'slow down', 'viewer_quota');
  });
});

describe('json', () => {
  it('returns 200 by default with the body as JSON', async () => {
    const res = json({ ok: true });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('honours an explicit status', async () => {
    const res = json({ created: true }, 201);
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { created: true });
  });
});

describe('handle', () => {
  it('passes a successful handler result through untouched', async () => {
    const wrapped = handle(async () => json({ ok: true }));
    const res = await wrapped();
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('maps an ApiError to its status with { error, code }', async () => {
    const wrapped = handle(async () => {
      throw badRequest('pattern is too short', 'too_short');
    });
    const res = await wrapped();
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'pattern is too short', code: 'too_short' });
  });

  it('omits the code key when the ApiError has no code', async () => {
    const wrapped = handle(async () => {
      throw notFound();
    });
    const res = await wrapped();
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), { error: 'not found' });
  });

  it('maps a ZodError to a 400 with the first issue as "path: message"', async () => {
    const error = zodError(z.object({ name: z.string() }), {});
    const wrapped = handle(async () => {
      throw error;
    });
    const res = await wrapped();
    assert.equal(res.status, 400);
    const body = (await res.json()) as { error: string };
    assert.ok(body.error.startsWith('name: '), `expected "name: …", got ${body.error}`);
  });

  it('uses the bare message for a ZodError with no path', async () => {
    const error = zodError(z.string(), 42);
    const wrapped = handle(async () => {
      throw error;
    });
    const res = await wrapped();
    assert.equal(res.status, 400);
    const body = (await res.json()) as { error: string };
    assert.equal(typeof body.error, 'string');
    assert.ok(body.error.length > 0);
  });

  it('maps a ZodError with no issues to "invalid request"', async () => {
    const wrapped = handle(async () => {
      throw new ZodError([]);
    });
    const res = await wrapped();
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'invalid request' });
  });

  it('maps an unknown error to a 500 without leaking the detail, and logs it', async () => {
    const original = console.error;
    let logged = 0;
    console.error = () => {
      logged += 1;
    };
    try {
      const wrapped = handle(async () => {
        throw new Error('boom');
      });
      const res = await wrapped();
      assert.equal(res.status, 500);
      assert.deepEqual(await res.json(), { error: 'internal server error' });
      assert.equal(logged, 1);
    } finally {
      console.error = original;
    }
  });
});

describe('parseBody', () => {
  const schema = z.object({ name: z.string() });

  it('treats an empty body as {}', async () => {
    const request = new Request('https://example.com/', { method: 'POST', body: '' });
    assert.deepEqual(await parseBody(request, z.object({})), {});
  });

  it('parses valid JSON and validates it against the schema', async () => {
    const request = new Request('https://example.com/', {
      method: 'POST',
      body: '{"name":"aisha"}',
    });
    assert.deepEqual(await parseBody(request, schema), { name: 'aisha' });
  });

  it('rejects invalid JSON as a 400 "invalid JSON body"', async () => {
    const request = new Request('https://example.com/', { method: 'POST', body: '{oops' });
    await assert.rejects(parseBody(request, schema), (error: unknown) =>
      assertApiError(error, 400, 'invalid JSON body'),
    );
  });

  it('lets a schema failure through as a ZodError for handle() to map', async () => {
    const request = new Request('https://example.com/', {
      method: 'POST',
      body: '{"name":1}',
    });
    await assert.rejects(
      parseBody(request, schema),
      (error: unknown) => error instanceof ZodError,
    );
  });
});

describe('parseQuery', () => {
  it('parses query params against the schema', () => {
    const request = new Request('https://example.com/?a=1&b=two');
    const parsed = parseQuery(request, z.object({ a: z.coerce.number(), b: z.string() }));
    assert.deepEqual(parsed, { a: 1, b: 'two' });
  });

  it('throws a ZodError when a required param is missing', () => {
    const request = new Request('https://example.com/?b=two');
    assert.throws(
      () => parseQuery(request, z.object({ a: z.coerce.number(), b: z.string() })),
      (error: unknown) => error instanceof ZodError,
    );
  });
});

describe('requestMeta', () => {
  it('takes the leftmost x-forwarded-for entry, trimmed', () => {
    const request = new Request('https://example.com/', {
      headers: { 'x-forwarded-for': '  1.2.3.4  , 5.6.7.8', 'user-agent': 'test-agent' },
    });
    assert.deepEqual(requestMeta(request), { ipAddress: '1.2.3.4', userAgent: 'test-agent' });
  });

  it('falls back to x-real-ip when there is no forwarded header', () => {
    const request = new Request('https://example.com/', {
      headers: { 'x-real-ip': '9.9.9.9' },
    });
    assert.deepEqual(requestMeta(request), { ipAddress: '9.9.9.9', userAgent: null });
  });

  it('returns nulls when neither IP header nor user agent is present', () => {
    const request = new Request('https://example.com/');
    assert.deepEqual(requestMeta(request), { ipAddress: null, userAgent: null });
  });
});
