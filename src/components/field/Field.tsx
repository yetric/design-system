"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { type Size } from "../../lib/size";
import { Label } from "../label/Label";

const labelSizeClass: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
};

const noteSizeClass: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
  xl: "text-sm",
};

/** What every form control takes. */
export interface FieldProps {
  label?: string;
  /** Help that is always shown below the control, also next to an error. */
  helpText?: string;
  /** A text shows the message. `true` only marks the control as wrong. */
  error?: string | boolean;
  required?: boolean;
  /** Class for the control itself. `className` is the outermost element. */
  controlClassName?: string;
}

/** Spread these on the element people type in or press. */
export interface FieldControlProps {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
  required: boolean | undefined;
}

/** For controls that are not one native field, such as a group of buttons. */
export interface FieldParts {
  /** `className` when nothing is drawn around the control, for a control with an element of its own around it. Then put only `controlClassName` on the inner one. */
  outerClassName: string | undefined;
  /** Put this on the control: `controlClassName`, and `className` when nothing is drawn around it. */
  className: string | undefined;
  /** Name a group with `aria-labelledby`. Undefined without a label. */
  labelId: string | undefined;
  invalid: boolean;
}

export interface FieldLayoutProps extends FieldProps {
  /** Id of the control. Made up when left out. */
  id?: string;
  size?: Size;
  /**
   * "group" is for a control made of several parts, such as radio buttons or a slider. The label
   * is then plain text, and the control is named with `labelId`.
   */
  as?: "field" | "group";
  /** Ids of other texts that describe the control, from the app. */
  describedBy?: string;
  /** Marks the control as wrong without a message, for example when a count is over its limit. */
  invalid?: boolean;
  /** Shown at the end of the help line, such as a character count. Give it an id in `describedBy`. */
  helpEnd?: React.ReactNode;
  className?: string;
  children: React.ReactNode | ((control: FieldControlProps, parts: FieldParts) => React.ReactNode);
}

/**
 * The ids `Field` gives its texts. Only for a control that must know them before it renders,
 * such as an editor that is set up once.
 */
export function getFieldIds(
  id: string,
  { label, helpText, error, describedBy }: FieldProps & { describedBy?: string }
) {
  const errorId = typeof error === "string" && error !== "" ? `${id}-error` : undefined;
  const helpId = helpText ? `${id}-help` : undefined;
  return {
    labelId: label ? `${id}-label` : undefined,
    errorId,
    helpId,
    // The help text stays when something is wrong: that is when it is needed most.
    describedBy: [describedBy, errorId, helpId].filter(Boolean).join(" ") || undefined,
  };
}

/**
 * Label, help text and error around a control, connected for screen readers. Every form control
 * in the library uses it, so use it for a control of your own to get the same result:
 *
 *   <Field label="Color" helpText="Used in the menu">
 *     {(control) => <input type="color" {...control} />}
 *   </Field>
 */
function Field({
  id: idProp,
  label,
  helpText,
  error,
  required,
  size = "md",
  as = "field",
  describedBy,
  invalid: invalidProp,
  helpEnd,
  className,
  controlClassName,
  children,
}: FieldLayoutProps) {
  const ownId = React.useId();
  const id = idProp ?? ownId;
  const message = typeof error === "string" && error !== "" ? error : undefined;
  const invalid = Boolean(error) || Boolean(invalidProp);
  const {
    labelId,
    errorId,
    helpId,
    describedBy: allDescribedBy,
  } = getFieldIds(id, {
    label,
    helpText,
    error,
    describedBy,
  });

  const control: FieldControlProps = {
    id,
    "aria-describedby": allDescribedBy,
    "aria-invalid": invalid || undefined,
    required: required || undefined,
  };
  const bare = !label && !helpText && message === undefined && !helpEnd;
  const content =
    typeof children === "function"
      ? children(control, {
          labelId,
          invalid,
          className: cn(controlClassName, bare && className) || undefined,
          outerClassName: bare ? className : undefined,
        })
      : children;

  return (
    // Always the same element, so that the control keeps its focus and its value when the first
    // error or help text appears. Without texts it takes no room of its own.
    <div className={bare ? "contents" : cn("flex flex-col", className)}>
      {label &&
        (as === "group" ? (
          <span id={labelId} className={cn("mb-1.5 font-medium", labelSizeClass[size])}>
            {label}
            {required && (
              <span className="text-destructive ml-1" aria-hidden="true">
                *
              </span>
            )}
          </span>
        ) : (
          <Label
            id={labelId}
            htmlFor={id}
            required={required}
            className={cn("mb-1.5", labelSizeClass[size])}
          >
            {label}
          </Label>
        ))}
      {content}
      {message !== undefined && (
        <p id={errorId} role="alert" className={cn("text-destructive mt-1", noteSizeClass[size])}>
          {message}
        </p>
      )}
      {(helpText || helpEnd) && (
        <div className={cn("text-muted-foreground mt-1 flex gap-3", noteSizeClass[size])}>
          {helpText && <div id={helpId}>{helpText}</div>}
          {helpEnd}
        </div>
      )}
    </div>
  );
}

/**
 * For a control made of several parts. Spread it on the element that has the ref, so that
 * `ref.current.focus()` reaches the first part, which is what form libraries call on an error.
 */
const focusFirstPart = {
  tabIndex: -1,
  onFocus: (event: React.FocusEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    event.currentTarget
      .querySelector<HTMLElement>(
        'input:not([disabled]):not([type="hidden"]), button:not([disabled]), [role="slider"], [contenteditable="true"]'
      )
      ?.focus();
  },
};

export { Field, focusFirstPart };
