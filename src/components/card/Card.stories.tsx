import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { MoreHorizontal, ArrowRight, Star, Bell } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from "./Card";
import { Button } from "../button";
import { Badge } from "../badge";

const meta = {
  component: Card,
  title: "Components/Card",
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: ["default", "outlined", "filled", "ghost"] },
    shadow: { control: "select", options: ["none", "sm", "md", "lg", "xl"] },
    radius: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Project setup</CardTitle>
        <CardDescription>Build a reusable UI foundation.</CardDescription>
      </CardHeader>
      <CardContent>Use this card to group related UI content.</CardContent>
      <CardFooter>
        <Button>Continue</Button>
      </CardFooter>
    </Card>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4">
      {(["default", "outlined", "ghost", "elevated"] as const).map((v) => (
        <Card key={v} variant={v}>
          <CardHeader>
            <CardTitle>{v}</CardTitle>
            <CardDescription>variant="{v}"</CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">Card body content.</CardContent>
        </Card>
      ))}
    </div>
  ),
};

/**
 * `href` on the title makes the whole card one link, named by the title. Buttons in the card
 * still work, wherever they are. For a card with only a title and a line of text, LinkCard is
 * shorter.
 */
export const AsLink: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle href="#orders">Orders</CardTitle>
          <CardDescription>12 new today</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          A click anywhere on the card follows the link.
        </CardContent>
      </Card>
      <Card variant="outlined">
        <Button
          size="sm"
          variant="ghost"
          className="absolute top-3 right-3"
          aria-label="Save Customers for later"
        >
          <Star />
        </Button>
        <CardHeader>
          <CardTitle href="#customers">Customers</CardTitle>
          <CardDescription>With buttons of its own</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="sm" variant="outline">
            Export
          </Button>
        </CardFooter>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Orders" });
    const card = link.closest("[data-card]")!;
    // The link is as large as the card.
    const area = getComputedStyle(link, "::after");
    await expect(Math.abs(parseFloat(area.width) - card.clientWidth)).toBeLessThan(1);
    await expect(Math.abs(parseFloat(area.height) - card.clientHeight)).toBeLessThan(1);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(card).outlineStyle).toBe("solid");
    await expect(
      getComputedStyle(canvas.getByRole("link", { name: "Customers" }).closest("[data-card]")!)
        .outlineStyle
    ).not.toBe("solid");

    // The buttons are above the link, before it and after it, so they get their own clicks.
    for (const name of ["Export", "Save Customers for later"]) {
      const button = canvas.getByRole("button", { name });
      const box = button.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      await expect(button.contains(top)).toBe(true);
    }
    // The one in the corner kept its place.
    const corner = canvas.getByRole("button", { name: "Save Customers for later" });
    await expect(getComputedStyle(corner).position).toBe("absolute");
  },
};

/** A card around linked cards is no link itself, and a title outside a card links only itself. */
export const AsLinkLimits: Story = {
  render: () => (
    <div className="max-w-md space-y-4">
      <Card data-testid="outer">
        <CardContent className="space-y-3 pt-6">
          <Card data-testid="inner">
            <CardHeader>
              <CardTitle href="#a">Inner card</CardTitle>
            </CardHeader>
          </Card>
        </CardContent>
      </Card>
      <div className="relative p-4" data-testid="no-card">
        <CardTitle href="#b">A title outside a card</CardTitle>
        <p className="text-sm">Not part of the link.</p>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Inner card" })).toHaveFocus();
    await expect(getComputedStyle(canvas.getByTestId("inner")).outlineStyle).toBe("solid");
    await expect(getComputedStyle(canvas.getByTestId("outer")).outlineStyle).not.toBe("solid");

    const text = canvas.getByText("Not part of the link.");
    const box = text.getBoundingClientRect();
    await expect(document.elementFromPoint(box.x + 4, box.y + 4)).toBe(text);
  },
};

export const WithImage: Story = {
  render: () => (
    <Card className="max-w-sm overflow-hidden">
      <CardImage
        src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80"
        alt="Mountain landscape"
      />
      <CardHeader>
        <CardTitle>Mountain escape</CardTitle>
        <CardDescription>A tranquil retreat above the clouds.</CardDescription>
      </CardHeader>
      <CardContent className="text-muted-foreground text-sm">
        Discover remote trails and breathtaking vistas perfect for the weekend adventurer.
      </CardContent>
      <CardFooter>
        <Button rightIcon={<ArrowRight />}>Explore</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithHeaderActions: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader
        actions={
          <Button size="icon" variant="ghost" aria-label="More options">
            <MoreHorizontal />
          </Button>
        }
      >
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Recent activity on your account.</CardDescription>
      </CardHeader>
      <CardContent className="text-muted-foreground space-y-2 text-sm">
        <p>🔔 New comment on your post</p>
        <p>⭐ Someone starred your repo</p>
        <p>🚀 Deployment succeeded</p>
      </CardContent>
    </Card>
  ),
};

export const FooterJustify: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>justify="start"</CardTitle>
        </CardHeader>
        <CardFooter justify="start">
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>justify="end"</CardTitle>
        </CardHeader>
        <CardFooter justify="end">
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>justify="between"</CardTitle>
        </CardHeader>
        <CardFooter justify="between">
          <Button variant="ghost">Skip</Button>
          <Button>Next</Button>
        </CardFooter>
      </Card>
    </div>
  ),
};

export const ProfileCard: Story = {
  name: "Real-world — profile",
  render: () => (
    <Card className="max-w-xs">
      <CardImage
        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80"
        alt="User avatar"
        aspectClass="aspect-square"
      />
      <CardHeader actions={<Badge variant="success">Pro</Badge>}>
        <CardTitle as="h2" href="#sofia">
          Sofia Hernandez
        </CardTitle>
        <CardDescription>Product Designer · Berlin</CardDescription>
      </CardHeader>
      <CardFooter justify="between">
        <Button size="sm" variant="outline" leftIcon={<Bell />}>
          Follow
        </Button>
        <Button size="sm" leftIcon={<Star />}>
          Sponsor
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const StatCard: Story = {
  name: "Real-world — stat",
  render: () => (
    <div className="grid max-w-2xl grid-cols-3 gap-4">
      {[
        { label: "Total revenue", value: "$45,231", delta: "+20.1%" },
        { label: "Active users", value: "2,350", delta: "+180.1%" },
        { label: "New signups", value: "+12,234", delta: "+19%" },
      ].map(({ label, value, delta }) => (
        <Card key={label} variant="outlined">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardTitle as="h4" className="text-2xl">
              {value}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="success" size="xs">
              {delta} from last month
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
};

export const Shadows: Story = {
  render: () => (
    <div className="bg-muted/30 grid max-w-2xl grid-cols-3 gap-6 rounded-xl p-4">
      {(["none", "sm", "md", "lg", "xl"] as const).map((s) => (
        <Card key={s} shadow={s} className="p-4">
          <CardTitle className="text-sm">shadow="{s}"</CardTitle>
        </Card>
      ))}
    </div>
  ),
};

export const Radius: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      {(["none", "xs", "sm", "md", "lg", "xl", "full"] as const).map((r) => (
        <Card key={r} radius={r} className="px-4 py-3">
          <CardTitle className="text-sm">radius="{r}"</CardTitle>
        </Card>
      ))}
    </div>
  ),
};

export const HeadingLevels: Story = {
  name: "CardTitle — heading levels",
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle as="h1">h1 — Page title</CardTitle>
      </CardHeader>
      <CardHeader>
        <CardTitle as="h2">h2 — Section title</CardTitle>
      </CardHeader>
      <CardHeader>
        <CardTitle as="h3">h3 — Default</CardTitle>
      </CardHeader>
      <CardHeader>
        <CardTitle as="h4">h4 — Subsection</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground text-xs">
        All same visual style, different semantic levels via the <code>as</code> prop.
      </CardContent>
    </Card>
  ),
};
