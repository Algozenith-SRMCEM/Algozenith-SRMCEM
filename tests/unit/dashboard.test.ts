import { expect, test } from "vitest";
import { checked, currentRegistrations, passStatus, type Registration } from "@/features/dashboard/records";

const event = {
  title: "Workshop", slug: "workshop", status: "published", venue: null,
  starts_at: "2030-02-01T10:00:00Z", ends_at: "2030-02-01T12:00:00Z", cancellation_deadline: null,
};
const row: Registration = { id: "one", status: "registered", events: event };

test("active list excludes cancellations, past dates and inaccessible events", () => {
  expect(currentRegistrations([
    { ...row, status: "cancelled" }, { ...row, status: "attended" },
    { ...row, events: null }, { ...row, events: { ...event, status: "archived" } }, row,
  ], Date.parse(event.starts_at))).toEqual([row]);
  expect(currentRegistrations([row], Date.parse(event.ends_at))).toEqual([]);
});

test("first scheduled event is shown first and ongoing events stay visible", () => {
  const later = { ...row, id: "two", events: { ...event, starts_at: "2030-02-02T10:00:00Z", ends_at: null } };
  expect(currentRegistrations([later, row], Date.parse(event.starts_at) + 1000)).toEqual([row, later]);
  expect(currentRegistrations([later], Date.parse(later.events.starts_at) + 10800000)).toEqual([]);
});

test("unissued and revoked passes never display as issued", () => {
  expect(passStatus()).toBe("Not issued yet");
  expect(passStatus({ revoked_at: event.starts_at })).toBe("Revoked");
  expect(passStatus({ revoked_at: null })).toBe("Issued");
});

test("a failed query triggers recovery instead of a misleading empty result", () => {
  expect(() => checked({ data: [], error: new Error("private") })).toThrow("Student records unavailable");
  expect(checked({ data: [], error: null })).toEqual([]);
});
