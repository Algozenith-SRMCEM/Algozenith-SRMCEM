import { expect, test } from "vitest";
import { communityLinks } from "@/lib/community";

test("community links support a single group or year-wise invites", () => {
  const href = "https://chat.whatsapp.com/test";
  expect(communityLinks(href)).toEqual([{ label: "Chapter community", href }]);
  expect(communityLinks(JSON.stringify({ 2: href, 7: href, 1: "javascript:void(0)" })))
    .toEqual([{ label: "Year 2", href }]);
});

test("empty, malformed and lookalike links stay hidden", () => {
  for (const value of ["", "null", "{", "[]", "https://chat.whatsapp.com.example.org/test"]) {
    expect(communityLinks(value)).toEqual([]);
  }
});
