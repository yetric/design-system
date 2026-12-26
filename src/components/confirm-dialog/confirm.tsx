"use client";

import * as React from "react";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";

export type ConfirmOptions = Pick<
  ConfirmDialogProps,
  "title" | "description" | "confirmLabel" | "cancelLabel" | "variant"
>;

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = React.createContext<Confirm | null>(null);

/** Part of YetricProvider. Shows the question that `useConfirm` asks. */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [question, setQuestion] = React.useState<ConfirmOptions | null>(null);
  const [open, setOpen] = React.useState(false);
  const answer = React.useRef<((value: boolean) => void) | null>(null);

  const reply = (value: boolean) => {
    answer.current?.(value);
    answer.current = null;
    setOpen(false);
  };
  const confirm = React.useCallback<Confirm>((options) => {
    answer.current?.(false); // A new question replaces an unanswered one.
    setQuestion(options);
    setOpen(true);
    return new Promise((resolve) => {
      answer.current = resolve;
    });
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {question && (
        <ConfirmDialog
          {...question}
          open={open}
          onOpenChange={(next) => !next && reply(false)}
          onConfirm={() => reply(true)}
        />
      )}
    </ConfirmContext.Provider>
  );
}

/**
 * Asks before something happens:
 * `if (await confirm({ title: "Delete the order?" })) remove();`
 */
export function useConfirm(): Confirm {
  const confirm = React.useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm needs a YetricProvider around the app.");
  return confirm;
}
