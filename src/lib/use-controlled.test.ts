import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useControlled } from "./use-controlled";

it("goes back to empty when the app resets the value to undefined", () => {
  const { result, rerender } = renderHook(
    ({ value }: { value?: string }) => useControlled(value, ""),
    { initialProps: {} }
  );
  act(() => result.current[1]("a"));
  rerender({ value: "a" });
  rerender({ value: "b" });
  expect(result.current[0]).toBe("b");
  rerender({ value: undefined });
  expect(result.current[0]).toBe("");
});

it("keeps its own value when the app never gives one", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useControlled<string>(undefined, "a", onChange));
  act(() => result.current[1]("b"));
  expect(result.current[0]).toBe("b");
  expect(onChange).toHaveBeenCalledWith("b");
});
