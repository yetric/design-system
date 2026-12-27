"use client";

import * as React from "react";
import { defaultFilter } from "cmdk";
import { SearchX } from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../command/Command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../dialog/Dialog";
import { EmptyState } from "../empty-state/EmptyState";
import { Loader } from "../loader/Loader";
import { cn } from "../../lib/cn";
import { isComposing } from "../../lib/keyboard";
import { AppLink } from "../../lib/link";
import { useMessages } from "../../lib/messages";
import { focusMain } from "../../lib/use-return-focus";
import { useControlled } from "../../lib/use-controlled";

interface ItemBase {
  /** Has to be the only one with this id, also across groups. */
  id: string;
  label: string;
  description?: string;
  /** A component such as `Home` from lucide-react, an element such as an image, or an emoji. */
  icon?: React.ComponentType<{ className?: string }> | React.ReactElement | string;
  group?: string;
}

/** Either goes somewhere (`href`, through the router of the app) or does something (`onSelect`). */
export type CommandPaletteItem = ItemBase &
  ({ href: string; onSelect?: () => void } | { href?: undefined; onSelect: () => void });

export interface CommandPaletteProps {
  items: CommandPaletteItem[];
  placeholder?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  /** What is typed. Set it with `onSearchChange` to keep it in the app. */
  search?: string;
  /** Called while typing, and with "" after closing. Load new `items` here, and set `filter` to false. */
  onSearchChange?: (search: string) => void;
  /** Turn off when `items` are already the right ones, in the right order. Defaults to true. */
  filter?: boolean;
  /** Says that more is coming. What is already found can still be chosen. */
  isLoading?: boolean;
  /** Shown when nothing matches. */
  emptyText?: React.ReactNode;
  /** Opens with / too, when the reader is not typing. For apps where searching is common. */
  slashShortcut?: boolean;
  className?: string;
}

const platformIsMac = () =>
  typeof navigator !== "undefined" && /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform);

const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
};

/** Shows an icon in any of its forms. */
function ItemIcon({ icon: Icon }: { icon: NonNullable<CommandPaletteItem["icon"]> }) {
  if (typeof Icon === "string" || React.isValidElement(Icon)) {
    return (
      <span aria-hidden="true" className="flex h-5 shrink-0 items-center">
        {Icon}
      </span>
    );
  }
  return <Icon className="text-muted-foreground mt-0.5" />;
}

const textOf = ({ label, description, group }: CommandPaletteItem) =>
  [label, description, group].filter(Boolean).join(" ");
/** The text is in it since cmdk only reads the text again when the value is new. */
const valueOf = (item: CommandPaletteItem) => `${item.id}\n${textOf(item)}`.trim();

function PaletteItem({ item, onDone }: { item: CommandPaletteItem; onDone: () => void }) {
  const { id, label, description, icon, href, onSelect } = item;
  const content = (
    <>
      {icon && <ItemIcon icon={icon} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{label}</span>
        {description && <span className="text-muted-foreground text-xs">{description}</span>}
      </div>
    </>
  );
  const shared = {
    value: valueOf(item),
    keywords: [textOf(item)],
    className: "items-start",
  };
  if (href === undefined) {
    return (
      <CommandItem
        {...shared}
        onSelect={() => {
          onSelect();
          onDone();
        }}
      >
        {content}
      </CommandItem>
    );
  }
  return (
    <CommandItem {...shared} asChild>
      {/* The input keeps the focus, so the link is not a tab stop. */}
      <AppLink href={href} tabIndex={-1} data-palette-link={id}>
        {content}
      </AppLink>
    </CommandItem>
  );
}

const groupItems = (items: CommandPaletteItem[]) => {
  const ungrouped: CommandPaletteItem[] = [];
  const grouped = new Map<string, CommandPaletteItem[]>();

  items.forEach((item) => {
    if (!item.group) {
      ungrouped.push(item);
      return;
    }

    const groupItems = grouped.get(item.group) ?? [];
    groupItems.push(item);
    grouped.set(item.group, groupItems);
  });

  return { ungrouped, grouped: Array.from(grouped.entries()) };
};

/** Lives as long as the dialog is open, so every search starts empty. */
function PaletteBody({
  items,
  placeholder,
  search: searchProp,
  onSearchChange,
  filter = true,
  isLoading = false,
  emptyText,
  onDone,
  onFollow,
}: Omit<
  CommandPaletteProps,
  "open" | "onOpenChange" | "trigger" | "slashShortcut" | "className"
> & {
  onDone: () => void;
  /** A link was chosen. False when it opens somewhere else. */
  onFollow: (isHere: boolean) => void;
}) {
  const messages = useMessages();
  const [search, setSearch] = useControlled(searchProp, "", onSearchChange);
  const { ungrouped, grouped } = React.useMemo(() => groupItems(items), [items]);
  const root = React.useRef<HTMLDivElement>(null);

  const clear = React.useRef(() => {});
  React.useEffect(() => {
    clear.current = () => {
      if (search) onSearchChange?.("");
    };
  });
  React.useEffect(() => () => clear.current(), []);

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = items.find(({ id }) => id === selectedId);
  // Where the app decides the order, its first item is the best one. When a new answer arrives,
  // Enter should choose that, unless the reader has already moved to another that is still there.
  const hasMoved = React.useRef(false);
  const isMovingFirst = React.useRef(false);
  const answer = items.map(({ id, group }) => `${id}\n${group ?? ""}`).join("\n");
  React.useLayoutEffect(() => {
    if (selected && (filter || hasMoved.current)) return;
    hasMoved.current = false;
    // Nothing first, and then the first item below. Otherwise cmdk sees no change when the first
    // item has the same id as before, and the input keeps pointing at an element that is gone.
    setSelectedId(null);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- only when a new answer arrives
  }, [answer, filter]);
  React.useLayoutEffect(() => {
    if (selectedId !== null || !answer) return;
    isMovingFirst.current = true;
    root.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    isMovingFirst.current = false;
  }, [answer, selectedId]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isMovingFirst.current || isComposing(event)) return;
    const isMove = event.ctrlKey
      ? /^([njpk]|Arrow(Up|Down)|Home|End)$/
      : /^(Arrow(Up|Down)|Home|End)$/;
    if (isMove.test(event.key)) hasMoved.current = true;
    if (event.key !== "Enter") return;
    const link = root.current?.querySelector('a[cmdk-item][aria-selected="true"]');
    if (!link) return;
    // As if the link was clicked, so the router takes it, and Ctrl+Enter opens a new tab.
    event.preventDefault();
    const { ctrlKey, metaKey, shiftKey } = event;
    link.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey })
    );
  };

  // Here and not on the link, since a router may leave out onClick when a new tab is opened.
  const handleClick = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest<HTMLElement>("[data-palette-link]");
    if (!link) return;
    items.find(({ id }) => id === link.dataset.paletteLink)?.onSelect?.();
    onFollow(!(event.ctrlKey || event.metaKey || event.shiftKey));
    // The browser follows the link after the click, and only if it is still on the page.
    setTimeout(onDone);
  };

  const renderItem = (item: CommandPaletteItem) => (
    <PaletteItem key={item.id} item={item} onDone={onDone} />
  );
  return (
    <Command
      ref={root}
      label={placeholder ?? messages.commandSearch}
      shouldFilter={filter}
      filter={(_id, words, keywords) => defaultFilter(keywords?.join(" ") ?? "", words)}
      // Not empty when the chosen item is gone: cmdk would then choose one itself, before it is
      // rendered, and the input would not point at it. The effects above do it right after.
      value={selected ? valueOf(selected) : (selectedId ?? "")}
      onValueChange={(value) =>
        setSelectedId(items.find((item) => valueOf(item) === value)?.id ?? null)
      }
      onKeyDown={handleKeyDown}
      onClickCapture={handleClick}
      className="[&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-item]]:gap-3 [&_[cmdk-item]_svg]:size-4 [&_[cmdk-item]_svg]:shrink-0"
    >
      <CommandInput
        placeholder={placeholder ?? messages.commandSearch}
        value={search}
        onValueChange={(next) => {
          hasMoved.current = false;
          setSearch(next);
        }}
      />
      <CommandList
        className="max-h-[min(28rem,60dvh)]"
        onPointerMove={() => {
          hasMoved.current = true;
        }}
      >
        {ungrouped.map(renderItem)}
        {grouped.map(([group, groupItems]) => (
          <CommandGroup key={group} heading={group}>
            {groupItems.map(renderItem)}
          </CommandGroup>
        ))}
      </CommandList>
      {/* Keys pressed on a button in the empty text are for the button, not for the list. */}
      <div role="status" onKeyDown={(event) => event.stopPropagation()}>
        {isLoading ? (
          <p className="text-muted-foreground flex items-center gap-2 px-3 py-2 text-sm">
            <Loader size="sm" variant="muted" role="presentation" aria-label={undefined} />
            {messages.loading}
          </p>
        ) : (
          <CommandEmpty className="p-4">
            {emptyText ?? (
              <EmptyState
                icon={SearchX}
                title={messages.noResults}
                description={messages.noResultsHint}
              />
            )}
          </CommandEmpty>
        )}
      </div>
    </Command>
  );
}

/**
 * Finds a page or a command by typing. Opens with Ctrl+K, or Cmd+K on a Mac.
 *
 * To search data, load `items` in `onSearchChange` and set `filter` to false.
 */
const CommandPalette = ({
  open,
  onOpenChange,
  trigger,
  slashShortcut = false,
  className,
  ...body
}: CommandPaletteProps) => {
  const messages = useMessages();
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const hasFollowed = React.useRef(false);
  const isOpen = isControlled ? open : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/") {
        const isBusy =
          isEditableTarget(event.target) ||
          (event.target as Element | null)?.closest?.("[role=dialog], [role=alertdialog]");
        if (!slashShortcut || isOpen || isBusy || event.defaultPrevented) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        handleOpenChange(true);
        return;
      }

      if (event.key.toLowerCase() !== "k") {
        return;
      }

      if (!isOpen && isEditableTarget(event.target)) {
        return;
      }

      const hasShortcut = platformIsMac() ? event.metaKey : event.ctrlKey;
      if (!hasShortcut) {
        return;
      }

      event.preventDefault();
      handleOpenChange(!isOpen);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleOpenChange, isOpen, slashShortcut]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger &&
        (React.isValidElement(trigger) ? (
          <DialogTrigger asChild>{trigger}</DialogTrigger>
        ) : (
          <DialogTrigger>{trigger}</DialogTrigger>
        ))}
      {/* Held at the top, so the text field stays in place while the number of results changes. */}
      <DialogContent
        className={cn(
          "top-[12dvh] max-h-[calc(88dvh-1rem)] translate-y-0 overflow-hidden p-0 [&_[cmdk-input-wrapper]]:pr-12 [&>button]:top-0.5 [&>button]:right-1.5",
          className
        )}
        onCloseAutoFocus={(event) => {
          if (!hasFollowed.current) return;
          hasFollowed.current = false;
          // On to the new page, not back to the button that opened the search.
          focusMain(event);
        }}
      >
        <DialogTitle className="sr-only">{messages.commandMenu}</DialogTitle>
        <DialogDescription className="sr-only">{messages.commandHint}</DialogDescription>
        <PaletteBody
          {...body}
          onDone={() => handleOpenChange(false)}
          onFollow={(isHere) => {
            hasFollowed.current = isHere;
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

CommandPalette.displayName = "CommandPalette";

export { CommandPalette };
