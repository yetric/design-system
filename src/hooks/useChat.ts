"use client";

import * as React from "react";
import type { ChatMessage } from "../components/ai-chat/AIChat";

export type ChatResponseStream = AsyncIterable<string>;
export type ChatResponse = string | ChatResponseStream;

export interface UseChatOptions {
  /**
   * Called with the current message history; return a string or an AsyncIterable of tokens. Pass
   * `signal` to `fetch`, so that `stop` also ends the request and its cost.
   */
  onRequest: (messages: ChatMessage[], options: { signal: AbortSignal }) => Promise<ChatResponse>;
  initialMessages?: ChatMessage[];
}

export interface UseChatReturn {
  messages: ChatMessage[];
  send: (text: string) => Promise<void>;
  clear: () => void;
  isLoading: boolean;
  error: Error | null;
  /** Ends the answer. What has arrived so far stays. */
  stop: () => void;
  /** Asks the last question again, after an error or for another answer. */
  retry: () => Promise<void>;
}

/**
 * Keeps the messages of a chat, and reads the answer as it arrives.
 *
 * @beta Chat is still finding its shape.
 */
export function useChat({ onRequest, initialMessages = [] }: UseChatOptions): UseChatReturn {
  const [messages, setMessages] = React.useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);
  const request = React.useRef<AbortController | null>(null);
  const latest = React.useRef({ messages, onRequest });
  React.useLayoutEffect(() => {
    latest.current = { messages, onRequest };
  });

  const stop = React.useCallback(() => request.current?.abort(), []);
  React.useEffect(() => stop, [stop]);

  const clear = React.useCallback(() => {
    stop();
    setMessages([]);
    setError(null);
  }, [stop]);

  const ask = React.useCallback(async (history: ChatMessage[]) => {
    if (request.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    const id = crypto.randomUUID();
    const update = (change: Partial<ChatMessage>) =>
      setMessages((current) =>
        current.map((message) => (message.id === id ? { ...message, ...change } : message))
      );
    // Stopping must work even when the request ignores the signal.
    const stopped = new Promise<never>((_, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Stopped", "AbortError")));
    });
    stopped.catch(() => {});

    setError(null);
    setIsLoading(true);
    setMessages([
      ...history,
      { id, role: "assistant", content: "", timestamp: new Date(), isStreaming: true },
    ]);

    let content = "";
    let tokens: AsyncIterator<string> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const response = await Promise.race([latest.current.onRequest(history, { signal }), stopped]);
      if (typeof response === "string") {
        content = response;
      } else {
        tokens = response[Symbol.asyncIterator]();
        for (;;) {
          const { done, value } = await Promise.race([tokens.next(), stopped]);
          if (done) break;
          content += value;
          // Many tokens can arrive at once. Drawing 30 times a second is enough.
          timer ??= setTimeout(() => {
            timer = undefined;
            update({ content });
          }, 33);
        }
      }
      clearTimeout(timer);
      update({ content, isStreaming: false });
    } catch (reason) {
      clearTimeout(timer);
      // Lets a generator run its `finally`, such as closing a connection.
      void (async () => tokens?.return?.())().catch(() => {});
      if (!signal.aborted) {
        setError(reason instanceof Error ? reason : new Error(String(reason)));
      }
      // Keep what arrived. An empty answer goes away.
      if (content) update({ content, isStreaming: false });
      else setMessages((current) => current.filter((message) => message.id !== id));
    } finally {
      request.current = null;
      setIsLoading(false);
    }
  }, []);

  const send = React.useCallback(
    async (text: string) => {
      if (request.current) return;
      await ask([
        ...latest.current.messages,
        { id: crypto.randomUUID(), role: "user", content: text, timestamp: new Date() },
      ]);
    },
    [ask]
  );

  const retry = React.useCallback(async () => {
    const { messages: current } = latest.current;
    const lastQuestion = current.map((message) => message.role).lastIndexOf("user");
    if (lastQuestion >= 0) await ask(current.slice(0, lastQuestion + 1));
  }, [ask]);

  return { messages, send, clear, isLoading, error, stop, retry };
}
