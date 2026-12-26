import * as React from "react";
import { AppLink } from "./link";

// ── Inline parser ────────────────────────────────────────────────────────────

const inline =
  /(`[^`]+`|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s<>()]+[^\s<>().,:;!?]|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|(?<![\p{L}\p{N}])_[^_]+_(?![\p{L}\p{N}])|~~[^~]+~~)/gu;

/** Only links that go somewhere. Text from a model must not be able to run code. */
const isSafeUrl = (url: string) => /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url);

function link(key: number, href: string, children: React.ReactNode) {
  if (!isSafeUrl(href)) return children;
  const isExternal = /^https?:/i.test(href);
  return (
    <AppLink
      key={key}
      href={href}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
      className="focus-ring rounded-sm font-medium wrap-anywhere underline underline-offset-2"
    >
      {children}
    </AppLink>
  );
}

/** `inLink` is for the text of a link, which cannot hold another link. */
function parseInline(text: string, inLink = false): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(inline)) {
    const token = match[0];
    const key = match.index;
    if (key > last) nodes.push(text.slice(last, key));

    if (token.startsWith("`")) {
      nodes.push(
        <code key={key} className="bg-foreground/8 rounded px-1 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (inLink && /^(\[|http)/.test(token)) {
      nodes.push(token);
    } else if (token.startsWith("[")) {
      const split = token.lastIndexOf("](");
      nodes.push(link(key, token.slice(split + 2, -1), parseInline(token.slice(1, split), true)));
    } else if (token.startsWith("http")) {
      nodes.push(link(key, token, token));
    } else if (token.startsWith("***")) {
      nodes.push(
        <strong key={key}>
          <em>{token.slice(3, -3)}</em>
        </strong>
      );
    } else if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{parseInline(token.slice(2, -2), inLink)}</strong>);
    } else if (token.startsWith("~~")) {
      nodes.push(<del key={key}>{token.slice(2, -2)}</del>);
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = key + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

// ── Block parser ─────────────────────────────────────────────────────────────

const isBullet = (line = "") => /^\s*[-*+]\s/.test(line);
const isNumber = (line = "") => /^\s*\d+[.)]\s/.test(line);
const indentOf = (line: string) => line.length - line.trimStart().length;
const isTableStart = (lines: string[], i: number) =>
  lines[i].includes("|") &&
  /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1] ?? "");
/** `\|` is a pipe inside a cell. */
const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));

/** One list and the lists inside it. */
function parseList(lines: string[], start: number): [React.ReactNode, number] {
  const indent = indentOf(lines[start]);
  const ordered = isNumber(lines[start]);
  const items: { text: string; children: React.ReactNode[] }[] = [];
  let i = start;
  while (i < lines.length && (isBullet(lines[i]) || isNumber(lines[i]))) {
    const depth = indentOf(lines[i]);
    if (depth < indent) break;
    if (depth >= indent + 2 && items.length > 0) {
      const [nested, next] = parseList(lines, i);
      items[items.length - 1].children.push(nested);
      i = next;
      continue;
    }
    if (isNumber(lines[i]) !== ordered) break;
    items.push({ text: lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, ""), children: [] });
    i++;
  }
  const List = ordered ? "ol" : "ul";
  return [
    <List
      key={start}
      start={ordered ? Number(/\d+/.exec(lines[start])?.[0]) : undefined}
      className={`my-2 space-y-1 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}
    >
      {items.map((item, index) => (
        <li key={index}>
          {parseInline(item.text)}
          {item.children}
        </li>
      ))}
    </List>,
    i,
  ];
}

/** The parts of Markdown that language models use: no raw HTML, and no links that run code. */
export function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = i;

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) code.push(lines[i++]);
      i++;
      elements.push(
        <pre
          key={key}
          tabIndex={0}
          aria-label={lang || undefined}
          role={lang ? "group" : undefined}
          className="bg-foreground/6 focus-ring my-3 overflow-x-auto rounded-lg p-4 font-mono text-[0.85em] leading-relaxed"
        >
          {lang && <div className="text-muted-foreground mb-2 text-xs">{lang}</div>}
          <code>{code.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)/.exec(line);
    if (heading) {
      const level = Math.min(heading[1].length, 3);
      const className =
        level === 1
          ? "text-xl font-bold mt-4 mb-2"
          : level === 2
            ? "text-lg font-semibold mt-3 mb-1.5"
            : "text-base font-semibold mt-2 mb-1";
      elements.push(React.createElement(`h${level}`, { key, className }, parseInline(heading[2])));
      i++;
      continue;
    }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      elements.push(<hr key={key} className="border-border my-4" />);
      i++;
      continue;
    }

    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith(">"))
        quote.push(lines[i++].replace(/^>\s?/, ""));
      elements.push(
        <blockquote key={key} className="border-foreground/20 my-2 border-l-2 pl-3 italic">
          {parseInline(quote.join(" "))}
        </blockquote>
      );
      continue;
    }

    if (isTableStart(lines, i)) {
      const head = cellsOf(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|")) rows.push(cellsOf(lines[i++]));
      elements.push(
        <div key={key} className="my-3 overflow-x-auto">
          <table className="w-full border-collapse text-left tabular-nums">
            <thead>
              <tr className="border-foreground/20 border-b">
                {head.map((cell, index) => (
                  <th key={index} scope="col" className="px-2 py-1.5 font-semibold">
                    {parseInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-foreground/10 border-b last:border-0">
                  {head.map((_, index) => (
                    <td key={index} className="px-2 py-1.5 align-top">
                      {parseInline(row[index] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (isBullet(line) || isNumber(line)) {
      const [list, next] = parseList(lines, i);
      elements.push(list);
      i = next;
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    // Paragraph: the lines until something else starts. The first always belongs to it.
    const paragraph = [lines[i++]];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^\s*```|^#{1,6}\s|^>/.test(lines[i]) &&
      !isBullet(lines[i]) &&
      !isNumber(lines[i]) &&
      !isTableStart(lines, i)
    ) {
      paragraph.push(lines[i++]);
    }
    elements.push(
      <p key={key} className="my-1.5 leading-relaxed whitespace-pre-line">
        {parseInline(paragraph.join("\n"))}
      </p>
    );
  }

  return <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{elements}</div>;
}
