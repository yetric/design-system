import type { Meta, StoryObj } from "@storybook/react-vite";
import { Anchor } from "../components/anchor/Anchor";
import { AppShell } from "../components/app-shell/AppShell";
import { Badge } from "../components/badge/Badge";
import { Button } from "../components/button/Button";
import { Grid } from "../components/grid/Grid";
import { InputField } from "../components/input-field/InputField";
import { PageHeader } from "../components/page-header/PageHeader";
import { Stack } from "../components/stack/Stack";
import { StatCard } from "../components/stat-card/StatCard";
import type { Brand } from "./brand";
import { YetricProvider } from "./provider";

function Example({ brand }: { brand: Brand }) {
  return (
    <YetricProvider brand={brand}>
      <AppShell
        nav={[
          { label: "Start", href: "#start", active: true },
          { label: "Orders", href: "#orders" },
        ]}
        footer={`${brand.name} is an example`}
      >
        <Stack gap="lg">
          <PageHeader title="Start" description="The same page with another brand" />
          <Grid cols={{ base: 1, sm: 3 }} gap="sm">
            <StatCard label="Orders" value={42} note="3 more than yesterday" />
            <StatCard label="Returns" value={2} tone="success" />
            <StatCard label="Waiting" value={7} tone="warning" />
          </Grid>
          <InputField label="Search" type="search" />
          <Stack direction="row" gap="sm" align="center" wrap="wrap">
            <Button>Save</Button>
            <Button appearance="soft">Preview</Button>
            <Button variant="outline">Cancel</Button>
            <Badge variant="primary">New</Badge>
            <Anchor href="#more">Read more</Anchor>
          </Stack>
        </Stack>
      </AppShell>
    </YetricProvider>
  );
}

const meta = {
  title: "Foundation/Brand",
  component: Example,
  // A brand applies to the whole page, so the examples cannot share a docs page.
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Forest: Story = {
  args: { brand: { name: "Forest", primaryColor: "#1a7f4b", neutral: "sage", radius: "lg" } },
};

/** Yellow cannot be read on white, so it becomes darker in light mode. */
export const Sunny: Story = {
  args: {
    brand: {
      name: "Sunny",
      primaryColor: "#ffd400",
      neutral: "sand",
      radius: "sm",
      controlRadius: "full",
    },
  },
};

export const Editorial: Story = {
  args: {
    brand: {
      name: "Editorial",
      primaryColor: { light: "#111111", dark: "#ffffff" },
      neutral: "gray",
      radius: "none",
      fontHeading: "Georgia, serif",
    },
  },
};
