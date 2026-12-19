import { validateQuiz, validateReader, hasText } from '../home/validate.mjs';
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, posix } from "node:path";

function* lessonFiles(folder, relative = "") {
  const entries = readdirSync(join(folder, relative), { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }));
  for (const item of entries) {
    if (item.name.startsWith(".")) continue;
    const path = posix.join(relative, item.name);
    if (item.isDirectory()) yield* lessonFiles(folder, path);
    if (item.isFile() && /\.json$/i.test(item.name) && !/^index\.json$/i.test(item.name)) {
      yield path;
    }
  }
}

// Stable lesson identity is independent of the versioned file URL.
export function buildCatalog(app, outDir) {
  const folder = { quiz: "json_dekiemtra", reader: "json_tuvung" }[app];
  if (!folder) throw new Error("Unknown app: " + app);
  const target = join(outDir, folder);
  mkdirSync(target, { recursive: true });
  const items = [];
  const skipped = [];
  const ids = new Set();
  for (const source of lessonFiles(folder)) {
    const file = join(folder, source);
    const body = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    let data, counts, id;
    try {
      data = JSON.parse(body);
      counts = app === "quiz" ? validateQuiz(data) : validateReader(data);
      id = hasText(data.lessonId) ? "id:" + data.lessonId.trim() : "path:" + source;
      if (ids.has(id)) throw new Error("Trùng lessonId " + data.lessonId);
    } catch (error) {
      skipped.push(source);
      console.warn("Bỏ qua " + file + " — " + error.message);
      continue;
    }
    ids.add(id);
    const contentHash = createHash("sha256").update(body).digest("hex");
    const output = contentHash + ".json";
    writeFileSync(join(target, output), body);
    const parent = posix.dirname(source);
    items.push({
      id,
      title: [data.title, data.name].find(hasText)?.trim() || basename(source).slice(0, -5),
      category: parent === "." ? "" : parent,
      source,
      path: "/" + folder + "/" + output,
      ...counts,
      contentHash,
      bytes: Buffer.byteLength(body),
      updatedAt: statSync(file).mtime.toISOString()
    });
  }
  const index = { app, schemaVersion: 1, items, skipped };
  writeFileSync(join(target, "index.json"), JSON.stringify(index, null, 2));
  return index;
}
