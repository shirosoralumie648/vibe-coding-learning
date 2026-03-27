type Job = () => Promise<void>;

export class RunJobQueue {
  private readonly chains = new Map<string, Promise<void>>();

  enqueue(runId: string, job: Job): void {
    const previous = this.chains.get(runId) ?? Promise.resolve();

    const next = previous
      .then(job)
      .catch((error: unknown) => {
        console.error('[job-queue] job failed', { runId, error });
      });

    this.chains.set(runId, next);

    next.finally(() => {
      if (this.chains.get(runId) === next) {
        this.chains.delete(runId);
      }
    });
  }
}
