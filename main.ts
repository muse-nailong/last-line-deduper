import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });

for (const file of readdirSync(inputDir)) {
  if (!file.endsWith(".in")) continue;
  const text = readFileSync(inputDir + "/" + file).toString("latin1");
  if (text.length === 0) {
    writeFileSync(outputDir + "/" + file.slice(0, -2) + "out", "");
    continue;
  }
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  // Scan backwards: first time we meet a line from the end is its last
  // occurrence. latin1 maps bytes 1:1, so BOM / non-UTF8 bytes survive.
  // Empty strings are real lines and dedupe like any other.
  const seen = new Set<string>();
  const kept: string[] = [];
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    const before = seen.size;
    seen.add(line);
    if (seen.size !== before) kept.push(line);
  }
  kept.reverse();
  writeFileSync(
    outputDir + "/" + file.slice(0, -2) + "out",
    Buffer.from(kept.join("\n") + "\n", "latin1"),
  );
}
