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

export { validateQuiz, validateReader, hasText };
