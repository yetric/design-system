"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../alert-dialog/AlertDialog";

import { useMessages } from "../../lib/messages";

export interface ConfirmDialogProps {
  /** The trigger element (e.g. a Button) */
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Called when the confirm button is clicked */
  onConfirm?: (e: React.MouseEvent) => void;
  /** Called when the cancel button is clicked */
  onCancel?: () => void;
  /** Disables the confirm button (e.g. while loading or waiting for typed confirmation) */
  confirmDisabled?: boolean;
  /** Color of the confirm button. "primary" when nothing is lost. Defaults to "destructive". */
  variant?: "destructive" | "primary";
  /** Controlled open state */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/**
 * Asks "Are you sure?" before something is done. `useConfirm` asks the same from code, with no
 * element to place.
 */
const ConfirmDialog = ({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  confirmDisabled,
  variant,
  open,
  onOpenChange,
  children,
}: ConfirmDialogProps) => {
  const messages = useMessages();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>{cancelLabel ?? messages.cancel}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={confirmDisabled} variant={variant}>
            {confirmLabel ?? messages.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

ConfirmDialog.displayName = "ConfirmDialog";

export { ConfirmDialog };
