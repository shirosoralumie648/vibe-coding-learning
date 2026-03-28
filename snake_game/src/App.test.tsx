import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';

const wordPoolState = vi.hoisted(() => ({ index: 0 }));
const engineState = vi.hoisted(() => ({
  advanceImpl: (state: any) => ({
    ...state,
    score: state.score + 1,
    bestScore: Math.max(state.bestScore, state.score + 1),
  }),
}));
const sseState = vi.hoisted(() => ({
  emit: (
    _runId: string,
    _handlers: {
      onLine: (line: any) => void;
      onImage: (image: any) => void;
      onError: (event: any) => void;
    },
  ) => () => undefined,
}));
const subscribeRunStreamMock = vi.hoisted(() =>
  vi.fn((runId: string, handlers: any) => sseState.emit(runId, handlers)),
);

vi.mock('./services/api', () => ({
  createRun: vi.fn(async () => ({ runId: 'run-test' })),
  sendWordEaten: vi.fn(async () => undefined),
  finishRun: vi.fn(async () => ({ shareId: 'share-1', shareUrl: '/share/share-1' })),
}));

vi.mock('./services/sse', () => ({
  subscribeRunStream: subscribeRunStreamMock,
}));

vi.mock('./data/wordPool', () => {
  const words = ['seed', '夜', 'moon', 'river', 'stone'];
  return {
    pickWord: vi.fn(() => {
      const next = words[wordPoolState.index] ?? words[words.length - 1];
      wordPoolState.index += 1;
      return next;
    }),
  };
});

vi.mock('./game/engine', () => ({
  DEFAULT_GRID_SIZE: 20,
  createGameState: vi.fn(({ bestScore = 0, speedMode = 'fixed' }) => ({
    gridSize: 20,
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 6, y: 6 },
    direction: 'right',
    nextDirection: 'right',
    status: 'running',
    score: 0,
    bestScore,
    speedMode,
  })),
  requestDirection: vi.fn((state) => state),
  getTickIntervalMs: vi.fn(() => 20),
  advanceGame: vi.fn((state) => engineState.advanceImpl(state)),
}));

describe('Snake App', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    wordPoolState.index = 0;
    engineState.advanceImpl = (state: any) => ({
      ...state,
      score: state.score + 1,
      bestScore: Math.max(state.bestScore, state.score + 1),
    });
    sseState.emit = (
      _runId: string,
      _handlers: {
        onLine: (line: any) => void;
        onImage: (image: any) => void;
        onError: (event: any) => void;
      },
    ) => () => undefined;
    subscribeRunStreamMock.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the Semi dashboard shell', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /snake operations/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/run telemetry/i)).toBeInTheDocument();
    expect(screen.getByText(/current mood/i)).toBeInTheDocument();
    expect(screen.getByText(/^theme$/i)).toBeInTheDocument();
  });

  it('renders top metrics and board telemetry', () => {
    render(<App />);

    expect(screen.getByText(/^score$/i)).toBeInTheDocument();
    expect(screen.getByText(/^best score$/i)).toBeInTheDocument();
    expect(screen.getByText(/^run status$/i)).toBeInTheDocument();
    expect(screen.getByText(/^current mood$/i)).toBeInTheDocument();
    expect(screen.getByText(/target word/i)).toBeInTheDocument();
    expect(
      screen.getByText(/use arrow keys or the control deck to steer/i),
    ).toBeInTheDocument();
  });

  it('renders the control deck and keeps run actions interactive', async () => {
    render(<App />);

    expect(
      screen.getByRole('button', { name: /^start run$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^restart run$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: /^fixed$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: /^dynamic$/i }),
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));
      vi.advanceTimersByTime(25);
      await Promise.resolve();
    });

    expect(screen.getAllByText(/^running$/i).length).toBeGreaterThan(0);
  });

  it('starts game and updates status', async () => {
    render(<App />);
    expect(screen.getAllByText(/^idle$/i).length).toBeGreaterThan(0);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));
      vi.advanceTimersByTime(25);
      await Promise.resolve();
    });

    expect(screen.getAllByText(/^running$/i).length).toBeGreaterThan(0);
  });

  it('renders score and best score panels', () => {
    render(<App />);
    expect(screen.getByText(/^score$/i)).toBeInTheDocument();
    expect(screen.getByText(/^best score$/i)).toBeInTheDocument();
  });

  it('renders touch direction controls', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: '↑' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '↓' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '←' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '→' })).toBeInTheDocument();
  });

  it('renders telemetry empty states before content arrives', () => {
    render(<App />);

    expect(screen.getByText(/no poem lines yet/i)).toBeInTheDocument();
    expect(
      screen.getByText(/generated artwork appears every 3 words/i),
    ).toBeInTheDocument();
  });

  it('renders streamed telemetry poem lines, artwork, and error banners', async () => {
    sseState.emit = (_runId, handlers) => {
      handlers.onLine({
        id: 'line-1',
        eventIndex: 1,
        lineText: 'Moon above the dashboard',
        mood: 'night',
      });
      handlers.onImage({
        id: 'image-1',
        fromEventIndex: 1,
        toEventIndex: 3,
        imageUrl: '/art.png',
        mood: 'night',
      });
      handlers.onError({ message: 'stream disconnected' });
      return () => undefined;
    };

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));
      await Promise.resolve();
    });

    expect(screen.getByText(/moon above the dashboard/i)).toBeInTheDocument();
    expect(screen.getByAltText(/ai art 3/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/stream disconnected/i);
  });

  it('renders a share run card after the run finishes', async () => {
    engineState.advanceImpl = (state: any) => ({
      ...state,
      status: 'gameover',
      score: 4,
      bestScore: 4,
    });

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));
      await Promise.resolve();
    });

    await act(async () => {
      vi.advanceTimersByTime(25);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText(/share run/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /\/share\/share-1/i })).toHaveAttribute(
      'href',
      '/share/share-1',
    );
  });

  it('shows mood badge when a magic word is eaten', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));

    await act(async () => {
      vi.advanceTimersByTime(40);
      await Promise.resolve();
    });

    expect(screen.getAllByText(/moonlit night/i).length).toBeGreaterThan(0);
  });

  it('auto clears mood after 10 seconds', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^start run$/i }));

    await act(async () => {
      vi.advanceTimersByTime(40);
      await Promise.resolve();
    });

    expect(screen.getAllByText(/moonlit night/i).length).toBeGreaterThan(0);

    await act(async () => {
      vi.advanceTimersByTime(10100);
      await Promise.resolve();
    });

    expect(screen.queryAllByText(/moonlit night/i)).toHaveLength(0);
  });
});
