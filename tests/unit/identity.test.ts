import { it, expect } from "vitest";
import { access } from "@/lib/permissions";
import { profileSchema } from "@/lib/validations";
import { safeNext } from "@/lib/utils";

it("restricts operators by department", () => {
  expect(access("department_lead","creative")?.modules).toContain("gallery");
  expect(access("coordinator","creative")?.modules).not.toContain("gallery");
  expect(access("volunteer","events")?.modules).toEqual([]);
  expect(access("unknown","technical")).toBeNull();
});
it("requires a university roll only at SRMCEM", () => {
  const input = { fullName:"Test Student", institution:"SRMCEM", course:"BTech", graduationYear:"2028", roll:"", interests:"", branch:"CSE", year:"3" };
  expect(profileSchema.safeParse(input).success).toBe(false);
  expect(profileSchema.safeParse({...input, roll:"123"}).success).toBe(true);
  expect(profileSchema.safeParse({...input, institution:"Other College"}).success).toBe(true);
});
it("preserves only local callback destinations", () => {
  expect(safeNext("/\\other.example")).toBe("/dashboard");
  expect(safeNext("/events?q=DSA")).toBe("/events?q=DSA");
});
