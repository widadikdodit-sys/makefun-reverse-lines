import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function reverseLines(data) {
  if (data.length === 0) return data;
  const lines = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < data.length) lines.push(data.subarray(start));
  lines.reverse();
  const parts = [];
  for (const line of lines) {
    parts.push(line, Buffer.from([0x0a]));
  }
  return Buffer.concat(parts);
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
