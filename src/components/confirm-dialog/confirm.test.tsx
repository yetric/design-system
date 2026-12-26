import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { YetricProvider } from "../../lib/provider";
import { useConfirm } from "./confirm";

function Example({ onAnswer }: { onAnswer: (answer: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <button onClick={async () => onAnswer(await confirm({ title: "Delete the order?" }))}>
      Delete
    </button>
  );
}

it("answers true or false", async () => {
  const onAnswer = vi.fn();
  render(
    <YetricProvider>
      <Example onAnswer={onAnswer} />
    </YetricProvider>
  );
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(screen.getByRole("alertdialog", { name: "Delete the order?" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect(onAnswer).toHaveBeenLastCalledWith(true);

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.keyboard("{Escape}");
  expect(onAnswer).toHaveBeenLastCalledWith(false);
});
