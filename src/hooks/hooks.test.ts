import { act, renderHook } from "@testing-library/react";
import { useDebouncedValue, useDisclosure, useLocalStorage } from ".";

describe("hooks", () => {
  beforeEach(() => localStorage.clear());

  it("useDisclosure opens, closes and toggles", () => {
    const { result } = renderHook(() => useDisclosure());
    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(false);
  });

  it("useDebouncedValue waits until the value settles", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 100), {
      initialProps: { v: "a" },
    });
    rerender({ v: "ab" });
    act(() => void vi.advanceTimersByTime(50));
    expect(result.current).toBe("a");
    act(() => void vi.advanceTimersByTime(60));
    expect(result.current).toBe("ab");
    vi.useRealTimers();
  });

  it("useLocalStorage stores, shares and survives bad data", () => {
    const first = renderHook(() => useLocalStorage<string[]>("k", []));
    const second = renderHook(() => useLocalStorage<string[]>("k", []));
    act(() => first.result.current[1]((list) => [...list, "x"]));
    act(() => first.result.current[1]((list) => [...list, "y"]));
    expect(second.result.current[0]).toEqual(["x", "y"]);

    localStorage.setItem("bad", "{nope");
    expect(renderHook(() => useLocalStorage("bad", 7)).result.current[0]).toBe(7);
  });

  it("useLocalStorage works when storage is blocked", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useLocalStorage("blocked", 1));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    get.mockRestore();
    set.mockRestore();
  });
});
