"use client";

import * as React from "react";
import { ArrowDown, Bot, Sparkles } from "lucide-react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { AIMessage } from "../ai-message/AIMessage";
import { Alert } from "../alert/Alert";
import { Button } from "../button/Button";
import { CopyButton } from "../copy-button/CopyButton";
import { PromptInput } from "../prompt-input/PromptInput";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
  isStreaming?: boolean;
}

export interface AIChatProps {
  messages?: ChatMessage[];
  onSend?: (message: string) => void | Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
  title?: string;
  emptyState?: React.ReactNode;
  className?: string;
  height?: string | number;
  suggestions?: string[];
  /** Called with the chosen suggestion. Without it, the suggestion is sent. */
  onSuggestionSelect?: (suggestion: string) => void;
  /** Turns the send button into a stop button while loading. `stop` from `useChat`. */
  onStop?: () => void;
  /** Shows that the answer failed. `error` from `useChat`. */
  error?: Error | string | null;
  /** Adds a button to the error. `retry` from `useChat`. */
  onRetry?: () => void;
  /** Shows answers as formatted text. Defaults to true. */
  markdown?: boolean;
  /** Buttons below an answer. Defaults to one that copies it. */
  messageActions?: (message: ChatMessage) => React.ReactNode;
}

const Message = React.memo(
  ({
    message,
    markdown,
    actions,
  }: {
    message: ChatMessage;
    markdown: boolean;
    actions?: AIChatProps["messageActions"];
  }) => {
    const isAnswer = message.role === "assistant";
    return (
      <AIMessage
        role={message.role}
        content={message.content}
        timestamp={message.timestamp}
        markdown={markdown && isAnswer}
        isStreaming={message.isStreaming}
        className="px-4"
        actions={
          isAnswer && !message.isStreaming ? (
            actions ? (
              actions(message)
            ) : (
              <CopyButton size="xs" value={message.content} />
            )
          ) : undefined
        }
      />
    );
  }
);
Message.displayName = "Message";

const Thinking = () => {
  const messages = useMessages();
  return (
    <div className="flex px-4 pl-15">
      <div
        role="status"
        className="bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3.5"
      >
        <span className="sr-only">{messages.thinking}</span>
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current" />
      </div>
    </div>
  );
};

const DefaultEmptyState = () => {
  const messages = useMessages();
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="bg-primary/10 text-primary mb-4 flex h-14 w-14 items-center justify-center rounded-full">
        <Sparkles className="h-6 w-6" />
      </div>
      <h3 className="text-foreground text-lg font-semibold">{messages.chatEmpty}</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">{messages.chatEmptyHint}</p>
    </div>
  );
};

const AIChat = React.forwardRef<HTMLDivElement, AIChatProps>(
  (
    {
      messages = [],
      onSend,
      isLoading = false,
      placeholder,
      title,
      emptyState,
      className,
      height = "600px",
      suggestions = [],
      onSuggestionSelect,
      onStop,
      error,
      onRetry,
      markdown = true,
      messageActions,
    },
    ref
  ) => {
    const [draft, setDraft] = React.useState("");
    const text = useMessages();
    // Read out a reply once, when it is finished.
    const last = messages[messages.length - 1];
    const isAnswering = Boolean(last?.isStreaming && last.content);
    const finished = last?.role === "assistant" && !last.isStreaming ? last.content : "";
    const announceRef = React.useRef<HTMLParagraphElement>(null);
    const announced = React.useRef(finished);
    React.useEffect(() => {
      const element = announceRef.current;
      if (!element || announced.current === finished) return;
      announced.current = finished;
      element.textContent = finished;
      const timer = setTimeout(() => (element.textContent = ""), 5000);
      return () => clearTimeout(timer);
    }, [finished]);

    // Follow new text only while the reader is at the end, and never move the page around the chat.
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const atEnd = React.useRef(true);
    React.useEffect(() => {
      const element = scrollRef.current;
      if (element && atEnd.current) element.scrollTop = element.scrollHeight;
    }, [messages, isLoading]);

    const [isAway, setIsAway] = React.useState(false);
    const toEnd = () => {
      const element = scrollRef.current;
      atEnd.current = true;
      element?.scrollTo?.({ top: element.scrollHeight, behavior: "smooth" });
    };

    const send = (value: string) => {
      const message = value.trim();
      if (!message || isLoading) return false;
      atEnd.current = true;
      void onSend?.(message);
      return true;
    };
    const handleSend = (value: string) => {
      if (send(value)) setDraft("");
    };

    return (
      <div
        ref={ref}
        className={cn(
          "border-border bg-background text-foreground flex w-full flex-col overflow-hidden rounded-card border",
          className
        )}
        style={{ height }}
      >
        {title && (
          <div className="border-border flex items-center gap-3 border-b px-4 py-3">
            <div className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-full">
              <Bot className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold">{title}</h2>
            </div>
          </div>
        )}

        <div className="relative flex min-h-0 flex-1 flex-col">
          <p ref={announceRef} className="sr-only" role="status" />
          <div
            ref={scrollRef}
            tabIndex={0}
            role="group"
            aria-label={title ?? text.conversation}
            onScroll={(event) => {
              const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
              atEnd.current = scrollHeight - scrollTop - clientHeight < 40;
              setIsAway(!atEnd.current);
            }}
            className="focus-ring-inset flex-1 overflow-y-auto overscroll-contain py-4"
          >
            {messages.length === 0 ? (
              (emptyState ?? <DefaultEmptyState />)
            ) : (
              <div className="space-y-4">
                {messages
                  .filter((message) => message.content || !message.isStreaming)
                  .map((message) => (
                    <Message
                      key={message.id}
                      message={message}
                      markdown={markdown}
                      actions={messageActions}
                    />
                  ))}
                {isLoading && !isAnswering && <Thinking />}
              </div>
            )}
            {messages.length === 0 && isLoading && (
              <div className="mt-4">
                <Thinking />
              </div>
            )}
          </div>

          <div className="relative px-4 pb-4">
            {isAway && (
              <Button
                variant="outline"
                size="sm"
                aria-label={text.toLatest}
                onClick={toEnd}
                radius="full"
                className="animate-in fade-in-0 absolute -top-11 left-1/2 w-8 -translate-x-1/2 px-0 shadow-md"
              >
                <ArrowDown className="size-4" aria-hidden="true" />
              </Button>
            )}
            {error && (
              <Alert variant="destructive" className="mb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{typeof error === "string" ? error : text.answerFailed}</span>
                  {onRetry && (
                    <Button variant="outline" size="xs" onClick={onRetry}>
                      {text.retry}
                    </Button>
                  )}
                </div>
              </Alert>
            )}
            {suggestions.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={text.suggestions}>
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    // Not `disabled`, which would drop the focus of someone using the keyboard.
                    aria-disabled={(isLoading && !onSuggestionSelect) || undefined}
                    onClick={() => (onSuggestionSelect ?? send)(suggestion)}
                    className={cn(
                      "border-border bg-card text-foreground inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      "hover:bg-accent hover:text-accent-foreground focus-ring",
                      "aria-disabled:pointer-events-none aria-disabled:opacity-50"
                    )}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <PromptInput
              value={draft}
              onChange={setDraft}
              onSubmit={handleSend}
              placeholder={placeholder ?? text.askAnything}
              loading={isLoading}
              onStop={onStop}
            />
          </div>
        </div>
      </div>
    );
  }
);

AIChat.displayName = "AIChat";

export { AIChat };
