import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { pickWord } from './data/wordPool';
import {
  advanceGame,
  createGameState,
  DEFAULT_GRID_SIZE,
  requestDirection,
  type Direction,
  type GameState,
  type SpeedMode,
  getTickIntervalMs,
} from './game/engine';
import { loadBestScore, saveBestScore } from './game/storage';
import { createRun, finishRun, sendWordEaten } from './services/api';
import {
  subscribeRunStream,
  type ImageGeneratedEvent,
  type LineGeneratedEvent,
} from './services/sse';
import { MoodVfxLayer } from './magic/MoodVfxLayer';
import {
  MOOD_DURATION_MS,
  MOOD_PRESETS,
  type MoodType,
} from './magic/magicWordsConfig';
import { useMoodEngine } from './magic/useMoodEngine';

const CELL_SIZE = 20;
const BOARD_SIZE = DEFAULT_GRID_SIZE * CELL_SIZE;
const THEMES = ['Mixed Dreams', '秋天的回忆', '童话', 'Sci-Fi'];
const BOARD_BACKGROUND_BY_MOOD: Record<MoodType, string> = {
  night: '#111b30',
  storm: '#122a2b',
  dream: '#2a1b3b',
};
const BOARD_GRID_BY_MOOD: Record<MoodType, string> = {
  night: 'rgba(182, 201, 244, 0.35)',
  storm: 'rgba(138, 220, 208, 0.28)',
  dream: 'rgba(220, 173, 243, 0.33)',
};
const BOARD_WORD_COLOR_BY_MOOD: Record<MoodType, string> = {
  night: '#d8e6ff',
  storm: '#d5fffb',
  dream: '#ffd7ef',
};

function createIdleState(bestScore: number, speedMode: SpeedMode): GameState {
  const seeded = createGameState({ bestScore, speedMode });
  return { ...seeded, status: 'idle' };
}

function drawGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  foodWord: string,
  mood: MoodType | null,
) {
  const preset = mood ? MOOD_PRESETS[mood] : null;
  ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

  ctx.fillStyle = mood ? BOARD_BACKGROUND_BY_MOOD[mood] : '#f8fbff';
  ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

  ctx.strokeStyle = mood ? BOARD_GRID_BY_MOOD[mood] : '#d8e1ef';
  ctx.lineWidth = 1;
  for (let x = 0; x <= BOARD_SIZE; x += CELL_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, BOARD_SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= BOARD_SIZE; y += CELL_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(BOARD_SIZE, y);
    ctx.stroke();
  }

  ctx.fillStyle = preset?.snakeColor ?? '#13b46f';
  for (const segment of state.snake) {
    const px = segment.x * CELL_SIZE + 1;
    const py = segment.y * CELL_SIZE + 1;
    ctx.fillRect(px, py, CELL_SIZE - 2, CELL_SIZE - 2);
  }

  ctx.fillStyle = preset?.foodColor ?? '#ee5566';
  const fx = state.food.x * CELL_SIZE + CELL_SIZE / 2;
  const fy = state.food.y * CELL_SIZE + CELL_SIZE / 2;
  const radius = CELL_SIZE * 0.35;
  ctx.beginPath();
  ctx.arc(fx, fy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = mood ? BOARD_WORD_COLOR_BY_MOOD[mood] : '#2f66f1';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(foodWord, fx, fy - radius - 2);
}

export default function App() {
  const [speedMode, setSpeedMode] = useState<SpeedMode>('fixed');
  const [theme, setTheme] = useState<string>(THEMES[0]);
  const [gameState, setGameState] = useState<GameState>(() =>
    createIdleState(loadBestScore(), 'fixed'),
  );
  const [currentWord, setCurrentWord] = useState<string>(() => pickWord());
  const [runId, setRunId] = useState<string | null>(null);
  const [poemLines, setPoemLines] = useState<LineGeneratedEvent[]>([]);
  const [imageCards, setImageCards] = useState<ImageGeneratedEvent[]>([]);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [aiMessages, setAiMessages] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastScoreRef = useRef(0);
  const currentWordRef = useRef(currentWord);
  const activeMoodRef = useRef<MoodType | null>(null);
  const moodExpiresAtRef = useRef<number | null>(null);
  const finalizedRuns = useRef(new Set<string>());
  const { activeMood, expiresAt, remainingMs, activateFromWord, clearMood } =
    useMoodEngine();
  const activeMoodPreset = activeMood ? MOOD_PRESETS[activeMood] : null;

  const intervalMs = useMemo(
    () => getTickIntervalMs(speedMode, gameState.score),
    [speedMode, gameState.score],
  );

  useEffect(() => {
    currentWordRef.current = currentWord;
  }, [currentWord]);

  useEffect(() => {
    activeMoodRef.current = activeMood;
    moodExpiresAtRef.current = expiresAt;
  }, [activeMood, expiresAt]);

  const clearMoodState = useCallback(() => {
    clearMood();
    activeMoodRef.current = null;
    moodExpiresAtRef.current = null;
  }, [clearMood]);

  const resetAiPanel = useCallback(() => {
    setPoemLines([]);
    setImageCards([]);
    setAiMessages([]);
    setShareUrl(null);
  }, []);

  const beginRun = useCallback(async () => {
    try {
      const result = await createRun(theme);
      setRunId(result.runId);
    } catch (error) {
      setAiMessages((prev) => [
        ...prev,
        `Run create failed: ${formatError(error)}`,
      ]);
      setRunId(null);
    }
  }, [theme]);

  const bootGame = useCallback(() => {
    setRunId(null);
    resetAiPanel();
    clearMoodState();
    lastScoreRef.current = 0;
    setCurrentWord(pickWord());
    setGameState((prev) =>
      createGameState({ bestScore: prev.bestScore, speedMode }),
    );
    void beginRun();
  }, [beginRun, clearMoodState, resetAiPanel, speedMode]);

  const applyDirection = useCallback((direction: Direction) => {
    setGameState((prev) => requestDirection(prev, direction));
  }, []);

  const startGame = useCallback(() => {
    if (gameState.status === 'running') {
      return;
    }
    bootGame();
  }, [bootGame, gameState.status]);

  const restartGame = useCallback(() => {
    bootGame();
  }, [bootGame]);

  useEffect(() => {
    if (gameState.status === 'gameover') {
      clearMoodState();
    }
  }, [clearMoodState, gameState.status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          applyDirection('up');
          break;
        case 'ArrowDown':
          event.preventDefault();
          applyDirection('down');
          break;
        case 'ArrowLeft':
          event.preventDefault();
          applyDirection('left');
          break;
        case 'ArrowRight':
          event.preventDefault();
          applyDirection('right');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyDirection]);

  useEffect(() => {
    if (gameState.status !== 'running') {
      return;
    }

    const timer = window.setInterval(() => {
      setGameState((prev) => {
        const next = advanceGame(prev);
        if (next.bestScore > prev.bestScore) {
          saveBestScore(next.bestScore);
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [gameState.status, intervalMs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    drawGame(context, gameState, currentWord, activeMood);
  }, [activeMood, gameState, currentWord]);

  useEffect(() => {
    setGameState((prev) => ({ ...prev, speedMode }));
  }, [speedMode]);

  useEffect(() => {
    const prevScore = lastScoreRef.current;
    if (gameState.score <= prevScore) {
      lastScoreRef.current = gameState.score;
      return;
    }

    const eatenWord = currentWordRef.current;
    const now = Date.now();
    const triggeredMood = activateFromWord(eatenWord);
    let mood: MoodType | null = null;
    let moodExpiresAt: number | null = null;

    if (triggeredMood) {
      mood = triggeredMood;
      moodExpiresAt = now + MOOD_DURATION_MS;
      activeMoodRef.current = triggeredMood;
      moodExpiresAtRef.current = moodExpiresAt;
    } else {
      const existingMood = activeMoodRef.current;
      const existingExpiresAt = moodExpiresAtRef.current;
      if (
        existingMood &&
        existingExpiresAt !== null &&
        existingExpiresAt > now
      ) {
        mood = existingMood;
        moodExpiresAt = existingExpiresAt;
      }
    }

    const nextWord = pickWord();
    setCurrentWord(nextWord);

    if (runId) {
      void sendWordEaten({
        runId,
        word: eatenWord,
        index: gameState.score,
        score: gameState.score,
        mood: mood ?? undefined,
        moodExpiresAt: moodExpiresAt ?? undefined,
      }).catch((error) => {
        setAiMessages((prev) => [
          ...prev,
          `Send event failed: ${formatError(error)}`,
        ]);
      });
    }

    lastScoreRef.current = gameState.score;
  }, [activateFromWord, gameState.score, runId]);

  useEffect(() => {
    if (!runId) {
      return;
    }

    return subscribeRunStream(runId, {
      onLine: (line) => {
        setPoemLines((prev) => {
          if (prev.some((item) => item.id === line.id)) {
            return prev;
          }
          return [...prev, line];
        });
      },
      onImage: (image) => {
        setImageCards((prev) => {
          if (prev.some((item) => item.id === image.id)) {
            return prev;
          }
          return [...prev, image];
        });
      },
      onError: (event) => {
        setAiMessages((prev) => [...prev, event.message]);
      },
    });
  }, [runId]);

  useEffect(() => {
    if (gameState.status !== 'gameover' || !runId) {
      return;
    }

    if (finalizedRuns.current.has(runId)) {
      return;
    }
    finalizedRuns.current.add(runId);

    void finishRun(runId, gameState.score)
      .then((result) => {
        setShareUrl(result.shareUrl);
      })
      .catch((error) => {
        setAiMessages((prev) => [
          ...prev,
          `Finish run failed: ${formatError(error)}`,
        ]);
      });
  }, [gameState.score, gameState.status, runId]);

  const statusText =
    gameState.status === 'idle'
      ? 'Idle'
      : gameState.status === 'running'
        ? 'Running'
        : 'Game Over';

  return (
    <main
      className={`app-shell ${activeMoodPreset?.backgroundClass ?? ''}`.trim()}
    >
      <section className="game-card">
        <MoodVfxLayer mood={activeMood} remainingMs={remainingMs} />

        <header className="header">
          <h1>Snake</h1>
          <p>Eat mixed-language words, paint images, and co-write a poem.</p>
        </header>

        <div className="game-layout">
          <div className="board-wrap">
            <canvas
              ref={canvasRef}
              width={BOARD_SIZE}
              height={BOARD_SIZE}
              className="game-board"
              aria-label="Snake game board"
            />
          </div>

          <aside className="panel">
            <label className="field-label" htmlFor="theme">
              Theme
            </label>
            <select
              id="theme"
              className="theme-select"
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
              disabled={gameState.status === 'running'}
            >
              {THEMES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <p className="status">Status: {statusText}</p>
            <p className="score">Score: {gameState.score}</p>
            <p className="score">Best: {gameState.bestScore}</p>
            <p className="target-word">Target Word: {currentWord}</p>
            {activeMoodPreset ? (
              <p className="mood-badge">
                Mood: {activeMoodPreset.label} ({Math.ceil(remainingMs / 1000)}
                s)
              </p>
            ) : null}

            <div className="controls">
              <button
                type="button"
                onClick={startGame}
                disabled={gameState.status === 'running'}
              >
                Start
              </button>
              <button type="button" onClick={restartGame}>
                Restart
              </button>
            </div>

            <div className="mode-switch" role="group" aria-label="Speed mode">
              <button
                type="button"
                className={speedMode === 'fixed' ? 'active' : ''}
                onClick={() => setSpeedMode('fixed')}
              >
                Fixed
              </button>
              <button
                type="button"
                className={speedMode === 'dynamic' ? 'active' : ''}
                onClick={() => setSpeedMode('dynamic')}
              >
                Dynamic
              </button>
            </div>

            <div className="touch-pad" aria-label="Touch controls">
              <button type="button" onClick={() => applyDirection('up')}>
                ↑
              </button>
              <div className="touch-row">
                <button type="button" onClick={() => applyDirection('left')}>
                  ←
                </button>
                <button type="button" onClick={() => applyDirection('down')}>
                  ↓
                </button>
                <button type="button" onClick={() => applyDirection('right')}>
                  →
                </button>
              </div>
            </div>
          </aside>

          <aside className="ai-panel">
            <h2>Poem Puzzle</h2>
            <ul className="poem-list">
              {poemLines.length === 0 ? (
                <li className="placeholder">Waiting for first line...</li>
              ) : (
                poemLines.map((line) => (
                  <li key={line.id}>
                    <span className="idx">#{line.eventIndex}</span> {line.lineText}
                    {line.mood ? (
                      <span className="mood-chip">{MOOD_PRESETS[line.mood].label}</span>
                    ) : null}
                  </li>
                ))
              )}
            </ul>

            <h3>Mini Artworks</h3>
            <div className="art-grid">
              {imageCards.length === 0 ? (
                <p className="placeholder">Every 3 words unlocks one image.</p>
              ) : (
                imageCards.map((card) => (
                  <figure key={card.id} className="art-card">
                    <img src={card.imageUrl} alt={`AI art ${card.toEventIndex}`} />
                    <figcaption>
                      Words {card.fromEventIndex}-{card.toEventIndex}
                      {card.mood ? (
                        <span className="mood-chip">{MOOD_PRESETS[card.mood].label}</span>
                      ) : null}
                    </figcaption>
                  </figure>
                ))
              )}
            </div>

            {shareUrl ? (
              <p className="share-link">
                Share: <a href={shareUrl}>{shareUrl}</a>
              </p>
            ) : null}

            {aiMessages.length > 0 ? (
              <ul className="error-list">
                {aiMessages.map((msg, idx) => (
                  <li key={`${msg}-${idx}`}>{msg}</li>
                ))}
              </ul>
            ) : null}
          </aside>
        </div>
      </section>
    </main>
  );
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unknown error';
}
