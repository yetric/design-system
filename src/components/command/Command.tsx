"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "../dialog/Dialog";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

export type CommandProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive>;
export type CommandInputProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>;
export type CommandListProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>;
export type CommandEmptyProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>;
export type CommandGroupProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>;
export type CommandItemProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>;
export type CommandSeparatorProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Separator
>;
export type CommandShortcutProps = React.HTMLAttributes<HTMLSpanElement>;
export type CommandDialogProps = React.ComponentPropsWithoutRef<typeof Dialog> & {
  /** Name for screen readers. */
  title?: string;
};

/**
 * The parts of a list to search and choose from with the keyboard. CommandPalette has them put
 * together.
 */
const Command = ({
  className,
  ref,
  ...props
}: CommandProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive>> }) => (
  <CommandPrimitive
    ref={ref}
    className={cn(
      "bg-popover text-popover-foreground flex h-full w-full flex-col overflow-hidden rounded-md",
      className
    )}
    {...props}
  />
);
Command.displayName = CommandPrimitive.displayName;

const CommandInput = ({
  className,
  ref,
  ...props
}: CommandInputProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.Input>> }) => {
  const messages = useMessages();
  return (
    <div className="border-border flex items-center border-b px-3" cmdk-input-wrapper="">
      <Search className="text-muted-foreground mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
      <CommandPrimitive.Input
        ref={ref}
        // A `label` on Command wins over this. Without either, cmdk gives the field an empty name.
        aria-label={props.placeholder ?? messages.search}
        className={cn(
          "placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  );
};
CommandInput.displayName = CommandPrimitive.Input.displayName;

const CommandList = ({
  className,
  ref,
  ...props
}: CommandListProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.List>> }) => {
  const messages = useMessages();
  return (
    <CommandPrimitive.List
      ref={ref}
      label={messages.suggestions}
      className={cn("max-h-[300px] overflow-x-hidden overflow-y-auto", className)}
      {...props}
    />
  );
};
CommandList.displayName = CommandPrimitive.List.displayName;

const CommandEmpty = ({
  className,
  ref,
  ...props
}: CommandEmptyProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.Empty>> }) => (
  <CommandPrimitive.Empty
    ref={ref}
    className={cn("py-6 text-center text-sm", className)}
    {...props}
  />
);
CommandEmpty.displayName = CommandPrimitive.Empty.displayName;

const CommandGroup = ({
  className,
  ref,
  ...props
}: CommandGroupProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.Group>> }) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      "text-foreground overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5",
      "[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium",
      className
    )}
    {...props}
  />
);
CommandGroup.displayName = CommandPrimitive.Group.displayName;

const CommandItem = ({
  className,
  ref,
  ...props
}: CommandItemProps & { ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.Item>> }) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm [&_svg]:size-4 [&_svg]:shrink-0 transition-colors outline-none select-none",
      "aria-selected:bg-accent aria-selected:text-accent-foreground",
      "forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText] forced-colors:aria-selected:forced-color-adjust-none forced-colors:aria-selected:**:text-[HighlightText]",
      "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
      className
    )}
    {...props}
  />
);
CommandItem.displayName = CommandPrimitive.Item.displayName;

const CommandSeparator = ({
  className,
  ref,
  ...props
}: CommandSeparatorProps & {
  ref?: React.Ref<React.ComponentRef<typeof CommandPrimitive.Separator>>;
}) => (
  <CommandPrimitive.Separator
    ref={ref}
    // A listbox may only contain options and groups.
    aria-hidden="true"
    className={cn("bg-border -mx-1 h-px", className)}
    {...props}
  />
);
CommandSeparator.displayName = CommandPrimitive.Separator.displayName;

const CommandShortcut = ({ className, ...props }: CommandShortcutProps) => (
  <span
    className={cn("text-muted-foreground ml-auto text-xs tracking-widest", className)}
    {...props}
  />
);
CommandShortcut.displayName = "CommandShortcut";

const CommandDialog = ({ children, title, ...props }: CommandDialogProps) => {
  const messages = useMessages();
  return (
    <Dialog {...props}>
      <DialogContent className="overflow-hidden p-0" showClose={false} aria-describedby={undefined}>
        <DialogTitle className="sr-only">{title ?? messages.commandMenu}</DialogTitle>
        <Command
          label={title ?? messages.commandSearch}
          className="[&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-item]]:gap-2 [&_[cmdk-item]_svg]:size-4 [&_[cmdk-item]_svg]:shrink-0"
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
};
CommandDialog.displayName = "CommandDialog";

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
  CommandDialog,
};
