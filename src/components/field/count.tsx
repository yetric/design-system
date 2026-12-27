"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

type FieldValue = string | number | readonly string[] | undefined;
const lengthOf = (value: FieldValue) =>
  typeof value === "object" ? value.join(",").length : String(value ?? "").length;

interface CountOptions {
  id: string;
  showCount: boolean;
  maxLength: number | undefined;
  value: FieldValue;
  defaultValue: FieldValue;
}

/**
 * Counts the characters of a text field against `maxLength`. People can write too much, and the
 * field is then marked as wrong, which is kinder than stopping them in the middle of a word.
 */
export function useCharacterCount({ id, showCount, maxLength, value, defaultValue }: CountOptions) {
  const messages = useMessages();
  const [ownLength, setOwnLength] = React.useState(lengthOf(defaultValue));
  const active = showCount && maxLength !== undefined;
  if (!active) {
    return { active, over: false, countId: undefined, count: undefined, track: () => {} };
  }
  const length = value === undefined ? ownLength : lengthOf(value);
  const left = maxLength - length;
  const countId = `${id}-count`;
  return {
    active,
    over: left < 0,
    countId,
    track: (text: string) => setOwnLength(text.length),
    count: (
      <div
        id={countId}
        className={cn("ml-auto shrink-0 tabular-nums", left < 0 && "text-destructive")}
      >
        <span aria-hidden="true">
          {length}/{maxLength}
        </span>
        <span className="sr-only">
          {left < 0 ? messages.charactersOver(-left) : messages.charactersLeft(left)}
        </span>
      </div>
    ),
  };
}
