import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CodeReview from '../src/components/CodeReview';

// react-simple-code-editor renders a real <textarea> under a CSS class
// (npm__react-simple-code-editor__textarea). The component reads it via
// document.querySelector to position the caret. We need a JSDOM DOM.
describe('<CodeReview />', () => {
  const setup = (overrides = {}) => {
    const setReviewResponse = vi.fn();
    const setIsLoading = vi.fn();
    const utils = render(
      <CodeReview
        setReviewResponse={setReviewResponse}
        setIsLoading={setIsLoading}
        {...overrides}
      />,
    );
    return { ...utils, setReviewResponse, setIsLoading };
  };

  beforeEach(() => {
    // @ts-expect-error - injected in setup.ts
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('renders the editor label and Review button', () => {
    setup();
    expect(screen.getByText(/Enter your code below:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Review/i })).toBeInTheDocument();
  });

  it('calls the API with the code in dev mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ success: true, data: 'review-ok' }),
    });
    // @ts-expect-error - replace global fetch
    globalThis.fetch = fetchMock;

    // Pretend we're in dev so the component targets localhost.
    // @ts-expect-error - import.meta.env is readonly in types but writable at runtime
    import.meta.env.DEV = true;

    const { setReviewResponse, setIsLoading } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Review/i }));

    await waitFor(() => {
      expect(setIsLoading).toHaveBeenCalledWith(true);
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/ai/get-response',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.prompt).toContain('function greet');

    await waitFor(() => {
      expect(setReviewResponse).toHaveBeenCalledWith('review-ok');
      expect(setIsLoading).toHaveBeenCalledWith(false);
    });
  });

  it('reports an error when the response has success=false', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ success: false }),
    });
    // @ts-expect-error
    globalThis.fetch = fetchMock;
    // @ts-expect-error
    import.meta.env.DEV = true;

    const { setReviewResponse } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Review/i }));

    await waitFor(() => {
      expect(setReviewResponse).toHaveBeenCalledWith('Error: Failed to get review');
    });
  });

  it('reports a network error when fetch throws', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('boom'));
    // @ts-expect-error
    globalThis.fetch = fetchMock;
    // @ts-expect-error
    import.meta.env.DEV = true;

    const { setReviewResponse } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Review/i }));

    await waitFor(() => {
      expect(setReviewResponse).toHaveBeenCalledWith(
        'Error: Network error - please try again',
      );
    });
  });
});
