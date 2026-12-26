import { describe, expect, it, vi } from "vitest";
import {
  ManagedScheduler,
  openHandlesAfterSuite,
  resolvePoolSettings,
  responsibilityForModule,
} from "./runtimeHygiene";

describe("runtime hygiene", () => {
  it("tracks and clears every timer (#1060)", () => {
    vi.useFakeTimers();
    const scheduler = new ManagedScheduler();
    const fn = vi.fn();
    scheduler.every(fn, 100);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    scheduler.stopAll();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("reads configurable pool settings (#1057)", () => {
    expect(resolvePoolSettings({}).max).toBe(20);
    expect(resolvePoolSettings({ max: 5 }).max).toBe(5);
  });

  it("deduplicates open handles without forceExit (#1053)", () => {
    expect(openHandlesAfterSuite(["redis", "pg", "redis"])).toEqual(["pg", "redis"]);
  });

  it("maps service files to responsibilities (#1058)", () => {
    expect(responsibilityForModule("invoice.validator.ts")).toBe("validation");
    expect(responsibilityForModule("invoice.service.ts")).toBeNull();
  });
});
