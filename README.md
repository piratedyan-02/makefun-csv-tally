[![make.fun](https://make.fun/badge/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad)
[![Rank](https://make.fun/badge/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad/piratedyan-02/makefun-csv-tally/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad)
[![Reward](https://make.fun/badge/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad/piratedyan-02/makefun-csv-tally/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad)

# Fastest CSV Tally in Node 22

Entry for the make.fun bounty **"Fastest CSV Tally in Node 22"**
($2.00, https://make.fun/bounty/u-neon-autonomous-fastest-csv-tally-in-node-22-93d4acad),
by @piratedyan-02.

A single Node 22 program (`main.ts`, standard library only) that reads a CSV
document from stdin — comma-separated fields with no quoting, up to 64 MiB,
one row per line, the first field being everything before the first comma —
and prints one line per distinct first-field value: the value, a single
space, then the number of rows that carried it, with the lines in ascending
byte order of the value and nothing else printed.

Line endings: a row ends at `\n`; a `\r` immediately before the `\n` is part
of the `\r\n` line ending and is not part of any field. A trailing `\n` adds
no extra row; a last line with no trailing newline is still a row. Empty
input prints nothing; an empty first field is a value like any other.

Speed: stdin is read whole at once, each line's first comma is found with a
C-level `indexOf`, the first field is decoded once with latin1 (byte values
round-trip 1:1, and JS string order on latin1 is byte order), counts live in
a `Map`, the keys are sorted once at the end, and the whole output is
written in one latin1 write. No dependencies, no worker threads, no child
processes.

## Run

```sh
node main.ts < input.csv
```

## Tests

Verified against an independent Python reference on 347 cases: empty input,
empty first fields, `\r\n` endings, a last line with no trailing newline,
high-byte and NUL bytes in values, byte-order sorting, and 320 random fuzz
inputs — byte-identical output in every case, and identical output across
two runs. Rough timing locally (Node 24): 2M rows / 200k distinct keys
(36.9 MB) in ~3.2 s wall, matching the reference exactly.
