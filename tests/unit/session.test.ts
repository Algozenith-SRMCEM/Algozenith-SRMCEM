import { expect, test } from "vitest";
import { sessionWindow, sessionError } from "@/features/attendance/window";

test("an overnight session needs the next IST date", () => {
  const start = "2026-12-20T23:45";
  expect(sessionWindow(start, "2026-12-20T00:45")).toContain("next date");
  expect(sessionWindow(start, start)).toContain("after");
  expect(sessionWindow(start, "2026-12-21T00:45")).toBeNull();
  expect(sessionWindow("", "")).toContain("both");
});

test("session errors distinguish access, clock and schema failures", () => {
  expect(sessionError("42501")).toContain("lead");
  expect(sessionError("PGRST202")).toContain("0007");
  expect(sessionError("23514")).toContain("later");
});
