import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useChat } from "./useChat";

async function* tokens(...parts: string[]) {
  yield* parts;
}

it("collects the tokens of an answer", async () => {
  const { result } = renderHook(() => useChat({ onRequest: async () => tokens("He", "llo") }));
  await act(() => result.current.send("Hi"));
  expect(result.current.messages.map(({ content }) => content)).toEqual(["Hi", "Hello"]);
  expect(result.current.messages[1].isStreaming).toBe(false);
});

it("stops an answer that hangs, keeps what arrived and tells the request", async () => {
  let signal: AbortSignal | undefined;
  async function* endless() {
    yield "Half";
    await new Promise(() => {});
  }
  const { result } = renderHook(() =>
    useChat({
      onRequest: async (_, options) => {
        signal = options.signal;
        return endless();
      },
    })
  );
  act(() => void result.current.send("Hi"));
  await waitFor(() => expect(result.current.messages[1]?.content).toBe("Half"));
  act(() => result.current.stop());
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(signal?.aborted).toBe(true);
  expect(result.current.error).toBeNull();
  expect(result.current.messages[1]).toMatchObject({ content: "Half", isStreaming: false });
});

it("can ask again after an error", async () => {
  const onRequest = vi.fn().mockRejectedValueOnce(new Error("Down")).mockResolvedValueOnce("Up");
  const { result } = renderHook(() => useChat({ onRequest }));
  await act(() => result.current.send("Hi"));
  expect(result.current.error?.message).toBe("Down");
  expect(result.current.messages).toHaveLength(1);
  await act(() => result.current.retry());
  expect(result.current.error).toBeNull();
  expect(result.current.messages.map(({ content }) => content)).toEqual(["Hi", "Up"]);
});

it("lets a generator clean up when the answer is stopped", async () => {
  const cleanUp = vi.fn();
  async function* slow() {
    try {
      for (;;) {
        yield "x";
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
    } finally {
      cleanUp();
    }
  }
  const { result } = renderHook(() => useChat({ onRequest: async () => slow() }));
  act(() => void result.current.send("Hi"));
  await waitFor(() => expect(result.current.messages[1]?.content).toContain("x"));
  act(() => result.current.stop());
  await waitFor(() => expect(cleanUp).toHaveBeenCalled());
});
