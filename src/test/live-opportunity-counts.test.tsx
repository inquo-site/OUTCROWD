import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, cleanup } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({
  rpc: vi.fn(), remove: vi.fn(), event: undefined as undefined | (() => void),
  status: undefined as undefined | ((status: string) => void),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: mock.rpc,
  channel: () => {
    const channel = {
      on: (_type: string, _filter: unknown, callback: () => void) => { mock.event = callback; return channel; },
      subscribe: (callback: (status: string) => void) => { mock.status = callback; return channel; },
    };
    return channel;
  },
  removeChannel: mock.remove,
} }));
import { useLiveOpportunityCounts } from "@/hooks/use-live-opportunity-counts";

describe("live opportunity counts", () => {
  let total: number;
  let students: number;
  beforeEach(() => {
    vi.useFakeTimers(); vi.clearAllMocks(); total = 10; students = 3;
    mock.rpc.mockImplementation(() => ({ single: async () => ({ data: { total_open: total, student_open: students }, error: null }) }));
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); });
  const setup = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return renderHook(() => useLiveOpportunityCounts({ totalOpen: 10, students: 3 }), {
      wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
  };
  it("updates both counts upward and downward after signals, coalescing bursts", async () => {
    const { result, unmount } = setup();
    await act(async () => {});
    act(() => mock.status?.("SUBSCRIBED"));
    total = 12; students = 4;
    act(() => { mock.event?.(); mock.event?.(); mock.event?.(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.totalOpen).toBe(12);
    expect(result.current.students).toBe(4);
    expect(mock.rpc).toHaveBeenCalledTimes(2);
    total = 9; students = 2;
    act(() => mock.event?.());
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.totalOpen).toBe(9);
    expect(result.current.students).toBe(2);
    unmount();
    expect(mock.remove).toHaveBeenCalledTimes(1);
  });
  it("refreshes on reconnect and every minute when signals are unavailable", async () => {
    const { result } = setup();
    await act(async () => {});
    act(() => mock.status?.("SUBSCRIBED"));
    act(() => mock.status?.("CHANNEL_ERROR"));
    total = 8;
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(result.current.totalOpen).toBe(8);
    expect(result.current.status).toBe("fallback");
    total = 11;
    act(() => mock.status?.("SUBSCRIBED"));
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.totalOpen).toBe(11);
    expect(result.current.status).toBe("live");
  });
  it("retains confirmed counts instead of displaying a false zero on failure", async () => {
    const { result } = setup();
    await act(async () => {});
    mock.rpc.mockImplementation(() => ({ single: async () => ({ data: null, error: { message: "offline" } }) }));
    act(() => mock.event?.());
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.totalOpen).toBe(10);
    expect(result.current.students).toBe(3);
    expect(result.current.status).toBe("error");
  });
});