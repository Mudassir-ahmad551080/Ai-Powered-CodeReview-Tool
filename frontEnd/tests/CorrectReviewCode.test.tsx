import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CorrectReviewCode from '../src/components/CorrectReviewCode';

describe('<CorrectReviewCode />', () => {
  it('shows a loading state when isLoading is true', () => {
    render(<CorrectReviewCode reviewResponse={null} isLoading={true} />);
    expect(screen.getByText(/Analyzing your code/i)).toBeInTheDocument();
    expect(screen.getByText(/AI is reviewing your code/i)).toBeInTheDocument();
  });

  it('shows the empty state when not loading and no response yet', () => {
    render(<CorrectReviewCode reviewResponse={null} isLoading={false} />);
    expect(screen.getByText(/Ready for Code Review/i)).toBeInTheDocument();
    expect(screen.getByText(/Enter your code and click Review/i)).toBeInTheDocument();
  });

  it('renders the header and "Powered by Groq AI" footer when a review is present', () => {
    render(<CorrectReviewCode reviewResponse={'hello'} isLoading={false} />);
    expect(screen.getByText(/Code Review Results/i)).toBeInTheDocument();
    expect(screen.getByText(/Powered by Groq AI/i)).toBeInTheDocument();
  });

  it('renders fenced code blocks with monospace styling', () => {
    const md = 'Here is code:\n\n```javascript\nconst a = 1;\n```\n';
    render(<CorrectReviewCode reviewResponse={md} isLoading={false} />);
    const codeEl = screen.getByText('const a = 1;');
    expect(codeEl.tagName).toBe('CODE');
    expect(codeEl.className).toMatch(/font-mono/);
  });

  it('renders h3 (###) and h2 (##) headers with distinct styling', () => {
    const md = '## Section\n\n### Subsection\n';
    render(<CorrectReviewCode reviewResponse={md} isLoading={false} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Section' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Subsection' })).toBeInTheDocument();
  });

  it('renders **bold** segments as <strong> elements', () => {
    const md = 'A line with **important** text';
    render(<CorrectReviewCode reviewResponse={md} isLoading={false} />);
    expect(screen.getByText('important').tagName).toBe('STRONG');
  });

  it('renders list items for "- " and "* " prefixed lines', () => {
    const md = '- item one\n* item two\n';
    render(<CorrectReviewCode reviewResponse={md} isLoading={false} />);
    expect(screen.getByText('item one')).toBeInTheDocument();
    expect(screen.getByText('item two')).toBeInTheDocument();
  });
});
