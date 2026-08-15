// Pure-logic tests for the service. We don't hit the network — instead we
// stub the Groq SDK and assert the request payload that would be sent.
// This catches regressions in the prompt/system message and model choice.

import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted runs BEFORE vi.mock's factory, so the spy is safely initialized
// in time for the FakeGroq class field initializer to capture it.
const { completionsCreate } = vi.hoisted(() => ({ completionsCreate: vi.fn() }));

vi.mock('groq-sdk', () => ({
  default: class FakeGroq {
    chat = { completions: { create: completionsCreate } };
  },
}));

import { generateCodeReview } from '../src/services/ai.service.js';

beforeEach(() => {
  completionsCreate.mockReset();
  completionsCreate.mockResolvedValue({
    choices: [{ message: { content: 'mocked review' } }],
  });
});

describe('generateCodeReview', () => {
  it('sends user code inside a user message', async () => {
    await generateCodeReview('const x = 1;');

    expect(completionsCreate).toHaveBeenCalledTimes(1);
    const call = completionsCreate.mock.calls[0][0];
    const userMsg = call.messages.find((m) => m.role === 'user');
    expect(userMsg.content).toContain('const x = 1;');
  });

  it('uses llama-3.1-8b-instant model with low temperature', async () => {
    await generateCodeReview('x');
    const call = completionsCreate.mock.calls[0][0];
    expect(call.model).toBe('llama-3.1-8b-instant');
    expect(call.temperature).toBe(0.1);
  });

  it('includes system prompt that references both layouts', async () => {
    await generateCodeReview('x');
    const call = completionsCreate.mock.calls[0][0];
    const systemMsg = call.messages.find((m) => m.role === 'system');
    expect(systemMsg.content).toContain('LAYOUT A');
    expect(systemMsg.content).toContain('LAYOUT B');
  });

  it('returns the content from the first choice', async () => {
    completionsCreate.mockResolvedValueOnce({
      choices: [{ message: { content: '### Review result' } }],
    });
    const out = await generateCodeReview('x');
    expect(out).toBe('### Review result');
  });

  it('returns a fallback when Groq yields no content', async () => {
    completionsCreate.mockResolvedValueOnce({ choices: [] });
    const out = await generateCodeReview('x');
    expect(out).toBe('No review generated.');
  });

  it('returns a fallback when the message content is empty', async () => {
    completionsCreate.mockResolvedValueOnce({
      choices: [{ message: { content: '' } }],
    });
    const out = await generateCodeReview('x');
    expect(out).toBe('No review generated.');
  });
});
