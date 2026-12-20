import { expect, test } from "vitest";
import { matchRows } from "@/features/attendance/mapping";

test("confirm only unambiguous matches within the event", () => {
  const people = ["a","b","c"].map(id => ({ id, full_name: "Test", email: id, present: id === "c" ? true : undefined }));
  const rows = [["1"," A "],["0","b"],["1","B"],["no","c"],["yes","other"]];
  const matches = matchRows(rows,people,1,0);
  expect(matches.map(m => m.error)).toEqual(["","Duplicate email","Duplicate email","Conflict","No registration"]);
  expect(matches.flatMap(m => m.entry ?? [])).toEqual([{id:"a",present:true}]);
});
