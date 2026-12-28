import { beforeAll, describe, expect, it } from "vitest";

interface Prop {
  name: string;
  type: string;
  optional: boolean;
  default?: string;
  description: string;
  deprecated?: string | true;
}
interface Entry {
  folder: string;
  name: string;
  from: string;
  beta?: string;
  example?: string;
  components: { name: string; description?: string; props: Prop[]; also: string[] }[];
}

// The reference in the docs and dist/llms.txt are made from the source by scripts/reference.mjs.
let entries: Entry[];
let llmsText: (entries: Entry[]) => string;
let docsPage: (entries: Entry[]) => string;
beforeAll(async () => {
  const script = (await import("../../scripts/reference.mjs" as string)) as {
    readReference: (options: { sizes: boolean }) => Promise<Entry[]>;
    llmsText: typeof llmsText;
    docsPage: typeof docsPage;
  };
  entries = await script.readReference({ sizes: false });
  llmsText = script.llmsText;
  docsPage = script.docsPage;
});

const find = (name: string) => entries.find((entry) => entry.name === name)!;
const prop = (name: string, propName: string) =>
  find(name).components[0].props.find((item) => item.name === propName)!;

describe("the reference", () => {
  it("has every component, each with a line that says what it is for", () => {
    expect(entries.length).toBeGreaterThan(100);
    const without = entries.filter((entry) => !entry.components[0].description);
    // Write it as a comment above the component: /** A text field of one line. */
    expect(without.map((entry) => entry.name)).toEqual([]);
  });

  it("reads props with their comments and defaults", () => {
    expect(prop("Banner", "variant")).toMatchObject({
      type: '"primary" | "neutral" | "info" | "success" | "warning" | "destructive"',
      optional: true,
      default: '"primary"',
    });
    expect(prop("Banner", "action").description).toBe("A link or button after the text.");
    expect(find("Banner").components[0].also).toEqual(["the attributes of a div"]);
  });

  it("reads the variants of a component as props", () => {
    expect(prop("Button", "size")).toMatchObject({
      type: '"xs" | "sm" | "md" | "lg" | "xl" | "icon"',
      default: '"md"',
    });
  });

  it("marks what is deprecated", () => {
    expect(prop("Select", "onValueChange").deprecated).toBe("Use `onChange`.");
  });

  it("knows where each one is imported from", () => {
    expect(find("Button").from).toBe("@yetric/ui");
    expect(find("AIChat").from).toBe("@yetric/ui/ai");
    expect(find("RichTextEditor").from).toBe("@yetric/ui/rich-text-editor");
  });

  it("names a part by what the app imports", () => {
    expect(find("Pagination").components.map((component) => component.name)).toContain(
      "PaginationLink"
    );
  });

  it("reads beta, with the reason, from the comment of the component", () => {
    expect(find("AIChat").beta).toBe("Chat is still finding its shape.");
    expect(find("Button").beta).toBeUndefined();
  });

  it("has only what the folder exports, under the names an app imports", () => {
    const names = (name: string) => find(name).components.map((component) => component.name);
    // Plot.tsx and MapViewInner.tsx are for the library itself.
    expect(names("BarChart")).toEqual(["BarChart", "PieChart", "LineChart", "AreaChart"]);
    expect(names("MapView")).toEqual(["MapView"]);
    expect(names("ConfirmDialog")).toEqual(["ConfirmDialog", "ConfirmProvider", "useConfirm"]);
    expect(names("Form")).toContain("FormField");
    expect(entries.map((entry) => entry.name)).toEqual(
      expect.arrayContaining(["TagsInput", "AIChat", "AIMessage"])
    );
  });

  it("reads the props a component takes when its props type only points at itself", () => {
    expect(find("Accordion").components[0].props.map((item) => item.name)).toEqual(
      expect.arrayContaining(["variant", "chevronPosition"])
    );
    expect(prop("Breadcrumb", "separator")).toBeDefined();
  });

  it("follows props into a file beside the component", () => {
    expect(prop("BarChart", "data")).toBeDefined();
  });

  it("lists every beta export, also parts and hooks", () => {
    const page = docsPage(entries);
    const beta = page.slice(page.indexOf("## Beta"), page.indexOf("## Types"));
    for (const name of ["LoginForm", "SignupForm", "useChat", "AIChat", "PhoneInput"]) {
      expect(beta).toContain(`\`${name}\``);
    }
    expect(beta).not.toContain("`Button`");
  });

  it("takes an example from the stories", () => {
    expect(find("Button").example).toBe("<Button>Save</Button>");
  });

  it("writes it all as one text", () => {
    const text = llmsText(entries);
    expect(text).toContain("### Button");
    expect(text).toContain('import { Button } from "@yetric/ui";');
    expect(text).toContain("**FieldProps: every form control takes these**");
    // A value that was missing when the text was put together.
    expect(text).not.toMatch(/\[object|: undefined`|default `undefined`|^undefined$/m);
  });
});
