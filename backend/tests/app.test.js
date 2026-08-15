import { describe, it, expect } from 'vitest';
import request from 'supertest';

// Mock the Groq service BEFORE importing the app so the controller's
// generateCodeReview import resolves to our stub.
vi.mock('../src/services/ai.service.js', () => ({
  generateCodeReview: vi.fn(),
}));

import app from '../src/app.js';
import { generateCodeReview } from '../src/services/ai.service.js';

describe('Express app — root & health endpoints', () => {
  it('GET / responds with "Hello, World!"', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Hello, World!');
  });
});

describe('POST /ai/get-response', () => {
  it('returns 400 when prompt is missing', async () => {
    const res = await request(app)
      .post('/ai/get-response')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Prompt is required' });
  });

  it('returns 400 when prompt is an empty string', async () => {
    const res = await request(app)
      .post('/ai/get-response')
      .send({ prompt: '' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Prompt is required' });
  });

  it('returns the AI review on success', async () => {
    generateCodeReview.mockResolvedValueOnce('### 📊 Code Evaluation\nLooks good.');

    const res = await request(app)
      .post('/ai/get-response')
      .send({ prompt: 'const x = 1;' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: '### 📊 Code Evaluation\nLooks good.',
    });
    expect(generateCodeReview).toHaveBeenCalledWith('const x = 1;');
  });

  it('returns 500 when the AI service throws', async () => {
    generateCodeReview.mockRejectedValueOnce(new Error('groq is down'));

    const res = await request(app)
      .post('/ai/get-response')
      .send({ prompt: 'const x = 1;' });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Internal Server Error');
    expect(res.body.message).toBe('groq is down');
  });
});

describe('CORS + JSON middleware', () => {
  it('parses JSON bodies', async () => {
    generateCodeReview.mockResolvedValueOnce('ok');
    const res = await request(app)
      .post('/ai/get-response')
      .set('Content-Type', 'application/json')
      .send({ prompt: 'let a = 1;' });
    expect(res.status).toBe(200);
    expect(generateCodeReview).toHaveBeenCalledWith('let a = 1;');
  });
});
