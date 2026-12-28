import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Grid } from "./Grid";
import { Box } from "../box/Box";
import { Text } from "../text/Text";

const meta = {
  title: "Layout/Grid",
  component: Grid,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    cols: { control: { type: "number", min: 1, max: 12 } },
    gap: { control: "select", options: ["none", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"] },
    align: { control: "select", options: ["start", "center", "end", "stretch"] },
    justify: { control: "select", options: ["start", "center", "end", "stretch"] },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

const Cell = ({ label }: { label: string }) => (
  <Box p="sm" radius="md" style={{ background: "hsl(var(--muted))", textAlign: "center" }}>
    <Text size="body-sm" color="muted">
      {label}
    </Text>
  </Box>
);

export const Responsive: Story = {
  name: "Responsive (1 → 2 → 4 cols)",
  render: () => (
    <Grid cols={{ base: 1, md: 2, lg: 4 }} gap="md">
      {Array.from({ length: 8 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const FitToSpace: Story = {
  name: "As many as fit (minItemWidth)",
  render: () => (
    <Grid minItemWidth="12rem">
      {Array.from({ length: 6 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const TwoColumns: Story = {
  args: { cols: 2, gap: "md" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 4 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const ThreeColumns: Story = {
  args: { cols: 3, gap: "md" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 6 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const FourColumns: Story = {
  args: { cols: 4, gap: "md" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: 8 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const AsymmetricGap: Story = {
  name: "Asymmetric gap (gapX / gapY)",
  render: () => (
    <Grid cols={3} gapX="xl" gapY="xs">
      {Array.from({ length: 6 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

export const AlignStart: Story = {
  name: "Align items — start",
  render: () => (
    <Grid cols={3} gap="md" align="start">
      <Box p="sm" radius="md" style={{ background: "hsl(var(--muted))", height: 80 }}>
        <Text size="body-sm" color="muted">
          Tall
        </Text>
      </Box>
      <Cell label="Short" />
      <Cell label="Short" />
    </Grid>
  ),
};

export const Playground: Story = {
  args: { cols: 3, gap: "md" },
  render: (args) => (
    <Grid {...args}>
      {Array.from({ length: typeof args.cols === "number" ? args.cols : 3 }, (_, i) => (
        <Cell key={i} label={`Item ${i + 1}`} />
      ))}
    </Grid>
  ),
};

/**
 * `follow="container"` measures the breakpoints on the room the grid has. The same grid is one
 * column in a narrow sidebar and two in the wide part, on the same screen.
 */
export const FollowContainer: Story = {
  render: () => (
    <div className="flex gap-6">
      <div className="w-64 shrink-0" data-testid="narrow">
        <Grid follow="container" cols={{ base: 1, sm: 2 }} gap="sm">
          <Cell label="Item 1" />
          <Cell label="Item 2" />
        </Grid>
      </div>
      <div className="w-[44rem] shrink-0" data-testid="wide">
        <Grid
          follow="container"
          cols={{ base: 1, sm: 2 }}
          gap={{ base: "sm", sm: "lg" }}
          gapY="2xs"
          mx="md"
        >
          <Cell label="Item 1" />
          <Cell label="Item 2" />
          <Cell label="Item 3" />
        </Grid>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = (id: string) =>
      canvasElement.querySelector<HTMLElement>(`[data-testid=${id}] .grid`)!;
    const columns = (id: string) =>
      getComputedStyle(grid(id)).gridTemplateColumns.split(" ").length;
    await expect(columns("narrow")).toBe(1);
    await expect(columns("wide")).toBe(2);
    const wide = getComputedStyle(grid("wide"));
    await expect(wide.columnGap).toBe("24px");
    // A fixed gapY stays beside a gap per width.
    await expect(wide.rowGap).toBe("4px");
    // With margins it fills what is left, and does not stick out.
    await expect(grid("wide").getBoundingClientRect().width).toBe(704 - 32);
    await expect(grid("narrow").getBoundingClientRect().width).toBe(256);
  },
};

/**
 * In a row, the grid takes the room that is left. With a height, it fills it, so the cells
 * stretch.
 */
export const FollowContainerInARow: Story = {
  render: () => (
    <div className="flex h-48 w-[40rem] gap-4" data-testid="row">
      <div className="w-40 shrink-0">Menu</div>
      <Grid follow="container" cols={{ base: 1, sm: 2 }} height="full" minWidth="0">
        <Cell label="Item 1" />
        <Cell label="Item 2" />
      </Grid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>("[data-testid=row] .grid")!;
    const box = grid.getBoundingClientRect();
    // 640 for the row, less 160 for the menu and 16 for the gap. Too narrow for two columns.
    await expect(box.width).toBe(464);
    await expect(box.height).toBe(192);
    await expect(getComputedStyle(grid).gridTemplateColumns.split(" ").length).toBe(1);
  },
};
