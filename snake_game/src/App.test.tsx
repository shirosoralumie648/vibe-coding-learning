import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';

vi.mock('./services/api', () => ({
  createRun: vi.fn(async () => ({ runId: 'run-test' })),
  sendWordEaten: vi.fn(async () => undefined),
  finishRun: vi.fn(async () => ({ shareId: 'share-1', shareUrl: '/share/share-1' })),
}));

vi.mock('./services/sse', () => ({
  subscribeRunStream: vi.fn(() => () => undefined),
}));

describe('Snake App', () => {
  it('renders title and key controls', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /snake/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^start$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^restart$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^fixed$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^dynamic$/i })).toBeInTheDocument();
  });

  it('starts game and updates status', async () => {
    render(<App />);
    expect(screen.getByText(/status:\s*idle/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^start$/i }));
    await waitFor(() => {
      expect(screen.getByText(/status:\s*running/i)).toBeInTheDocument();
    });
  });

  it('renders score and best score panels', () => {
    render(<App />);
    expect(screen.getByText(/score:/i)).toBeInTheDocument();
    expect(screen.getByText(/best:/i)).toBeInTheDocument();
  });

  it('renders touch direction controls', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: '↑' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '↓' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '←' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '→' })).toBeInTheDocument();
  });
});
