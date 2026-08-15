import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('<App />', () => {
  it('mounts both panels — the editor label and the empty review state', () => {
    render(<App />);
    expect(screen.getByText(/Enter your code below:/i)).toBeInTheDocument();
    expect(screen.getByText(/Ready for Code Review/i)).toBeInTheDocument();
  });
});
