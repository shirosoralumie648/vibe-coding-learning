import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const CELL_SIZE = 20;
const BOARD_SIZE = DEFAULT_GRID_SIZE * CELL_SIZE;

function createIdleState(bestScore: number, speedMode: SpeedMode): GameState {
  const seeded = createGameState({ bestScore, speedMode });
  return { ...seeded, status: 'idle' };
}

function drawGame(ctx: CanvasRenderingContext2D, state: GameState) {
  ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

  ctx.fillStyle = '#f8fbff';
  ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

  ctx.strokeStyle = '#d8e1ef';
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

  ctx.fillStyle = '#13b46f';
  for (const segment of state.snake) {
    const px = segment.x * CELL_SIZE + 1;
    const py = segment.y * CELL_SIZE + 1;
    ctx.fillRect(px, py, CELL_SIZE - 2, CELL_SIZE - 2);
  }

  ctx.fillStyle = '#ee5566';
  const fx = state.food.x * CELL_SIZE + CELL_SIZE / 2;
  const fy = state.food.y * CELL_SIZE + CELL_SIZE / 2;
  const radius = CELL_SIZE * 0.35;
  ctx.beginPath();
  ctx.arc(fx, fy, radius, 0, Math.PI * 2);
  ctx.fill();
}

export default function App() {
  const best = loadBestScore();
  const [speedMode, setSpeedMode] = useState<SpeedMode>('fixed');
  const [gameState, setGameState] = useState<GameState>(() =>
    createIdleState(best, 'fixed'),
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const intervalMs = useMemo(
    () => getTickIntervalMs(speedMode, gameState.score),
    [speedMode, gameState.score],
  );

  const applyDirection = useCallback((direction: Direction) => {
    setGameState((prev) => requestDirection(prev, direction));
  }, []);

  const startGame = useCallback(() => {
    setGameState((prev) =>
      createGameState({ bestScore: prev.bestScore, speedMode }),
    );
  }, [speedMode]);

  const restartGame = useCallback(() => {
    setGameState((prev) =>
      createGameState({ bestScore: prev.bestScore, speedMode }),
    );
  }, [speedMode]);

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

    drawGame(context, gameState);
  }, [gameState]);

  useEffect(() => {
    setGameState((prev) => ({ ...prev, speedMode }));
  }, [speedMode]);

  const statusText =
    gameState.status === 'idle'
      ? 'Idle'
      : gameState.status === 'running'
        ? 'Running'
        : 'Game Over';

  return (
    <main className="app-shell">
      <section className="game-card">
        <header className="header">
          <h1>Snake</h1>
          <p>Use arrow keys or touch buttons to guide the snake.</p>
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
            <p className="status">Status: {statusText}</p>
            <p className="score">Score: {gameState.score}</p>
            <p className="score">Best: {gameState.bestScore}</p>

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
        </div>
      </section>
    </main>
  );
}
