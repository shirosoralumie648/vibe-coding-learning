import type { GameState, SpeedMode } from '../game/engine';

export const THEME_OPTIONS = [
  { label: 'Mixed Dreams', value: 'Mixed Dreams' },
  { label: '秋天的回忆', value: '秋天的回忆' },
  { label: '童话', value: '童话' },
  { label: 'Sci-Fi', value: 'Sci-Fi' },
] as const;

export const SPEED_MODE_OPTIONS: Array<{ label: string; value: SpeedMode }> = [
  { label: 'Fixed', value: 'fixed' },
  { label: 'Dynamic', value: 'dynamic' },
];

export function getStatusText(status: GameState['status']): string {
  if (status === 'idle') {
    return 'Idle';
  }

  if (status === 'running') {
    return 'Running';
  }

  return 'Game Over';
}
