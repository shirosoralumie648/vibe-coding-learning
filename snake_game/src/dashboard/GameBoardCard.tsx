import { Card, Tag } from '@douyinfe/semi-ui';
import type { ReactNode, RefObject } from 'react';

type GameBoardCardProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  boardSize: number;
  theme: string;
  statusText: string;
  currentWord: string;
  activeMoodLabel: string | null;
  remainingSeconds: number;
  overlay?: ReactNode;
};

export function GameBoardCard({
  canvasRef,
  boardSize,
  theme,
  statusText,
  currentWord,
  activeMoodLabel,
  remainingSeconds,
  overlay,
}: GameBoardCardProps) {
  return (
    <Card
      className="board-card"
      title={
        <div className="card-title-row">
          <div>
            <h2 className="card-title">Snake Operations</h2>
            <p className="card-subtitle">
              Live board state with the current target and active run status.
            </p>
          </div>
          <div className="card-tags">
            <Tag>{theme}</Tag>
            <Tag>{statusText}</Tag>
            {activeMoodLabel ? (
              <Tag>{`${activeMoodLabel} · ${remainingSeconds}s`}</Tag>
            ) : null}
          </div>
        </div>
      }
    >
      <div className="board-stage">
        {overlay}
        <canvas
          ref={canvasRef}
          width={boardSize}
          height={boardSize}
          className="game-board"
          aria-label="Snake game board"
        />
      </div>
      <div className="board-footnote">
        <span>Use arrow keys or the control deck to steer.</span>
        <span>Target word: {currentWord}</span>
      </div>
    </Card>
  );
}
