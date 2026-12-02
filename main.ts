// Entry program for the post-x bounty: copies POST.json from the repository
// root to the output directory. That is all it has to do.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postPath = join(repoRoot, "POST.json");

// Fail loudly (instead of copying a broken file) when POST.json is not
// a JSON object carrying the post's url.
const post = JSON.parse(readFileSync(postPath, "utf8"));
if (!post || typeof post !== "object" || typeof post.url !== "string") {
  throw new Error("POST.json must be a JSON object with a string url");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postPath, join(outDir, "POST.json"));
console.log(`copied POST.json (${post.url}) to ${outDir}`);
