// "The World Today" — Sunday 29 November 2026 (Node 22, standard library only).
// The entry image is the entry.png beside this file; the program copies it
// byte-for-byte to /output/entry.png. The gate takes a whole PNG or JPEG of at
// most 1 MiB and 1024 by 1024 pixels, and the judge sees exactly the bytes copied.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

// The grader hands the program a writable /output, but a local run may point
// MAKEFUN_OUTPUT_DIR at a folder that does not exist yet; create it so the
// copy cannot fail on a missing directory.
mkdirSync(outDir, { recursive: true });

copyFileSync(source, target);

// Sanity-check the picture that was copied and name any gate limit it is past
// on stderr (the copy above happens either way): PNG signature, byte cap,
// and the width/height from the IHDR chunk.
const bytes = readFileSync(source);
const size = statSync(source).size;
const isPng = bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
if (!isPng) {
  console.error('main.ts: entry.png is not a PNG (bad signature)');
} else {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (size > 1048576) console.error(`main.ts: entry.png is ${size} bytes (max 1048576)`);
  if (width > 1024 || height > 1024) console.error(`main.ts: entry.png is ${width}x${height} pixels (max 1024x1024)`);
}
