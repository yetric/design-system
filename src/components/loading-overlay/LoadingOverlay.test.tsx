import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LoadingOverlay } from "./LoadingOverlay";

it("puts the content out of reach only while loading", () => {
  const overlay = (isLoading: boolean) => (
    <LoadingOverlay isLoading={isLoading}>
      <button>Save</button>
    </LoadingOverlay>
  );
  const { rerender } = render(overlay(true));
  const content = screen.getByText("Save").parentElement;
  expect(content).toHaveAttribute("inert");
  rerender(overlay(false));
  expect(content).not.toHaveAttribute("inert");
});
