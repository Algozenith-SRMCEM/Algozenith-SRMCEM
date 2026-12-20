// Print a reviewed, ordered SQL Editor transaction to stdout. No network access.
import { readFileSync, readdirSync } from "node:fs";
const base = new URL("../supabase/", import.meta.url);
const first = process.argv[2];
if (!["0004","0005"].includes(first)) {
  throw new Error("Specify 0004 after D1 only, or 0005 after D2. Confirm the hosted starting point first.");
}
const files = readdirSync(new URL("migrations/",base)).filter(name =>
  /^\d{4}_.*\.sql$/.test(name) && name.slice(0,4)>=first && name.slice(0,4)<="0010").sort();
if (files.length !== 11-Number(first)) throw new Error("Unexpected migration set");
console.log("begin;");
for (const file of files) {
  console.log("-- "+file);
  console.log(readFileSync(new URL("migrations/"+file,base),"utf8"));
}
console.log(readFileSync(new URL("verify.sql",base),"utf8"));
console.log("commit;");
