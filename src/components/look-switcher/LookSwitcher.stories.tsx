import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { brands } from "../../../.storybook/brands";
import { YetricProvider } from "../../lib/provider";
import { Button } from "../button/Button";
import { Stack } from "../stack/Stack";
import { LookSwitcher } from "./LookSwitcher";

const brand = { name: "Example", looks: [{ name: "Standard" }, ...Object.values(brands)] };

const meta = {
  title: "Components/LookSwitcher",
  component: LookSwitcher,
  tags: ["autodocs"],
} satisfies Meta<typeof LookSwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  beforeEach: () => () => {
    localStorage.removeItem("yetric-ui-look");
    delete document.documentElement.dataset.look;
  },
  render: () => (
    <YetricProvider brand={brand}>
      <Stack direction="row" gap="sm" align="center">
        <LookSwitcher />
        <Button>Save</Button>
      </Stack>
    </YetricProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    const save = canvas.getByRole("button", { name: "Save" });
    const before = getComputedStyle(save).borderRadius;
    await userEvent.click(canvas.getByRole("button", { name: "Choose look" }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("menuitemradio", { name: "Sunny" }));
    await waitFor(() => expect(getComputedStyle(save).borderRadius).not.toBe(before));
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
  },
};
