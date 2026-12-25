import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("lets a later radius class override the custom control and card radii", () => {
    expect(cn("rounded-control", "rounded-none")).toBe("rounded-none");
    expect(cn("rounded-card", "rounded-md")).toBe("rounded-md");
    expect(cn("rounded-md", "rounded-control")).toBe("rounded-control");
  });
});
