import { Card } from '@douyinfe/semi-ui';

type DashboardMetricsProps = {
  score: number;
  bestScore: number;
  statusText: string;
  activeMoodLabel: string | null;
  remainingSeconds: number;
  runId: string | null;
};

export function DashboardMetrics({
  score,
  bestScore,
  statusText,
  activeMoodLabel,
  remainingSeconds,
  runId,
}: DashboardMetricsProps) {
  const metrics = [
    {
      label: 'Score',
      value: String(score),
      meta: 'Current run',
    },
    {
      label: 'Best score',
      value: String(bestScore),
      meta: 'Saved locally',
    },
    {
      label: 'Run status',
      value: statusText,
      meta: runId ? `Run ${runId.slice(0, 8)}` : 'Awaiting run id',
    },
    {
      label: 'Current mood',
      value: activeMoodLabel ?? 'Standby',
      meta: activeMoodLabel
        ? `${remainingSeconds}s remaining`
        : 'No effect active',
    },
  ];

  return (
    <section className="dashboard-metrics" aria-label="Game metrics">
      {metrics.map((metric) => (
        <Card key={metric.label} className="metric-card">
          <p className="metric-label">{metric.label}</p>
          <strong className="metric-value">{metric.value}</strong>
          <p className="metric-meta">{metric.meta}</p>
        </Card>
      ))}
    </section>
  );
}
