import {
  advanceGame,
  createGameState,
  getTickIntervalMs,
  requestDirection,
  spawnFood,
  type GameState
} from './engine';

function buildState(partial: Partial<GameState>): GameState {
  const base = createGameState({
    gridSize: 8,
    random: () => 0.75,
    speedMode: 'fixed',
    bestScore: 0
  });

  return { ...base, ...partial };
}

describe('requestDirection', () => {
  it('ignores opposite direction turns', () => {
    const state = buildState({ direction: 'right', nextDirection: 'right' });

    const next = requestDirection(state, 'left');

    expect(next.nextDirection).toBe('right');
  });

  it('accepts valid turns', () => {
    const state = buildState({ direction: 'right', nextDirection: 'right' });

    const next = requestDirection(state, 'up');

    expect(next.nextDirection).toBe('up');
  });
});

describe('advanceGame', () => {
  it('moves snake forward one cell', () => {
    const state = buildState({
      snake: [
        { x: 3, y: 3 },
        { x: 2, y: 3 },
        { x: 1, y: 3 }
      ],
      direction: 'right',
      nextDirection: 'right',
      food: { x: 0, y: 0 }
    });

    const next = advanceGame(state, () => 0.25);

    expect(next.snake).toEqual([
      { x: 4, y: 3 },
      { x: 3, y: 3 },
      { x: 2, y: 3 }
    ]);
  });

  it('grows snake and increases score when eating food', () => {
    const state = buildState({
      snake: [
        { x: 3, y: 3 },
        { x: 2, y: 3 },
        { x: 1, y: 3 }
      ],
      direction: 'right',
      nextDirection: 'right',
      food: { x: 4, y: 3 },
      score: 0,
      bestScore: 0
    });

    const next = advanceGame(state, () => 0.9);

    expect(next.score).toBe(1);
    expect(next.bestScore).toBe(1);
    expect(next.snake).toHaveLength(4);
    expect(next.status).toBe('running');
  });

  it('sets game over on wall collision', () => {
    const state = buildState({
      gridSize: 5,
      snake: [
        { x: 4, y: 2 },
        { x: 3, y: 2 },
        { x: 2, y: 2 }
      ],
      direction: 'right',
      nextDirection: 'right'
    });

    const next = advanceGame(state, () => 0.5);

    expect(next.status).toBe('gameover');
  });

  it('sets game over on self collision', () => {
    const state = buildState({
      snake: [
        { x: 3, y: 3 },
        { x: 3, y: 2 },
        { x: 2, y: 2 },
        { x: 2, y: 3 },
        { x: 2, y: 4 },
        { x: 3, y: 4 }
      ],
      direction: 'up',
      nextDirection: 'left',
      food: { x: 0, y: 0 }
    });

    const next = advanceGame(state, () => 0.5);

    expect(next.status).toBe('gameover');
  });

  it('allows moving into tail when not growing', () => {
    const state = buildState({
      snake: [
        { x: 2, y: 2 },
        { x: 2, y: 1 },
        { x: 3, y: 1 },
        { x: 3, y: 2 }
      ],
      direction: 'up',
      nextDirection: 'right',
      food: { x: 0, y: 0 }
    });

    const next = advanceGame(state, () => 0.5);

    expect(next.status).toBe('running');
    expect(next.snake[0]).toEqual({ x: 3, y: 2 });
  });
});

describe('spawnFood', () => {
  it('never spawns inside the snake', () => {
    const snake = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 }
    ];
    const randomValues = [0, 0, 0.1, 0, 0.6, 0.6];
    let index = 0;

    const food = spawnFood(5, snake, () => {
      const value = randomValues[index] ?? 0.9;
      index += 1;
      return value;
    });

    expect(food).toEqual({ x: 3, y: 3 });
  });
});

describe('getTickIntervalMs', () => {
  it('returns fixed interval in fixed mode', () => {
    expect(getTickIntervalMs('fixed', 8)).toBe(getTickIntervalMs('fixed', 0));
  });

  it('gets faster in dynamic mode and clamps minimum interval', () => {
    const initial = getTickIntervalMs('dynamic', 0);
    const faster = getTickIntervalMs('dynamic', 10);
    const clamped = getTickIntervalMs('dynamic', 999);

    expect(faster).toBeLessThan(initial);
    expect(clamped).toBeGreaterThan(0);
    expect(clamped).toBeLessThanOrEqual(faster);
  });
});
