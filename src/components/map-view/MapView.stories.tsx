import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { MapView } from "./MapView";

const markers = [
  {
    id: "stockholm",
    lat: 59.3293,
    lng: 18.0686,
    title: "Stockholm",
    description: "Yetric headquarters",
  },
  {
    id: "uppsala",
    lat: 59.8586,
    lng: 17.6389,
    title: "Uppsala",
    description: "Customer location",
  },
];

const meta = {
  title: "Components/MapView",
  component: MapView,
  tags: ["autodocs"],
} satisfies Meta<typeof MapView>;

export default meta;
type Story = StoryObj<typeof meta>;

// Fails when a marker or the map does not appear. The map is loaded on demand, so it may take a while.
const showsMarkers: Story["play"] = async ({ canvas }) => {
  await expect(
    await canvas.findByRole("button", { name: "Stockholm" }, { timeout: 5000 })
  ).toBeVisible();
  await expect(canvas.getByRole("button", { name: "Uppsala" })).toBeInTheDocument();
};

export const Default: Story = {
  play: showsMarkers,
  args: {
    center: [59.3293, 18.0686],
    zoom: 10,
    markers,
  },
};

export const CustomHeight: Story = {
  args: {
    center: [59.3293, 18.0686],
    zoom: 8,
    height: 500,
    markers,
  },
};
