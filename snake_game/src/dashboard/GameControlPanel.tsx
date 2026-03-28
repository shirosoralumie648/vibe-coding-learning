import {
  Button,
  ButtonGroup,
  Card,
  RadioGroup,
  Select,
} from '@douyinfe/semi-ui';
import type { Direction, GameState, SpeedMode } from '../game/engine';
import { SPEED_MODE_OPTIONS, THEME_OPTIONS } from './dashboardConfig';

type GameControlPanelProps = {
  theme: string;
  speedMode: SpeedMode;
  gameStatus: GameState['status'];
  onThemeChange: (theme: string) => void;
  onSpeedModeChange: (mode: SpeedMode) => void;
  onStart: () => void;
  onRestart: () => void;
  onDirection: (direction: Direction) => void;
};

export function GameControlPanel({
  theme,
  speedMode,
  gameStatus,
  onThemeChange,
  onSpeedModeChange,
  onStart,
  onRestart,
  onDirection,
}: GameControlPanelProps) {
  return (
    <Card className="control-card" title="Control deck">
      <div className="control-section">
        <p className="field-label">Theme</p>
        <Select
          aria-label="Theme"
          optionList={[...THEME_OPTIONS]}
          value={theme}
          inputProps={{ 'aria-label': 'Theme' }}
          onChange={(value) => onThemeChange(String(value))}
          disabled={gameStatus === 'running'}
        />
      </div>

      <div className="control-section">
        <p className="field-label">Speed mode</p>
        <RadioGroup
          aria-label="Speed mode"
          options={SPEED_MODE_OPTIONS}
          type="button"
          value={speedMode}
          onChange={(event) =>
            onSpeedModeChange(event.target.value as SpeedMode)
          }
        />
      </div>

      <div className="control-actions">
        <Button
          type="primary"
          theme="solid"
          onClick={onStart}
          disabled={gameStatus === 'running'}
        >
          Start run
        </Button>
        <Button theme="outline" onClick={onRestart}>
          Restart run
        </Button>
      </div>

      <div className="control-section">
        <p className="field-label">Touch controls</p>
        <div className="control-pad" aria-label="Touch controls">
          <Button theme="outline" onClick={() => onDirection('up')}>
            ↑
          </Button>
          <div className="control-pad-row">
            <ButtonGroup theme="outline" aria-label="Horizontal controls">
              <Button onClick={() => onDirection('left')}>←</Button>
              <Button onClick={() => onDirection('down')}>↓</Button>
              <Button onClick={() => onDirection('right')}>→</Button>
            </ButtonGroup>
          </div>
        </div>
      </div>
    </Card>
  );
}
