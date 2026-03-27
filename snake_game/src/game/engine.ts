export type Direction = 'up' | 'down' | 'left' | 'right';
export type GameStatus = 'idle' | 'running' | 'gameover';
export type SpeedMode = 'fixed' | 'dynamic';

export interface Point {
  x: number;
  y: number;
}

export interface GameState {
  gridSize: number;
  snake: Point[];
  food: Point;
  direction: Direction;
  nextDirection: Direction;
  status: GameStatus;
  score: number;
  bestScore: number;
  speedMode: SpeedMode;
}

interface CreateGameStateOptions {
  gridSize?: number;
  speedMode?: SpeedMode;
  bestScore?: number;
  random?: () => number;
}

const DIRECTION_VECTORS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITES: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left'
};

export const DEFAULT_GRID_SIZE = 20;
export const FIXED_TICK_MS = 140;
export const DYNAMIC_BASE_TICK_MS = 180;
export const DYNAMIC_STEP_TICK_MS = 4;
export const DYNAMIC_MIN_TICK_MS = 70;

export function createGameState(options: CreateGameStateOptions = {}): GameState {
  const gridSize = options.gridSize ?? DEFAULT_GRID_SIZE;
  const speedMode = options.speedMode ?? 'fixed';
  const bestScore = options.bestScore ?? 0;
  const random = options.random ?? Math.random;
  const snake = createStartingSnake(gridSize);

  return {
    gridSize,
    snake,
    food: spawnFood(gridSize, snake, random),
    direction: 'right',
    nextDirection: 'right',
    status: 'running',
    score: 0,
    bestScore,
    speedMode
  };
}

export function requestDirection(state: GameState, direction: Direction): GameState {
  if (state.status !== 'running') {
    return state;
  }

  if (isOppositeDirection(state.direction, direction)) {
    return state;
  }

  return {
    ...state,
    nextDirection: direction
  };
}

export function advanceGame(state: GameState, random: () => number = Math.random): GameState {
  if (state.status !== 'running') {
    return state;
  }

  const nextDirection = isOppositeDirection(state.direction, state.nextDirection)
    ? state.direction
    : state.nextDirection;
  const nextHead = getNextHead(state.snake[0], nextDirection);

  if (isOutOfBounds(nextHead, state.gridSize)) {
    return {
      ...state,
      direction: nextDirection,
      nextDirection,
      status: 'gameover'
    };
  }

  const eatsFood = pointsEqual(nextHead, state.food);
  const bodyToCheck = eatsFood ? state.snake : state.snake.slice(0, -1);

  if (bodyToCheck.some((segment) => pointsEqual(segment, nextHead))) {
    return {
      ...state,
      direction: nextDirection,
      nextDirection,
      status: 'gameover'
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!eatsFood) {
    nextSnake.pop();
  }

  const nextScore = state.score + (eatsFood ? 1 : 0);
  const nextBestScore = Math.max(state.bestScore, nextScore);

  return {
    ...state,
    snake: nextSnake,
    food: eatsFood ? spawnFood(state.gridSize, nextSnake, random) : state.food,
    direction: nextDirection,
    nextDirection,
    score: nextScore,
    bestScore: nextBestScore,
    status: 'running'
  };
}

export function getTickIntervalMs(speedMode: SpeedMode, score: number): number {
  if (speedMode === 'fixed') {
    return FIXED_TICK_MS;
  }

  return Math.max(DYNAMIC_MIN_TICK_MS, DYNAMIC_BASE_TICK_MS - score * DYNAMIC_STEP_TICK_MS);
}

export function spawnFood(gridSize: number, snake: Point[], random: () => number = Math.random): Point {
  const occupied = new Set(snake.map((segment) => `${segment.x}:${segment.y}`));
  const maxCells = gridSize * gridSize;

  if (occupied.size >= maxCells) {
    return snake[0] ?? { x: 0, y: 0 };
  }

  for (let attempts = 0; attempts < maxCells * 2; attempts += 1) {
    const point = {
      x: Math.floor(random() * gridSize),
      y: Math.floor(random() * gridSize)
    };

    if (!occupied.has(`${point.x}:${point.y}`)) {
      return point;
    }
  }

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x}:${y}`;

      if (!occupied.has(key)) {
        return { x, y };
      }
    }
  }

  return snake[0] ?? { x: 0, y: 0 };
}

function createStartingSnake(gridSize: number): Point[] {
  const length = Math.min(3, gridSize);
  const centerX = Math.floor(gridSize / 2);
  const centerY = Math.floor(gridSize / 2);
  const snake: Point[] = [];

  for (let index = 0; index < length; index += 1) {
    snake.push({ x: centerX - index, y: centerY });
  }

  return snake;
}

function getNextHead(head: Point, direction: Direction): Point {
  const delta = DIRECTION_VECTORS[direction];

  return {
    x: head.x + delta.x,
    y: head.y + delta.y
  };
}

function isOutOfBounds(point: Point, gridSize: number): boolean {
  return point.x < 0 || point.y < 0 || point.x >= gridSize || point.y >= gridSize;
}

function isOppositeDirection(current: Direction, next: Direction): boolean {
  return OPPOSITES[current] === next;
}

function pointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}
