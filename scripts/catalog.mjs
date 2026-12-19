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

const hasItems = values => Array.isArray(values) && values.length > 0;
const hasText = value => typeof value === "string" && value.trim().length > 0;
const validIndex = (index, list) => Number.isInteger(index) && index >= 0 && index < list.length;

function validateQuiz(data) {
  if (!hasItems(data?.questions)) throw new Error("Cần mảng questions có ít nhất một câu.");
  const seen = new Set();
  for (const [i, question] of data.questions.entries()) {
    const invalid = field => { throw new Error("Câu thứ " + (i + 1) + " có trường không hợp lệ: " + field); };
    const { id, type, answer, options, bank, left, right, tokens } = question || {};
    if (!Number.isFinite(id) && !hasText(id)) invalid("id");
    if (seen.has(String(id))) invalid("id trùng");
    seen.add(String(id));

    switch (type) {
      case "mcq":
      case "reading_q":
        if (!Array.isArray(options) || options.length < 2) invalid("options");
        if (!validIndex(answer, options)) invalid("answer");
        break;
      case "tf":
        if (typeof answer !== "boolean") invalid("answer");
        break;
      case "fill":
      case "cloze":
        if (!hasItems(bank) || !hasItems(answer)) invalid("bank / answer");
        break;
      case "match":
        if (!hasItems(left) || !hasItems(right) || !hasItems(answer)) invalid("left / right / answer");
        for (const pair of answer) {
          if (!Array.isArray(pair) || pair.length !== 2 ||
              !validIndex(pair[0], left) || !validIndex(pair[1], right)) invalid("answer");
        }
        break;
      case "reorder":
        if (!hasItems(tokens)) invalid("tokens");
        if (Array.isArray(answer)) {
          if (answer.some(index => !validIndex(index, tokens))) invalid("answer");
        } else if (!hasText(question.answerText)) invalid("answerText");
        break;
      case "translate":
      case "transform":
      case "error_fix":
        break;
      default:
        invalid("type");
    }
  }
  return { itemCount: data.questions.length };
}

function validateReader(data) {
  const words = Array.isArray(data) ? data : data?.vocab ?? data?.words ?? [];
  const chunks = data?.chunks ?? [];
  if (!Array.isArray(words) || !Array.isArray(chunks) || !(words.length + chunks.length)) {
    throw new Error("Thiếu danh sách từ (vocab / words) hoặc câu (chunks).");
  }
  words.forEach((word, index) => {
    if (!hasText(word) && !hasText(word?.word || word?.hanzi)) {
      throw new Error("Thiếu chữ Hán ở từ thứ " + (index + 1));
    }
  });
  chunks.forEach((row, index) => {
    if (hasText(row)) return;
    const parts = row?.chunks ?? [];
    if (!Array.isArray(parts) || (!parts.length && !hasText(row?.full)) ||
        parts.some(part => !hasText(part) && !hasText(part?.text))) {
      throw new Error("Câu cắt cụm không hợp lệ ở vị trí " + (index + 1));
    }
  });
  return { itemCount: words.length, chunkCount: chunks.length };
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
