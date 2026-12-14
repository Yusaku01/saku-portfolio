import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleCspReport } from './handle-csp-report';

const reportRequest = (body: string, headers: Record<string, string> = {}, method = 'POST') =>
  new Request('https://example.com/csp-report', {
    method,
    headers: { 'content-type': 'application/csp-report', ...headers },
    body: method === 'POST' ? body : undefined,
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('handleCspReport', () => {
  it('logs a valid report without query strings and responds with 204', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const response = await handleCspReport(
      reportRequest(
        JSON.stringify({
          'csp-report': { 'blocked-uri': 'https://evil.example/x.js?token=secret' },
        })
      )
    );

    expect(response.status).toBe(204);
    expect(log).toHaveBeenCalledOnce();
    const logged = String(log.mock.calls[0][0]);
    expect(logged).toContain('https://evil.example/x.js');
    expect(logged).not.toContain('token=secret');
  });

  it('answers preflight requests and rejects other methods', async () => {
    expect((await handleCspReport(reportRequest('', {}, 'OPTIONS'))).status).toBe(204);
    const rejected = await handleCspReport(reportRequest('', {}, 'GET'));
    expect(rejected.status).toBe(405);
    expect(rejected.headers.get('allow')).toBe('POST, OPTIONS');
  });

  it('rejects unsupported media types, invalid JSON, and oversized bodies', async () => {
    expect(
      (await handleCspReport(reportRequest('{}', { 'content-type': 'text/plain' }))).status
    ).toBe(415);
    expect((await handleCspReport(reportRequest('{'))).status).toBe(400);
    expect((await handleCspReport(reportRequest('x'.repeat(16 * 1024 + 1)))).status).toBe(413);
    expect(
      (await handleCspReport(reportRequest('{}', { 'content-length': '999999' }))).status
    ).toBe(413);
  });
});
