// Reads what there is to know about each component from its source: what it is for, its props with
// their comments and defaults, how to import it, an example from its stories, and whether it is beta.
//
//   node scripts/reference.mjs            writes dist/llms.txt (after `pnpm build`, for the sizes)
//   node scripts/reference.mjs --docs     also writes the reference page of the docs
//
// Nothing it writes is in git, so it cannot be out of date.
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { parseSync } from "oxc-parser";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const pkg = JSON.parse(read("package.json"));

// ─── Reading a file ───────────────────────────────────────────────────────────

function parse(file) {
  const source = read(file);
  const { program, comments } = parseSync(file, source);
  const text = (node) => source.slice(node.start, node.end);
  /** The doc comment right above a node, without its stars. */
  const doc = (node) => {
    const comment = comments.findLast(
      (item) =>
        item.type === "Block" &&
        item.value.startsWith("*") &&
        item.end <= node.start &&
        /^\s*(export\s+)?$/.test(source.slice(item.end, node.start))
    );
    if (!comment) return "";
    return comment.value
      .split("\n")
      .map((line) => line.replace(/^\s*\*+ ?/, "").trimEnd())
      .join("\n")
      .trim();
  };
  return { source, program, text, doc };
}

/** Declarations at the top of a file, whether exported in place or not. */
function declarations(program) {
  const found = [];
  for (const statement of program.body) {
    const node = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (!node) continue;
    // The comment is above `export`, when there is one.
    const outer = statement;
    if (node.type === "VariableDeclaration") {
      for (const item of node.declarations) {
        if (item.id.type === "Identifier")
          found.push({ name: item.id.name, node: item.init, outer });
      }
    } else if (node.id?.name) {
      found.push({ name: node.id.name, node, outer });
    }
  }
  return found;
}

/** The values a file exports, by the name the app uses, with the name they have in the file. */
function exportedNames(program) {
  const names = new Map();
  for (const statement of program.body) {
    if (statement.type !== "ExportNamedDeclaration") continue;
    if (statement.exportKind === "type") continue;
    for (const specifier of statement.specifiers ?? []) {
      // export { PaginationRoot as Pagination }
      if (specifier.exportKind !== "type") names.set(specifier.exported.name, specifier.local.name);
    }
    const node = statement.declaration;
    if (node?.type === "VariableDeclaration") {
      for (const item of node.declarations) names.set(item.id.name, item.id.name);
    } else if (node?.type === "FunctionDeclaration" || node?.type === "ClassDeclaration") {
      names.set(node.id.name, node.id.name);
    }
  }
  return names;
}

// ─── Types ────────────────────────────────────────────────────────────────────

const union = (keys) => keys.map((key) => JSON.stringify(key)).join(" | ");
const unwrap = (node) => {
  while (node && /^TS(As|Satisfies)Expression$/.test(node.type)) node = node.expression;
  return node;
};

/** Names for unions that are the same everywhere, so `Size` can stay `Size`. */
const SHARED_TYPES = {};
for (const file of fs
  .readdirSync(path.join(root, "src/lib"))
  .filter((name) => !name.includes(".test."))) {
  const { program, text } = parse(`src/lib/${file}`);
  const all = declarations(program);
  const values = new Map(all.map((item) => [item.name, unwrap(item.node)]));
  for (const { name, node } of all) {
    if (node?.type !== "TSTypeAliasDeclaration") continue;
    const written = text(node.typeAnnotation).replace(/\s+/g, " ").replace(/^\| /, "");
    // (typeof SIZE)[keyof typeof SIZE] and (typeof SPACING)[number]: the values of a constant.
    const [, constant] = /^\(typeof (\w+)\)\[(?:keyof typeof \w+|number)\]$/.exec(written) ?? [];
    const value = values.get(constant);
    if (value?.type === "ObjectExpression") {
      SHARED_TYPES[name] = union(value.properties.map((property) => property.value.value));
    } else if (value?.type === "ArrayExpression") {
      SHARED_TYPES[name] = union(value.elements.map((element) => element.value));
    } else if (node.typeAnnotation.type === "TSUnionType") {
      // keyof typeof NAMED_SIZES | (string & {})
      SHARED_TYPES[name] = written.replace(/keyof typeof (\w+)/g, (match, object) => {
        const keys = values.get(object)?.properties?.map((item) => item.key.name ?? item.key.value);
        return keys ? union(keys) : match;
      });
    }
  }
}
SHARED_TYPES.Responsive = 'one value, or one per screen width: `{ base: "sm", md: "lg" }`';

/** The keys of `const x = { … }`, also behind `as const` and `satisfies`. */
function objectKeys(node) {
  while (node && /^TS(As|Satisfies)Expression$/.test(node.type)) node = node.expression;
  if (node?.type !== "ObjectExpression") return undefined;
  return node.properties.map((property) => property.key?.name ?? property.key?.value);
}

/** Writes a type the way a person would: `keyof typeof toneClass` becomes its keys. */
function typeText(node, file) {
  const { text, locals } = file;
  if (node.type === "TSTypeOperator" && node.operator === "keyof") {
    const name = node.typeAnnotation.exprName?.name;
    const keys = objectKeys(locals.get(name)?.node);
    if (keys) return union(keys);
  }
  if (node.type === "TSTypeReference" && node.typeName.type === "Identifier") {
    const sibling = file.siblings?.[node.typeName.name];
    if (sibling && !node.typeArguments && sibling.length <= 90) return sibling;
    const local = locals.get(node.typeName.name)?.node;
    if (local?.type === "TSTypeAliasDeclaration" && !node.typeArguments) {
      const inner = local.typeAnnotation;
      // A local name for a short union says less than the union.
      if (inner.type === "TSUnionType" || inner.type === "TSTypeOperator") {
        const written = typeText(inner, file);
        if (written.length <= 90) return written;
      }
    }
  }
  return text(node).replace(/\s+/g, " ").replace(/^\| /, "");
}

/** The props a class-variance-authority call gives: `VariantProps<typeof buttonVariants>`. */
function variantProps(name, file) {
  const call = file.locals.get(name)?.node;
  if (call?.type !== "CallExpression") return [];
  const options = call.arguments[1];
  if (options?.type !== "ObjectExpression") return [];
  const find = (key) => options.properties.find((property) => property.key?.name === key)?.value;
  const defaults = find("defaultVariants");
  return (find("variants")?.properties ?? []).map((variant) => {
    const keys = objectKeys(variant.value) ?? [];
    const isFlag = keys.every((key) => key === "true" || key === "false");
    const byDefault = defaults?.properties?.find(
      (property) => property.key.name === variant.key.name
    );
    return {
      name: variant.key.name,
      type: isFlag ? "boolean" : union(keys),
      optional: true,
      default: byDefault ? file.text(byDefault.value) : undefined,
      description: "",
    };
  });
}

const ELEMENTS = {
  HTMLDivElement: "a div",
  HTMLButtonElement: "a button",
  HTMLInputElement: "an input",
  HTMLTextAreaElement: "a textarea",
  HTMLAnchorElement: "a link",
  HTMLSpanElement: "a span",
  HTMLUListElement: "a list",
  HTMLOListElement: "a list",
  HTMLLIElement: "a list item",
  HTMLElement: "an element",
  HTMLFormElement: "a form",
  HTMLHeadingElement: "a heading",
  HTMLParagraphElement: "a paragraph",
  HTMLDListElement: "a description list",
  HTMLImageElement: "an image",
  HTMLTableElement: "a table",
  HTMLTableSectionElement: "a table section",
  HTMLTableRowElement: "a table row",
  HTMLTableCellElement: "a table cell",
  HTMLTableCaptionElement: "a table caption",
  HTMLVideoElement: "a video",
  HTMLLabelElement: "a label",
  HTMLFieldSetElement: "a fieldset",
  HTMLLegendElement: "a legend",
  HTMLHRElement: "a line",
  HTMLPreElement: "a pre",
  HTMLQuoteElement: "a quote",
  SVGSVGElement: "an svg",
};

/** What a type builds on, in words: "the attributes of a button", "FieldProps". */
function inherited(node, file) {
  const written = file.text(node).replace(/\s+/g, " ");
  const html = /^(?:Omit<\s*)?React\.\w*(?:HTML)?Attributes<(\w+)>/.exec(written);
  if (html) return [`the attributes of ${ELEMENTS[html[1]] ?? html[1]}`];
  const tag = /^(?:Omit<\s*)?React\.ComponentProps(?:WithoutRef)?<"(\w+)">/.exec(written);
  if (tag) return [`the attributes of <${tag[1]}>`];
  const radix = /ComponentPropsWithoutRef<\s*typeof (\w+)(?:\.(\w+))?\s*>/.exec(written);
  if (radix) {
    // A component of ours in the same file, or a part from Radix.
    if (!radix[2] && file.locals.has(radix[1])) return [`the props of ${radix[1]}`];
    return [
      `the props of ${radix[2] ? `${radix[1].replace(/Primitive$/, "")}.${radix[2]}` : radix[1]} from Radix`,
    ];
  }
  const named = /^(?:Omit<\s*)?(\w+Props)\b/.exec(written);
  if (named) return [named[1]];
  return [];
}

/** The props written in a type, and what it builds on. */
const cleanDoc = (text) =>
  text
    .replace(/@\w+[^@]*/g, "")
    .replace(/\s+/g, " ")
    .trim();

function readType(node, file, depth = 0) {
  const props = [];
  const also = [];
  const visit = (type) => {
    if (!type) return;
    if (type.type === "TSInterfaceDeclaration") {
      for (const base of type.extends ?? []) visitBase(base, file.text(base));
      for (const member of type.body.body) if (member.type === "TSPropertySignature") add(member);
    } else if (type.type === "TSTypeLiteral") {
      for (const member of type.members) if (member.type === "TSPropertySignature") add(member);
    } else if (type.type === "TSIntersectionType") {
      type.types.forEach(visit);
    } else if (type.type === "TSParenthesizedType") {
      visit(type.typeAnnotation);
    } else if (type.type === "TSUnionType") {
      // Either one set of props or another: the first tells the most.
      visit(type.types[0]);
    } else {
      visitBase(type, file.text(type));
    }
  };
  const visitBase = (base, written) => {
    const variants = /VariantProps<typeof (\w+)>/.exec(written);
    if (variants) {
      const omitted = [
        ...(/,\s*((?:"[^"]+"\s*\|?\s*)+)>$/.exec(written)?.[1] ?? "").matchAll(/"([^"]+)"/g),
      ];
      const skip = new Set(omitted.map((match) => match[1]));
      props.push(...variantProps(variants[1], file).filter((prop) => !skip.has(prop.name)));
      return;
    }
    // A local type that only gathers others, such as `type HeaderProps = { … }`.
    const [, name] = /^(\w+)(<[^>]*>)?$/.exec(written.trim()) ?? [];
    const local = name && !file.propTypes.has(name) && file.locals.get(name)?.node;
    if (local?.type === "TSInterfaceDeclaration") return visit(local);
    if (local?.type === "TSTypeAliasDeclaration") return visit(local.typeAnnotation);
    // Props kept in a file beside the component, such as charts/frame.ts.
    const beside = name && !local && file.beside?.find((other) => other.locals.has(name));
    if (beside) {
      const inner = readType(beside.locals.get(name).node, beside, 1);
      props.push(...inner.props);
      also.push(...inner.also);
      return;
    }
    also.push(...inherited(base, file));
  };
  const add = (member) => {
    const description = file.doc(member);
    const deprecated = /@deprecated\s*([^@]*)/.exec(description);
    props.push({
      name: member.key.name ?? member.key.value,
      type: typeText(member.typeAnnotation.typeAnnotation, file),
      optional: member.optional,
      description: description
        .replace(/@\w+[^@]*/g, "")
        .replace(/\s+/g, " ")
        .trim(),
      deprecated: deprecated ? deprecated[1].replace(/\s+/g, " ").trim() || true : undefined,
    });
  };
  visit(node.type === "TSTypeAliasDeclaration" ? node.typeAnnotation : node);

  // The shape of what a prop takes, such as one option of a Select.
  const types = [];
  if (depth === 0) {
    const seen = new Set();
    const look = (written) => {
      for (const [name] of written.matchAll(/\b[A-Z]\w+\b/g)) {
        const local = file.locals.get(name)?.node;
        if (seen.has(name) || file.propTypes.has(name) || !local) continue;
        const isShape =
          local.type === "TSInterfaceDeclaration" ||
          (local.type === "TSTypeAliasDeclaration" &&
            /^TS(TypeLiteral|IntersectionType)$/.test(local.typeAnnotation.type));
        if (!isShape) continue;
        seen.add(name);
        const inner = readType(local, file, 1);
        if (inner.props.length === 0) continue;
        types.push({
          name,
          props: inner.props,
          description: cleanDoc(file.doc(file.locals.get(name).outer)),
        });
        inner.props.forEach((prop) => look(prop.type));
      }
    };
    props.forEach((prop) => look(prop.type));
  }
  return { props, also: [...new Set(also)], types };
}

/** The defaults in `({ size = "md", … }) =>`, by prop. */
function readDefaults(node, file) {
  const defaults = {};
  const pattern = node?.params?.[0];
  if (pattern?.type !== "ObjectPattern") return defaults;
  for (const property of pattern.properties) {
    if (property.value?.type !== "AssignmentPattern") continue;
    const written = file.text(property.value.right);
    // A default that is a message or a constant says nothing to a reader.
    if (/^(["'`\d-]|true$|false$|\[\]$)/.test(written)) defaults[property.key.name] = written;
  }
  return defaults;
}

// ─── Examples ─────────────────────────────────────────────────────────────────

function dedent(code) {
  const lines = code.split("\n");
  const indent = Math.min(
    ...lines
      .slice(1)
      .filter((line) => line.trim())
      .map((line) => /^ */.exec(line)[0].length)
  );
  return lines
    .map((line, index) => (index ? line.slice(Number.isFinite(indent) ? indent : 0) : line))
    .join("\n");
}

/** `<Banner icon={<Megaphone />}>Version 2 is here.</Banner>` from `args` of a story. */
function fromArgs(name, args, text) {
  const attributes = [];
  let children = "";
  for (const property of args.properties) {
    if (property.type !== "Property" || property.key.type !== "Identifier") return undefined;
    const key = property.key.name;
    const value = property.value;
    const written = text(value);
    if (key === "children") {
      children = value.type === "Literal" ? String(value.value) : `{${written}}`;
    } else if (value.type === "Literal" && typeof value.value === "string") {
      attributes.push(`${key}=${JSON.stringify(value.value)}`);
    } else if (value.type === "Literal" && value.value === true) {
      attributes.push(key);
    } else {
      attributes.push(`${key}={${dedent(written)}}`);
    }
  }
  const oneLine = `<${name}${attributes.map((attribute) => ` ${attribute}`).join("")}`;
  const open =
    oneLine.length <= 90 && !oneLine.includes("\n")
      ? oneLine
      : `<${name}\n${attributes.map((attribute) => `  ${attribute.replace(/\n/g, "\n  ")}`).join("\n")}\n`;
  if (!children) return `${open}${open.endsWith("\n") ? "" : " "}/>`;
  const whole = `${open}>${children}</${name}>`;
  return whole.length <= 90 && !whole.includes("\n")
    ? whole
    : `${open}>\n  ${children}\n</${name}>`;
}

/** `(args) => <Name {...args} />`, which is the story's args and nothing more. */
const isSpread = (render, name, text) =>
  render.type === "ArrowFunctionExpression" &&
  new RegExp(`^\\(?\\s*<${name} \\{\\.\\.\\.args\\} />\\s*\\)?$`).test(text(render.body));

/** The first story that is short and stands on its own. */
function readExample(folder, name) {
  const stories = fs
    .readdirSync(path.join(root, "src/components", folder))
    .find((entry) => entry.includes(".stories."));
  if (!stories) return undefined;
  const { program, text } = parse(`src/components/${folder}/${stories}`);
  const all = declarations(program);
  const meta = all.find((item) => item.name === "meta")?.node;
  const object = (node) => {
    while (node && /^TS(As|Satisfies)Expression$/.test(node.type)) node = node.expression;
    return node?.type === "ObjectExpression" ? node : undefined;
  };
  const property = (node, key) =>
    object(node)?.properties.find((item) => item.key?.name === key)?.value;
  const metaArgs = object(property(meta, "args"));

  for (const { name: story, node, outer } of all) {
    if (outer.type !== "ExportNamedDeclaration" || !object(node)) continue;
    if (/^(Playground|AllVariants|Sizes|Variants)$/.test(story)) continue;
    const render = property(node, "render") ?? property(meta, "render");
    let code;
    if (render?.type === "ArrowFunctionExpression" && render.params.length === 0) {
      if (render.body.type === "BlockStatement") continue; // It has state or helpers of its own.
      code = dedent(
        text(render.body)
          .replace(/^\(\s*\n?/, "")
          .replace(/\s*\)$/, "")
      );
      code = dedent(`\n${code}`).trim();
    } else if (!render || isSpread(render, name, text)) {
      const args = object(property(node, "args"));
      const merged = { properties: [...(metaArgs?.properties ?? []), ...(args?.properties ?? [])] };
      // Later ones win, as in Storybook.
      const seen = new Map(merged.properties.map((item) => [item.key?.name, item]));
      code = fromArgs(name, { properties: [...seen.values()] }, text);
    }
    if (!code || code.split("\n").length > 30) continue;
    // Data of the story file goes along. Its components and functions mean nothing outside it.
    const helpers = all.filter(
      (item) =>
        item.outer.type !== "ExportNamedDeclaration" &&
        !["meta", "Story"].includes(item.name) &&
        new RegExp(`\\b${item.name}\\b`).test(code)
    );
    const data = helpers.filter(
      (helper) =>
        /^(ArrayExpression|ObjectExpression)$/.test(
          object(helper.node)?.type ?? helper.node?.type
        ) &&
        text(helper.outer).split("\n").length <= 16 &&
        !/<[A-Z]/.test(text(helper.outer))
    );
    if (data.length !== helpers.length) continue;
    return [...data.map((helper) => dedent(text(helper.outer))), code].join("\n\n");
  }
  return undefined;
}

// ─── Components ───────────────────────────────────────────────────────────────

const rootIndex = read("src/index.ts");
const aiIndex = read("src/components/ai/index.ts");

function importPath(folder) {
  if (rootIndex.includes(`"./components/${folder}"`)) return pkg.name;
  if (aiIndex.includes(`"../${folder}"`)) return `${pkg.name}/ai`;
  return `${pkg.name}/${folder}`;
}

function readFolder(folder) {
  const directory = path.join(root, "src/components", folder);
  // What the folder gives an app is what its index.ts exports, file by file. `true` is all of it.
  const index = path.join(directory, "index.ts");
  if (!fs.existsSync(index)) return undefined;
  const wanted = new Map();
  for (const statement of parse(`src/components/${folder}/index.ts`).program.body) {
    const from = statement.source?.value;
    if (!from?.startsWith("./") || statement.exportKind === "type") continue;
    const entry = [".tsx", ".ts"]
      .map((end) => `${from.slice(2)}${end}`)
      .find((name) => fs.existsSync(path.join(directory, name)));
    if (!entry) continue;
    if (statement.type === "ExportAllDeclaration") {
      wanted.set(entry, true);
    } else if (statement.type === "ExportNamedDeclaration" && wanted.get(entry) !== true) {
      const names = statement.specifiers
        .filter((specifier) => specifier.exportKind !== "type")
        .map((specifier) => ({ name: specifier.exported.name, local: specifier.local.name }));
      wanted.set(entry, [...(wanted.get(entry) ?? []), ...names]);
    }
  }
  const files = [...wanted.keys()].sort((a, b) => a.length - b.length);
  if (files.length === 0) return undefined;

  // Unions kept in a file beside the component, such as tabs/variants.ts.
  const siblings = {};
  for (const entry of fs.readdirSync(directory)) {
    if (!/^[a-z].*\.ts$/.test(entry) || entry === "index.ts" || entry.includes(".test.")) continue;
    const { program, text } = parse(`src/components/${folder}/${entry}`);
    const all = new Map(declarations(program).map((item) => [item.name, item.node]));
    for (const [name, node] of all) {
      if (node?.type !== "TSTypeAliasDeclaration") continue;
      const inner = node.typeAnnotation;
      const keys =
        inner.type === "TSTypeOperator" && objectKeys(all.get(inner.typeAnnotation.exprName?.name));
      siblings[name] = keys ? union(keys) : text(inner).replace(/\s+/g, " ").replace(/^\| /, "");
    }
  }

  const beside = fs
    .readdirSync(directory)
    .filter((entry) => /\.tsx?$/.test(entry) && !/^index\.|\.(test|stories)\./.test(entry))
    .map((entry) => {
      const other = parse(`src/components/${folder}/${entry}`);
      other.name = entry;
      other.locals = new Map(declarations(other.program).map((item) => [item.name, item]));
      other.exported = exportedNames(other.program);
      other.propTypes = new Set();
      other.siblings = siblings;
      return other;
    });

  const components = [];
  for (const entry of files) {
    const file = parse(`src/components/${folder}/${entry}`);
    file.siblings = siblings;
    file.beside = beside.filter((other) => other.name !== entry);
    const all = declarations(file.program);
    file.locals = new Map(all.map((item) => [item.name, item]));
    file.exported = exportedNames(file.program);
    // The props of another component in the file are named, not written out again.
    file.propTypes = new Set(
      [...file.exported.keys()]
        .map((name) => `${name}Props`)
        .filter((name) => file.locals.has(name))
    );
    // Under the name the app imports: `export { PaginationRoot as Pagination }`, in the file or
    // in index.ts.
    const names =
      wanted.get(entry) === true
        ? [...file.exported].map(([name, local]) => ({ name, local }))
        : wanted.get(entry).map(({ name, local }) => ({
            name,
            local: file.exported.get(local) ?? local,
          }));

    for (const { name, local: localName } of names) {
      // Components and hooks. Not constants such as `buttonVariants`.
      const isHook = /^use[A-Z]/.test(name);
      if ((!/^[A-Z]/.test(name) || /^[A-Z0-9_]+$/.test(name)) && !isHook) continue;
      const item = file.locals.get(localName);
      if (!item?.node) continue;
      if (/^(ObjectExpression|ArrayExpression|Literal|TemplateLiteral)$/.test(item.node.type))
        continue;
      if (item.node.type.startsWith("TS")) continue;
      const propsItem = file.locals.get(`${name}Props`);
      const empty = { props: [], also: [], types: [] };
      let { props, also, types } = propsItem?.node ? readType(propsItem.node, file) : empty;
      // `type XProps = ComponentPropsWithoutRef<typeof X>` says nothing. The props are then in
      // the type of what the component takes.
      const own = item.node.params?.[0]?.typeAnnotation?.typeAnnotation;
      const pointsAtItself = also.includes(`the props of ${localName}`);
      if (!isHook && own && props.length === 0 && (pointsAtItself || !propsItem)) {
        const blocked = file.propTypes;
        file.propTypes = new Set();
        ({ props, also, types } = readType(own, file));
        file.propTypes = blocked;
      }
      if (item.node.type === "MemberExpression") {
        also.push(`the props of ${file.text(item.node).replace(/Primitive\./, ".")} from Radix`);
      } else if (item.node.type === "Identifier") {
        also.push(`the props of ${item.node.name}`); // export const Form = FormProvider
      }
      const comment = [item.outer, propsItem?.outer].map((node) => (node ? file.doc(node) : ""));
      const defaults = readDefaults(item.node, file);
      for (const prop of props) prop.default ??= defaults[prop.name];
      components.push({
        name,
        // Some are described on their props.
        isHook,
        beta: /@beta\s+([^\n@]+)/.exec(comment[0])?.[1].trim(),
        description: comment
          .map((text) =>
            text
              .replace(/@\w+[^@]*/g, "")
              .replace(/\s+/g, " ")
              .trim()
          )
          .find(Boolean),
        props: props.filter((prop) => prop.name !== "ref"),
        also,
        types,
      });
    }
  }
  if (components.length === 0) return undefined;
  // The one the folder is named after comes first.
  const main = folder.replaceAll("-", "").toLowerCase();
  components.sort((a, b) => (b.name.toLowerCase() === main) - (a.name.toLowerCase() === main));
  return {
    folder,
    name: components[0].name,
    from: importPath(folder),
    beta: components[0].beta,
    example: readExample(folder, components[0].name),
    components,
  };
}

/** min + gzip of what an app gets when it imports the folder, without React. Needs dist/. */
async function measure(entries) {
  const { build } = await import("rolldown");
  const heavy = /node_modules\/(@tiptap|leaflet|libphonenumber-js|driver\.js|recharts)\//;
  for (const entry of entries) {
    const file = path.join(root, "dist/components", entry.folder, "index.js");
    if (!fs.existsSync(file)) continue;
    try {
      const { output } = await build({
        input: file,
        platform: "browser",
        external: [/^react($|\/)/, /^react-dom($|\/)/, heavy],
        transform: { define: { "process.env.NODE_ENV": '"production"' } },
        output: { minify: true },
        write: false,
        logLevel: "silent",
      });
      entry.size = Math.round(gzipSync(output[0].code).length / 100) / 10;
    } catch {
      // A library the app installs itself is missing here. The size is then left out.
    }
  }
}

export async function readReference({ sizes = true } = {}) {
  const folders = fs
    .readdirSync(path.join(root, "src/components"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const entries = folders.map(readFolder).filter(Boolean);
  if (sizes) await measure(entries);
  return entries;
}

// ─── Writing ──────────────────────────────────────────────────────────────────

const propLine = (prop) =>
  `- \`${prop.name}${prop.optional ? "?" : ""}: ${prop.type}\`` +
  (prop.default ? `, default \`${prop.default}\`` : "") +
  (prop.deprecated
    ? ` (deprecated${prop.deprecated === true ? "" : `: ${prop.deprecated}`})`
    : "") +
  (prop.description ? `. ${prop.description}` : "");

function section(entry, heading) {
  const lines = [`${heading} ${entry.name}`, ""];
  const [main, ...parts] = entry.components;
  if (main.description) lines.push(main.description, "");
  const names = entry.components.map((component) => component.name);
  const list = names.length > 4 ? `\n  ${names.join(",\n  ")},\n` : ` ${names.join(", ")} `;
  lines.push("```tsx", `import {${list}} from "${entry.from}";`, "```", "");
  const facts = [entry.beta ? `Beta: ${entry.beta.replace(/\.$/, "")}` : "Stable"];
  if (entry.size !== undefined)
    facts.push(`${entry.size.toFixed(1)} kB when it is all an app uses`);
  lines.push(`${facts.join(". ")}.`, "");
  const write = (component) => {
    if (component.props.length === 0 && component.also.length === 0) return;
    for (const prop of component.props) lines.push(propLine(prop));
    if (component.also.length) {
      lines.push(
        `- ${component.props.length ? "Also" : "Takes"} ${component.also.join(", and ")}.`
      );
    }
    lines.push("");
  };
  const written = new Set();
  const writeTypes = (component) => {
    for (const type of component.types ?? []) {
      if (written.has(type.name)) continue;
      written.add(type.name);
      lines.push(`**${type.name}** (a type)${type.description ? `: ${type.description}` : ""}`, "");
      for (const prop of type.props) lines.push(propLine(prop));
      lines.push("");
    }
  };
  write(main);
  writeTypes(main);
  for (const part of parts) {
    if (part.props.length === 0 && !part.description && !part.beta) continue;
    const beta = part.beta && part.beta !== main.beta ? ` Beta: ${part.beta}` : "";
    lines.push(`**${part.name}**${part.description ? `: ${part.description}` : ""}${beta}`, "");
    write(part);
    writeTypes(part);
  }
  if (entry.example) lines.push("```tsx", entry.example, "```", "");
  return lines.join("\n");
}

/** The shared types that some prop uses, and the props that many components take. */
function sharedTypes(entries) {
  const used = new Set();
  for (const entry of entries) {
    for (const component of entry.components) {
      const props = [...component.props, ...(component.types ?? []).flatMap((type) => type.props)];
      for (const prop of props) {
        for (const [name] of prop.type.matchAll(/\b[A-Z]\w+\b/g)) used.add(name);
      }
    }
  }
  const lines = Object.entries(SHARED_TYPES)
    .filter(([name]) => used.has(name))
    .map(([name, value]) => `- \`${name}\`: ${value.startsWith('"') ? `\`${value}\`` : value}`);

  const shared = (title, file, names) => {
    const parsed = parse(file);
    const all = declarations(parsed.program);
    parsed.locals = new Map(all.map((item) => [item.name, item]));
    parsed.exported = new Map();
    parsed.propTypes = new Set();
    const props = names.flatMap((name) => readType(parsed.locals.get(name).node, parsed, 1).props);
    lines.push("", `**${title}**`, "", ...props.map(propLine));
  };
  shared("FieldProps: every form control takes these", "src/components/field/Field.tsx", [
    "FieldProps",
  ]);
  shared(
    "LayoutProps: Box, Stack, Grid, Paper and Container take these",
    "src/lib/style-props.ts",
    ["LayoutProps"]
  );
  return lines.join("\n");
}

export function llmsText(entries) {
  return [
    `# ${pkg.name} ${pkg.version}`,
    "",
    `> ${pkg.description}`,
    "",
    "Every component, with its props, read from the source of this version. Guides for building a",
    "page, choosing a component and upgrading are in the docs.",
    "",
    "```tsx",
    `import "${pkg.name}/styles";`,
    `import { YetricProvider } from "${pkg.name}";`,
    "```",
    "",
    "A component is stable unless it says beta. The props of a beta component may change in any",
    "release before 1.0. Sizes are minified and compressed, without React. Components share code,",
    "so two of them cost less than their sizes added up.",
    "",
    "## Types and props used by many components",
    "",
    sharedTypes(entries),
    "",
    "## Components",
    "",
    ...entries.map((entry) => section(entry, "###")),
  ].join("\n");
}

/** One row for each reason, with everything that shares it: components, their parts and hooks. */
function betaRows(entries) {
  const reasons = new Map();
  const add = (name, why) => {
    const reason = why.replace(/\.$/, "");
    reasons.set(reason, [...(reasons.get(reason) ?? []), name]);
  };
  for (const entry of entries) {
    for (const component of entry.components)
      if (component.beta) add(component.name, component.beta);
  }
  for (const hook of betaHooks()) add(hook.name, hook.beta);
  return [...reasons].map(
    ([reason, names]) => `| ${names.map((name) => `\`${name}\``).join(", ")} | ${reason} |`
  );
}

/** Hooks in src/hooks with `@beta` in their comment. */
function betaHooks() {
  const hooks = [];
  for (const entry of fs.readdirSync(path.join(root, "src/hooks"))) {
    if (!/^use.*\.tsx?$/.test(entry) || entry.includes(".test.")) continue;
    const file = parse(`src/hooks/${entry}`);
    for (const { name, outer } of declarations(file.program)) {
      const beta = /@beta\s+([^\n@]+)/.exec(file.doc(outer))?.[1].trim();
      if (beta) hooks.push({ name, beta });
    }
  }
  return hooks;
}

const escape = (text) => text.replace(/([{}<>])/g, "\\$1");

/** The same content as a page for the docs. Outside code, MDX reads braces and tags as code. */
export function docsPage(entries) {
  const body = entries
    .map((entry) => section(entry, "##"))
    .join("\n")
    .split(/(```[\s\S]*?```|`[^`\n]+`)/)
    .map((part, index) => (index % 2 ? part : escape(part)))
    .join("");
  return [
    "---",
    "title: Every component",
    "description: Props, import paths, sizes and examples, read from the source.",
    "---",
    "",
    `This page is made from the source of version ${pkg.version}. The same text is in the package, as \`llms.txt\`, for agents that build with it.`,
    "",
    "Sizes are minified and compressed, without React. Components share code, so two of them cost less than their sizes added up.",
    "",
    "## Beta",
    "",
    "A component is stable unless it is listed here. A beta component works and is tested, but its props may change in any release before 1.0, and in a minor release after that. Changes are in the upgrade guides.",
    "",
    "| Beta | Why |",
    "| --- | --- |",
    ...betaRows(entries),
    "",
    "## Types and props used by many components",
    "",
    sharedTypes(entries),
    "",
    body,
  ].join("\n");
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const hasDist = fs.existsSync(path.join(root, "dist/components"));
  const entries = await readReference({ sizes: hasDist });
  if (hasDist) fs.writeFileSync(path.join(root, "dist/llms.txt"), llmsText(entries));
  if (process.argv.includes("--docs")) {
    fs.writeFileSync(
      path.join(root, "docs/src/content/docs/components/all.mdx"),
      docsPage(entries)
    );
  }
  const sized = entries.filter((entry) => entry.size !== undefined).length;
  console.log(`Reference: ${entries.length} components, ${sized} with a size`);
}
