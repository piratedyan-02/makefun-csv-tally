// Fastest CSV tally in Node 22 for make.fun (standard library only).
//
// Entry for the make.fun bounty "Fastest CSV Tally in Node 22" ($2.00,
// https://make.fun/bounty/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad),
// by @piratedyan-02.
//
// Spec (from the bounty brief): read a CSV document from stdin —
// comma-separated fields with no quoting, up to 64 MiB, one row per line,
// the first field is everything before the first comma. For every distinct
// first-field value print one line holding the value, a single space, then
// the number of rows that carried it, with the lines in ascending byte
// order of the value and nothing else printed. Hidden tests check the
// output exactly, including empty input, empty first fields, \r\n line
// endings and a last line with no trailing newline. Correctness is graded
// on hidden tests; among correct programs the least CPU time over repeated
// timed runs, net of the null-entry control, takes the top place.
// Deterministic: the same input always writes the same bytes.
//
// Line endings: a row ends at \n; a \r immediately before the \n is part
// of the \r\n line ending and is not part of any field. A trailing \n adds
// no extra row; a last line with no trailing newline is still a row.
// Empty input prints nothing; an empty first field is a value like any
// other (its line is " <count>").
//
// Speed: read stdin whole at once (one syscall), find each line's first
// comma with a C-level indexOf, decode the first field once with latin1
// (byte values round-trip 1:1, and JS string order on latin1 is byte
// order), count in a Map, sort the keys once at the end, and write the
// whole output in one latin1 write. No dependencies, no worker threads,
// no child processes.
import { readFileSync, writeSync } from "node:fs";

const data = readFileSync(0);
const n = data.length;
const counts = new Map<string, number>();

let start = 0;
for (let i = 0; i < n; i++) {
  if (data[i] === 10) {
    let end = i;
    if (end > start && data[end - 1] === 13) end--; // strip \r of a \r\n ending
    const comma = data.indexOf(44, start);
    const fend = comma === -1 || comma >= end ? end : comma;
    const key = data.toString("latin1", start, fend);
    const v = counts.get(key);
    counts.set(key, v === undefined ? 1 : v + 1);
    start = i + 1;
  }
}
if (start < n) {
  let end = n;
  if (data[end - 1] === 13) end--; // strip \r of a \r\n ending
  const comma = data.indexOf(44, start);
  const fend = comma === -1 || comma >= end ? end : comma;
  const key = data.toString("latin1", start, fend);
  const v = counts.get(key);
  counts.set(key, v === undefined ? 1 : v + 1);
}

const keys = [...counts.keys()].sort();
let out = "";
for (const k of keys) out += k + " " + counts.get(k) + "\n";
if (out.length > 0) writeSync(1, out, null, "latin1");
