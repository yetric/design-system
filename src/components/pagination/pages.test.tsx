import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Pagination } from "./Pagination";

it("draws the pages around the current one", async () => {
  const onChange = vi.fn();
  render(<Pagination page={6} total={20} onChange={onChange} />);
  expect(screen.getByRole("button", { current: "page" })).toHaveTextContent("6");
  expect(screen.queryByRole("button", { name: "Page 3" })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Page 20" }));
  expect(onChange).toHaveBeenCalledWith(20);
});

it("uses links when pages have addresses", () => {
  render(<Pagination page={1} total={3} getHref={(page) => `?page=${page}`} />);
  expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("href", "?page=2");
  expect(screen.getByText("Previous").closest("a")).toHaveAttribute("aria-disabled", "true");
});
