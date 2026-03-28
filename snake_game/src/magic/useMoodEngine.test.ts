import { act, renderHook } from '@testing-library/react';
import { useMoodEngine } from './useMoodEngine';

describe('useMoodEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('activates mood with 10s ttl', () => {
    const { result } = renderHook(() => useMoodEngine());

    act(() => {
      result.current.activateFromWord('夜');
    });

    expect(result.current.activeMood).toBe('night');
    expect(result.current.expiresAt).toBe(10000);
    expect(result.current.remainingMs).toBe(10000);
  });

  it('overrides active mood and resets timer', () => {
    const { result } = renderHook(() => useMoodEngine());

    act(() => {
      result.current.activateFromWord('夜');
    });

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    act(() => {
      result.current.activateFromWord('风');
    });

    expect(result.current.activeMood).toBe('storm');
    expect(result.current.expiresAt).toBe(14000);
    expect(result.current.remainingMs).toBe(10000);
  });

  it('auto clears mood after expiry', async () => {
    const { result } = renderHook(() => useMoodEngine());

    await act(async () => {
      result.current.activateFromWord('梦');
    });

    await act(async () => {
      vi.advanceTimersByTime(10100);
    });

    expect(result.current.activeMood).toBeNull();
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expiresAt).toBeNull();
  });
});
