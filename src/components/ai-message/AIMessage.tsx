"use client";

import * as React from "react";
import { Bot } from "lucide-react";

import { cn } from "../../lib/cn";
import { renderMarkdown } from "../../lib/markdown";
import { useLocale, useMessages } from "../../lib/messages";

export type MessageRole = "user" | "assistant" | "system";

export interface AIMessageProps {
  role: MessageRole;
  content: string;
  /** Render content as markdown. Recommended for assistant messages. */
  markdown?: boolean;
  timestamp?: Date;
  avatar?: string;
  isStreaming?: boolean;
  className?: string;
  actions?: React.ReactNode;
}

/**
 * One message in a chat, from the person or from the assistant.
 *
 * @beta Chat is still finding its shape.
 */
const AIMessage = ({
  role,
  content,
  markdown = false,
  timestamp,
  avatar,
  isStreaming = false,
  className,
  actions,
}: AIMessageProps) => {
  const messages = useMessages();
  const locale = useLocale();
  const isUser = role === "user";
  const isAssistant = role === "assistant";
  const isSystem = role === "system";

  if (isSystem) {
    return (
      <div data-testid="ai-message" className={cn("flex justify-center", className)}>
        <div className="bg-muted text-muted-foreground max-w-2xl rounded-full px-4 py-2 text-center text-sm italic">
          <span className="whitespace-pre-wrap">{content}</span>
          {isStreaming && (
            <span data-testid="ai-message-cursor" aria-hidden="true" className="animate-pulse">
              |
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="ai-message"
      className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start", className)}
    >
      {isAssistant && (
        <div className="bg-muted text-muted-foreground mt-1 flex size-8 shrink-0 items-center justify-center rounded-full">
          {avatar ? (
            <img src={avatar} alt="" className="size-full rounded-full object-cover" />
          ) : (
            <Bot className="size-4" aria-hidden="true" />
          )}
        </div>
      )}
      <div className={cn("flex max-w-[85%] min-w-0 flex-col gap-1", isUser && "items-end")}>
        <div
          className={cn(
            "max-w-full rounded-2xl px-4 py-2.5 text-sm leading-relaxed wrap-break-word",
            isUser
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "bg-muted text-foreground rounded-bl-md"
          )}
        >
          <span className="sr-only">{isUser ? messages.you : messages.assistant}: </span>
          {markdown ? (
            renderMarkdown(content)
          ) : (
            <span className="whitespace-pre-wrap">{content}</span>
          )}
          {isStreaming && (
            <span data-testid="ai-message-cursor" aria-hidden="true" className="animate-pulse">
              |
            </span>
          )}
        </div>
        {(timestamp || actions) && (
          <div
            className={cn(
              "text-muted-foreground flex items-center gap-2 text-xs",
              isUser ? "justify-end" : "justify-start"
            )}
          >
            {timestamp && (
              <time dateTime={timestamp.toISOString()} className="tabular-nums">
                {timestamp.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
              </time>
            )}
            {actions}
          </div>
        )}
      </div>
      {isUser && avatar && (
        <img src={avatar} alt="" className="mt-1 size-8 shrink-0 rounded-full object-cover" />
      )}
    </div>
  );
};

AIMessage.displayName = "AIMessage";

export { AIMessage };
