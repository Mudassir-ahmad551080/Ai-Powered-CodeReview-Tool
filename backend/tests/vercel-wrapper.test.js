import { describe, it, expect, vi } from 'vitest';

// Mock the real app so we can capture the handler call shape.
vi.mock('../src/app.js', () => ({
  default: vi.fn(),
}));

import handler from '../api/index.js';
import app from '../src/app.js';

const buildRes = () => ({ sent: null, statusCode: null });
const fakeRes = () => {
  const r = buildRes();
  return r;
};

describe('Vercel wrapper (api/index.js)', () => {
  it('strips the /api prefix and forwards to the express app', async () => {
    app.mockResolvedValueOnce('handled');
    const req = { url: '/api/ai/get-response' };
    const res = fakeRes();

    const result = await handler(req, res);

    expect(req.url).toBe('/ai/get-response');
    expect(app).toHaveBeenCalledWith(req, res);
    expect(result).toBe('handled');
  });

  it('leaves non-/api urls untouched', async () => {
    app.mockResolvedValueOnce('handled');
    const req = { url: '/something/else' };
    const res = fakeRes();

    await handler(req, res);

    expect(req.url).toBe('/something/else');
    expect(app).toHaveBeenCalledWith(req, res);
  });
});
