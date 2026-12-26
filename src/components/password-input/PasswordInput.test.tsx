import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { PasswordInput } from "./PasswordInput";

it("shows and hides what was typed", async () => {
  render(<PasswordInput label="Password" />);
  const field = screen.getByLabelText("Password");
  const button = screen.getByRole("button", { name: "Show password", pressed: false });
  expect(field).toHaveAttribute("type", "password");
  await userEvent.click(button);
  expect(field).toHaveAttribute("type", "text");
  expect(button).toHaveAttribute("aria-pressed", "true");
});
