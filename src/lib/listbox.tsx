"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { highlight } from "./high-contrast";
import { isComposing, useCloseOnEscape } from "./keyboard";

/** What Combobox, MultiSelect and AddressInput show in their lists. */
export interface ListboxOption {
  value: string;
  label: string;
  /** A second line, such as an address. */
  description?: string;
  /** Before the label, such as an Avatar or a flag. */
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface UseListboxOptions<Option> {
  /** The id of the text field. The list and its options get theirs from it. */
  id: string;
  /** The options in the list right now, after any search. */
  options: Option[];
  disabled?: boolean;
  /** An option that is shown but cannot be chosen. */
  isBlocked?: (option: Option) => boolean;
  onChoose: (option: Option) => void;
  /** Where to start when the list is opened with a key. Below 0 means the first or the last. */
  startAt?: () => number;
  /** False keeps the list closed, such as while there is nothing to show. */
  canOpen?: () => boolean;
  /** After the list closed, for any reason. */
  afterClose?: () => void;
}

interface KeyOptions {
  /** Home and End move in the list. Turn off while there is text they should move in. */
  homeEnd?: boolean;
  /** Space chooses, for a field nobody types in. */
  space?: boolean;
  /** Enter without an active option is left alone, so that it can send the form. */
  freeText?: boolean;
}

/**
 * The part that a text field with a list always needs: open and closed, the active option, the
 * keys, and the attributes that tell a screen reader about it. Focus stays in the text field.
 *
 * Keys: arrows open the list and move, Home and End jump, Enter chooses, Escape closes.
 */
export function useListbox<Option>({
  id,
  options,
  disabled = false,
  isBlocked = () => false,
  onChoose,
  startAt,
  canOpen,
  afterClose,
}: UseListboxOptions<Option>) {
  const listId = `${id}-list`;
  const optionId = (index: number) => `${listId}-${index}`;
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  // Set when a key moved the active option, so that the list scrolls to it. Not for the mouse.
  const scrollToActive = React.useRef(false);
  React.useEffect(() => {
    if (!scrollToActive.current) return;
    scrollToActive.current = false;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [active, listId]);

  const show = () => {
    if (disabled || open || canOpen?.() === false) return false;
    setOpen(true);
    setActive(startAt?.() ?? -1);
    return true;
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
    afterClose?.();
  };
  useCloseOnEscape(open, close);

  /** To the next option that can be chosen, around the ends. */
  const move = (from: number, by: 1 | -1) => {
    const count = options.length;
    for (let step = 1; step <= count; step++) {
      const next = (((from + by * step) % count) + count) % count;
      if (isBlocked(options[next])) continue;
      scrollToActive.current = true;
      setActive(next);
      return;
    }
  };
  const first = () => move(-1, 1);
  const last = () => move(0, -1);

  /** Call from `onKeyDown` of the text field. True when the key was used. */
  const handleKey = (
    event: React.KeyboardEvent,
    { homeEnd = true, space = false, freeText = false }: KeyOptions = {}
  ) => {
    if (event.defaultPrevented || isComposing(event)) return false;
    const chooses = event.key === "Enter" || (space && event.key === " ");

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const down = event.key === "ArrowDown";
      if (!open) {
        if (!show()) return false;
        event.preventDefault();
        if ((startAt?.() ?? -1) < 0) (down ? first : last)();
        return true;
      }
      event.preventDefault();
      if (active === -1) (down ? first : last)();
      else move(active, down ? 1 : -1);
      return true;
    }
    // With Shift they select text, as in any field.
    const plain = !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey;
    if (open && homeEnd && plain && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      (event.key === "Home" ? first : last)();
      return true;
    }
    if (chooses && open) {
      const option = options[active];
      if (!option && freeText) return false;
      event.preventDefault();
      if (option && !isBlocked(option)) onChoose(option);
      return true;
    }
    if (chooses && space) {
      event.preventDefault();
      show();
      return true;
    }
    return false;
  };

  return {
    open,
    /** For a list that opens by itself, such as when an answer arrives. */
    setOpen,
    show,
    close,
    active,
    setActive,
    listId,
    optionId,
    isBlocked,
    onChoose,
    handleKey,
    /** For the element around the field and the list. */
    rootProps: {
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      },
    },
    /** For the text field. */
    inputProps: {
      role: "combobox",
      autoComplete: "off",
      "aria-expanded": open,
      "aria-controls": open ? listId : undefined,
      "aria-autocomplete": "list",
      "aria-activedescendant": open && options[active] ? optionId(active) : undefined,
    } as const,
  };
}

interface ListboxProps<Option extends ListboxOption> {
  /** What `useListbox` returned. */
  listbox: ReturnType<typeof useListbox<Option>>;
  /** The same options as the hook got. */
  options: Option[];
  /** The name of the list for screen readers. */
  label: string;
  isSelected: (option: Option) => boolean;
  /** Draws a checkbox before each option. */
  multiple?: boolean;
  /** Shown below or in place of the options, such as "No results". Read out when it changes. */
  status?: React.ReactNode;
}

/** How many options are drawn at first, and how many more each time the end comes near. */
const PART = 100;

/** The list below the field. It is only drawn while open. */
export function Listbox<Option extends ListboxOption>(props: ListboxProps<Option>) {
  // Its own component, so that a list starts from the top each time it opens.
  return props.listbox.open ? <OpenListbox {...props} /> : null;
}

function OpenListbox<Option extends ListboxOption>({
  listbox,
  options,
  label,
  isSelected,
  multiple = false,
  status,
}: ListboxProps<Option>) {
  // A long list is drawn a part at a time, so that it opens at once.
  const [limit, setLimit] = React.useState(PART);
  const count = Math.min(options.length, Math.max(limit, listbox.active + 1 + PART / 2));
  return (
    <div
      // Keeps focus in the field while the list is clicked or scrolled.
      onMouseDown={(event) => event.preventDefault()}
      className="bg-popover text-popover-foreground border-border z-dropdown animate-in fade-in-0 slide-in-from-top-1 absolute top-full mt-1 w-full overflow-hidden rounded-lg border shadow-lg"
    >
      <ul
        id={listbox.listId}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        onScroll={(event) => {
          const list = event.currentTarget;
          if (
            count < options.length &&
            list.scrollHeight - list.scrollTop < 3 * list.clientHeight
          ) {
            setLimit(count + PART);
          }
        }}
        className={cn(
          "max-h-64 overflow-y-auto overscroll-contain p-1",
          options.length === 0 && "hidden"
        )}
      >
        {options.slice(0, count).map((option, index) => {
          const selected = isSelected(option);
          const blocked = listbox.isBlocked(option);
          return (
            <li
              key={option.value}
              id={listbox.optionId(index)}
              role="option"
              aria-selected={selected}
              aria-disabled={blocked || undefined}
              // Tells a screen reader how long the whole list is, also before all of it is drawn.
              aria-setsize={options.length}
              aria-posinset={index + 1}
              onClick={() => !blocked && listbox.onChoose(option)}
              onMouseMove={() => listbox.active !== index && !blocked && listbox.setActive(index)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm",
                index === listbox.active && ["bg-accent text-accent-foreground", highlight],
                blocked && "cursor-not-allowed opacity-50"
              )}
            >
              {multiple && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded border",
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-input"
                  )}
                >
                  {selected && <Check className="size-3" />}
                </span>
              )}
              {option.icon && (
                <span className="shrink-0" aria-hidden="true">
                  {option.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate", selected && "font-medium")}>
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-muted-foreground block truncate text-xs">
                    {option.description}
                  </span>
                )}
              </span>
              {selected && !multiple && (
                <Check className="text-primary size-4 shrink-0" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ul>
      <div role="status" className="text-muted-foreground text-sm not-empty:p-3">
        {status}
      </div>
    </div>
  );
}

/** Finds å when typing a, and é when typing e. */
export const plainText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** The options whose label or description has the search text in it. */
export function searchOptions<Option extends ListboxOption>(options: Option[], search: string) {
  const query = plainText(search.trim());
  if (!query) return options;
  return options.filter((option) =>
    plainText(`${option.label} ${option.description ?? ""}`).includes(query)
  );
}
