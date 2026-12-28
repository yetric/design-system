"use client";

import * as React from "react";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react";

import { cn } from "../../lib/cn";
import { Field, getFieldIds, type FieldProps } from "../field/Field";
import { useMessages } from "../../lib/messages";
import { Button } from "../button/Button";
import { Input } from "../input/Input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/Popover";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "../toolbar/Toolbar";

export interface RichTextEditorProps extends FieldProps {
  id?: string;
  /** Sends the HTML with a form. */
  name?: string;
  /** The element around the toolbar and the text. Focusing it focuses the text. */
  ref?: React.Ref<HTMLDivElement>;
  value?: string;
  /** The first HTML, when the editor keeps track of its own text. */
  defaultValue?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  toolbar?: boolean;
  minHeight?: number;
  /** Name for screen readers. Defaults to "Text editor". */
  "aria-label"?: string;
}

/** Turns "example.com" into an address, and refuses what could run code. */
function toUrl(text: string) {
  const value = text.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value)) return value;
  if (/^[^\s:/]+\.[^\s]{2,}$/.test(value)) return `https://${value}`;
  return undefined;
}

function LinkControl({
  editor,
  active,
  disabled,
}: {
  editor: Editor;
  active: boolean;
  disabled: boolean;
}) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const [address, setAddress] = React.useState("");
  const [isWrong, setIsWrong] = React.useState(false);

  const save = () => {
    const href = toUrl(address);
    if (!href) return setIsWrong(true);
    setOpen(false);
    const chain = editor.chain().focus().extendMarkRange("link");
    // Nothing selected: write the address itself.
    if (editor.state.selection.empty && !active) {
      chain
        .insertContent({
          type: "text",
          text: address.trim(),
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    } else chain.setLink({ href }).run();
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setIsWrong(false);
        if (next) setAddress((editor.getAttributes("link").href as string | undefined) ?? "");
      }}
    >
      <PopoverTrigger asChild>
        <ToolbarButton
          type="button"
          aria-label={messages.link}
          title={messages.link}
          data-active={active || undefined}
          className={buttonClass}
          disabled={disabled}
        >
          <LinkIcon aria-hidden="true" />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverContent
        aria-label={messages.link}
        align="start"
        className="w-80 max-w-[calc(100vw-2rem)]"
      >
        <form
          className="space-y-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation(); // The editor is often inside a form.
            save();
          }}
        >
          <Input
            label={messages.linkAddress}
            type="url"
            size="sm"
            autoFocus
            placeholder="https://"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            error={isWrong ? messages.linkInvalid : undefined}
          />
          <div className="flex justify-end gap-2">
            {active && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                }}
              >
                {messages.removeLink}
              </Button>
            )}
            <Button type="submit" size="sm">
              {messages.save}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

const buttonClass =
  "size-8 [&_svg]:size-4 aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground data-[active]:bg-primary-soft data-[active]:text-primary-soft-foreground";

/** One tab stop. The arrow keys move between the buttons. */
function Controls({ editor, disabled }: { editor: Editor; disabled: boolean }) {
  const messages = useMessages();
  // Follows the cursor, so the buttons always show what it stands in.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      heading1: current.isActive("heading", { level: 1 }),
      heading2: current.isActive("heading", { level: 2 }),
      heading3: current.isActive("heading", { level: 3 }),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      canBold: current.can().toggleBold(),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const button = (
    label: string,
    icon: React.ReactNode,
    run: () => void,
    { pressed, enabled = true }: { pressed?: boolean; enabled?: boolean } = {}
  ) => (
    <ToolbarButton
      key={label}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled || !enabled}
      onClick={run}
      className={buttonClass}
    >
      {icon}
    </ToolbarButton>
  );
  const chain = () => editor.chain().focus();
  // Text in a code block has no formatting.
  const mark = (pressed: boolean) => ({ pressed, enabled: state.canBold });

  return (
    <Toolbar
      aria-label={messages.textFormatting}
      className="border-border h-auto min-h-10 flex-wrap rounded-none border-0 border-b bg-transparent p-1"
    >
      {button(messages.bold, <Bold />, () => chain().toggleBold().run(), mark(state.bold))}
      {button(messages.italic, <Italic />, () => chain().toggleItalic().run(), mark(state.italic))}
      {button(
        messages.strikethrough,
        <Strikethrough />,
        () => chain().toggleStrike().run(),
        mark(state.strike)
      )}
      <LinkControl editor={editor} active={state.link} disabled={disabled} />
      <ToolbarSeparator />
      {button(messages.heading(1), <Heading1 />, () => chain().toggleHeading({ level: 1 }).run(), {
        pressed: state.heading1,
      })}
      {button(messages.heading(2), <Heading2 />, () => chain().toggleHeading({ level: 2 }).run(), {
        pressed: state.heading2,
      })}
      {button(messages.heading(3), <Heading3 />, () => chain().toggleHeading({ level: 3 }).run(), {
        pressed: state.heading3,
      })}
      <ToolbarSeparator />
      {button(messages.bulletList, <List />, () => chain().toggleBulletList().run(), {
        pressed: state.bulletList,
      })}
      {button(messages.numberedList, <ListOrdered />, () => chain().toggleOrderedList().run(), {
        pressed: state.orderedList,
      })}
      {button(messages.quote, <Quote />, () => chain().toggleBlockquote().run(), {
        pressed: state.blockquote,
      })}
      {button(messages.codeBlock, <Code2 />, () => chain().toggleCodeBlock().run(), {
        pressed: state.codeBlock,
      })}
      <ToolbarSeparator />
      {button(messages.undo, <Undo2 />, () => chain().undo().run(), { enabled: state.canUndo })}
      {button(messages.redo, <Redo2 />, () => chain().redo().run(), { enabled: state.canRedo })}
    </Toolbar>
  );
}

/**
 * A field for text with headings, lists, bold and links. Needs Tiptap.
 *
 * @beta Follows the library it is built on.
 */
export function RichTextEditor({
  value,
  defaultValue,
  onChange,
  placeholder: placeholderProp,
  disabled = false,
  className,
  toolbar = true,
  minHeight = 200,
  "aria-label": ariaLabel,
  label,
  helpText,
  controlClassName,
  error,
  required,
  id: idProp,
  name,
  ref,
}: RichTextEditorProps) {
  const messages = useMessages();
  const placeholder = placeholderProp ?? messages.startWriting;
  const ownId = React.useId();
  const id = idProp ?? ownId;
  const ids = getFieldIds(id, { label, helpText, error });
  const [html, setHtml] = React.useState(value ?? defaultValue ?? "");
  // The editor is set up once, so its attributes are kept as text and updated in an effect.
  const attributes = React.useMemo(() => {
    const all: Record<string, string | undefined> = {
      id,
      "aria-label": ids.labelId ? undefined : (ariaLabel ?? messages.textEditor),
      "aria-labelledby": ids.labelId,
      "aria-describedby": ids.describedBy,
      "aria-invalid": error ? "true" : undefined,
      "aria-required": required ? "true" : undefined,
      "aria-multiline": "true",
      "aria-disabled": String(disabled),
      class: cn(
        "ProseMirror min-h-full p-4 text-sm text-foreground outline-none",
        disabled && "cursor-not-allowed opacity-50"
      ),
    };
    return Object.fromEntries(
      Object.entries(all).filter((entry): entry is [string, string] => entry[1] !== undefined)
    );
  }, [id, ids.labelId, ids.describedBy, ariaLabel, messages.textEditor, error, required, disabled]);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: false,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value ?? defaultValue ?? "",
    editable: !disabled,
    onUpdate: ({ editor: currentEditor }) => {
      setHtml(currentEditor.getHTML());
      onChange?.(currentEditor.getHTML());
    },
    editorProps: { attributes },
  });

  React.useEffect(() => {
    editor?.setOptions({ editorProps: { attributes } });
  }, [editor, attributes]);

  React.useEffect(() => {
    if (!editor) {
      return;
    }

    editor.setEditable(!disabled);
  }, [disabled, editor]);

  React.useEffect(() => {
    if (!editor || value === undefined) {
      return;
    }

    const currentHtml = editor.getHTML();
    if (currentHtml !== value) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <Field
      as="group"
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      className={className}
      controlClassName={controlClassName}
    >
      {(_, { className: controlClass }) => (
        <div
          ref={ref}
          // Focusing the frame focuses the text, not the first button of the toolbar.
          tabIndex={-1}
          onFocus={(event) => {
            if (event.target !== event.currentTarget) return;
            event.currentTarget.querySelector<HTMLElement>('[contenteditable="true"]')?.focus();
          }}
          className={cn(
            "yetric-rich-text-editor bg-card rounded-control outline-ring border has-[.ProseMirror:focus-visible]:outline-2 has-[.ProseMirror:focus-visible]:outline-offset-2",
            error ? "border-destructive" : "border-input",
            controlClass
          )}
        >
          <style>{`
        .yetric-rich-text-editor .ProseMirror p.is-editor-empty:first-child::before {
          color: hsl(var(--muted-foreground));
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .yetric-rich-text-editor .ProseMirror a {
          color: hsl(var(--primary));
          text-decoration: underline;
        }

        .yetric-rich-text-editor .ProseMirror > * + * { margin-top: 0.75em; }
        .yetric-rich-text-editor .ProseMirror :is(h1, h2, h3) {
          font-family: var(--font-heading);
          font-weight: 600;
          line-height: 1.25;
        }
        .yetric-rich-text-editor .ProseMirror h1 { font-size: 1.5rem; }
        .yetric-rich-text-editor .ProseMirror h2 { font-size: 1.25rem; }
        .yetric-rich-text-editor .ProseMirror h3 { font-size: 1.0625rem; }
        .yetric-rich-text-editor .ProseMirror :is(ul, ol) { padding-left: 1.25rem; }
        .yetric-rich-text-editor .ProseMirror ul { list-style: disc; }
        .yetric-rich-text-editor .ProseMirror ol { list-style: decimal; }
        .yetric-rich-text-editor .ProseMirror blockquote {
          border-left: 2px solid hsl(var(--border));
          margin: 0;
          padding-left: 1rem;
        }

        .yetric-rich-text-editor .ProseMirror pre {
          background: hsl(var(--muted));
          border-radius: var(--radius);
          padding: 0.75rem 1rem;
        }
      `}</style>
          {toolbar && editor && <Controls editor={editor} disabled={disabled} />}
          <EditorContent
            editor={editor}
            className="[&_.ProseMirror]:min-h-[var(--rich-text-editor-min-height)]"
            style={{ ["--rich-text-editor-min-height" as string]: `${minHeight}px` }}
          />
          {name && !disabled && <input type="hidden" name={name} value={value ?? html} />}
        </div>
      )}
    </Field>
  );
}
