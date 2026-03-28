import type { Response } from 'express';

export class SseHub {
  private readonly clients = new Map<string, Set<Response>>();

  addClient(runId: string, response: Response): void {
    const set = this.clients.get(runId) ?? new Set<Response>();
    set.add(response);
    this.clients.set(runId, set);
  }

  removeClient(runId: string, response: Response): void {
    const set = this.clients.get(runId);
    if (!set) {
      return;
    }
    set.delete(response);
    if (set.size === 0) {
      this.clients.delete(runId);
    }
  }

  publish(runId: string, event: string, data: unknown): void {
    const set = this.clients.get(runId);
    if (!set || set.size === 0) {
      return;
    }

    const payload = JSON.stringify(data);
    for (const response of set) {
      response.write(`event: ${event}\n`);
      response.write(`data: ${payload}\n\n`);
    }
  }
}
