import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// Reverse the LF-separated lines of a buffer, byte for byte.
function reverseLines(data) {
  const n = data.length;
  if (n === 0) return data;
  const lines = [];
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (data[i] === 0x0a) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < n) lines.push(data.subarray(start));
  // One preallocated output: each line's bytes plus its LF. The output is
  // the input size, or one byte more when the last line had no LF.
  const out = Buffer.allocUnsafe(n + (data[n - 1] === 0x0a ? 0 : 1));
  let pos = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    pos += lines[i].copy(out, pos);
    out[pos++] = 0x0a;
  }
  return out;
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(reverseLines(readFileSync(arg)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
  mkdirSync(outputDir, { recursive: true });
  for (const file of files) {
    const id = file.slice(0, -3);
    const data = readFileSync(join(inputDir, file));
    writeFileSync(join(outputDir, id + ".out"), reverseLines(data));
  }
}
