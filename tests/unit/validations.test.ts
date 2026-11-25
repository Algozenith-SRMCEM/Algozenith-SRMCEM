import { describe, expect, it } from "vitest";
import { joinSchema, contactSchema } from "@/lib/validations";
import { eventStatus, safeNext } from "@/lib/utils";

const valid = {
  fullName: "Test Student", collegeEmail: "t@srmcem.ac.in", phone: "+91 9876543210", branch: "CSE", year: "1",
  interests: ["DSA"], skillLevel: "Beginner", githubUrl: "", linkedinUrl: "", reason: "I want to learn DSA with a community.", consent: true,
};

describe("joinSchema", () => {
  it("accepts a valid application", () => expect(joinSchema.safeParse(valid).success).toBe(true));
  it("requires consent", () => expect(joinSchema.safeParse({ ...valid, consent: false }).success).toBe(false));
  it("rejects bad phone numbers", () => expect(joinSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false));
  it("rejects a filled honeypot", () => expect(joinSchema.safeParse({ ...valid, company_website: "spam" }).success).toBe(false));
  it("requires at least one interest", () => expect(joinSchema.safeParse({ ...valid, interests: [] }).success).toBe(false));
});

describe("contactSchema", () => {
  it("rejects short messages", () => expect(contactSchema.safeParse({ name: "A B", email: "a@b.co", subject: "Hello", message: "hi" }).success).toBe(false));
});

describe("utils", () => {
  it("blocks open redirects", () => { expect(safeNext("//evil.com")).toBe("/dashboard"); expect(safeNext("https://evil.com")).toBe("/dashboard"); expect(safeNext("/events")).toBe("/events"); });
  it("computes event status", () => {
    expect(eventStatus(new Date(Date.now() + 86400000).toISOString())).toBe("Upcoming");
    expect(eventStatus(new Date(Date.now() - 86400000 * 2).toISOString())).toBe("Completed");
  });
});
