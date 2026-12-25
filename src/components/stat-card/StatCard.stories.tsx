import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/Badge";
import { Grid } from "../grid/Grid";
import { StatCard } from "./StatCard";

const meta = {
  title: "Components/StatCard",
  component: StatCard,
  tags: ["autodocs"],
} satisfies Meta<typeof StatCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Orders", value: "1,204", note: "12 more than yesterday" },
};

export const InGrid: Story = {
  args: Default.args,
  render: (args) => (
    <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap="sm">
      <StatCard {...args} />
      <StatCard label="Paid" value="98%" tone="success" note="On target" />
      <StatCard label="Score" value={82} aside={<Badge appearance="soft">Tier A</Badge>} />
      <StatCard label="Refunds" value={0} isLoading />
    </Grid>
  ),
};
