(() => {
  const app = window.studyApp;
  const quiz = app === "quiz";
  const label = value => quiz ? displayHanzi(value) : value;
  const folder = quiz ? "json_dekiemtra" : "json_tuvung";
  const indexPath = "/" + folder + "/index.json";
  const cacheName = "hoc-trung-library-" + app + "-v1";
  const button = document.getElementById("libraryButton");
  if (!button) return;
  if (location.protocol === "file:") {
    button.hidden = true;
    button.style.display = "none";
    return;
  }

  const dialog = document.createElement("dialog");
  dialog.id = "libraryDialog";
  dialog.setAttribute("aria-labelledby", "libraryTitle");
  dialog.innerHTML = `
    <style>
      #libraryDialog {
        width: min(620px, 96vw); max-height: 90dvh; margin: auto; padding: 0;
        background: var(--surface); color: var(--text, var(--ink)); font: inherit;
        border: 1px solid var(--border); border-radius: 18px; box-shadow: 0 20px 60px #031f2038;
      }
      #libraryDialog[open] { display: flex; flex-direction: column; }
      #libraryDialog::backdrop { background: #081c1bb0; }
      #libraryDialog .lib-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      #libraryDialog .lib-controls { padding: 16px; display: grid; gap: 12px; }
      #libraryDialog h2 { color: var(--primary, var(--accent)); font-size: 1.34rem; margin: 0; }
      #libraryDialog :is(input, select) {
        color: inherit; background: var(--surface); border: 1px solid var(--border);
        padding: 10px; border-radius: 9px; font: inherit; min-width: 0; width: 100%;
      }
      #libraryDialog select { flex-basis: 42%; }
      #libraryDialog input { flex: 1; }
      #libraryDialog button { flex-shrink: 0; min-height: 36px; }
      #libraryDialog small { font-size: .84rem; color: var(--muted, var(--ink-muted)); display: block; }
      #libraryDialog .lib-results { padding: 0 16px; overflow: auto; overscroll-behavior: contain; }
      #libraryDialog .lib-results > * { padding: 16px 0; border-top: 1px solid var(--border); overflow-wrap: anywhere; }
      #libraryDialog .lib-results strong { display: block; margin-bottom: 4px; }
      #libraryDialog .lib-status { font-size: .86rem; line-height: 1.45; }
      #libraryDialog .lib-controls .lib-row { flex-wrap: wrap; }
      #libraryDialog .lib-controls .lib-status { flex: 1 1 180px; }
      #libraryDialog [role="alert"] { color: var(--warm, var(--text)); font-size: .9rem; margin: 0 16px; }
      @media (max-width: 460px) {
        #libraryDialog select { flex-basis: 100%; }
        #libraryDialog .lib-controls { padding: 12px; gap: 8px; }
        #libraryDialog .lib-controls .lib-status { flex-basis: 150px; }
      }
    </style>
    <div class="lib-controls">
      <div class="lib-row">
        <h2 id="libraryTitle">${quiz ? "Kho đề" : "Kho từ vựng"}</h2>
        <button type="button" id="libraryClose">Đóng</button>
      </div>
      <div class="lib-row">
        <input type="search" aria-label="Tìm theo tên" placeholder="${quiz ? "Tìm tên đề" : "Tìm tên bộ từ"}" autofocus>
        <select aria-label="Lọc theo thư mục"></select>
      </div>
      <div class="lib-row">
        <div class="lib-status" role="status"></div>
        <button type="button" id="libraryRefresh">Cập nhật kho ${quiz ? "đề" : "từ"}</button>
      </div>
    </div>
    <p role="alert"></p>
    <div class="lib-results"></div>`;
  document.body.appendChild(dialog);
  const find = selector => dialog.querySelector(selector);
  const search = find("input");
  const category = find("select");
  const status = find(".lib-status");
  const results = find(".lib-results");
  const refresh = find("#libraryRefresh");
  const message = find('[role="alert"]');
  const inflight = new Map();
  const available = new Set();
  let items = [];
  let cache;
  let busy = false;
  let opening = false;

  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function updateItems(list) {
    items = list;
    const selected = category.value;
    const folders = new Set();
    for (const entry of items) {
      const parts = entry.category.split("/");
      while (parts.length && parts[0]) {
        folders.add(parts.join("/"));
        parts.pop();
      }
    }
    category.replaceChildren(new Option("Tất cả thư mục", ""));
    for (const name of folders) category.add(new Option(label(name), name));
    if (folders.has(selected)) category.value = selected;
    render();
  }

  function render() {
    if (!dialog.open) return;
    const query = search.value.trim().toLocaleLowerCase("vi");
    const list = document.createDocumentFragment();
    for (const entry of items) {
      if (category.value && !(entry.category + "/").startsWith(category.value + "/")) continue;
      const text = entry.title + " " + entry.source;
      if (query && !(text + " " + label(text)).toLocaleLowerCase("vi").includes(query)) continue;

      const row = document.createElement("div");
      row.className = "lib-row";
      const info = document.createElement("div");
      const count = entry.itemCount + (quiz ? " câu" : " từ");
      const chunks = entry.chunkCount ? " · " + entry.chunkCount + " câu" : "";
      const state = available.has(entry.path) ? "Đã tải offline" : "Chưa tải";
      info.append(element("strong", label(entry.title)));
      if (entry.category) info.append(element("small", label(entry.category)));
      info.append(element("small", count + chunks + " · " + state));
      const open = element("button", quiz ? "Làm bài" : "Mở bộ từ");
      open.className = "primary";
      open.type = "button";
      open.onclick = () => openEntry(entry, open);
      row.append(info, open);
      list.appendChild(row);
    }
    if (!list.childElementCount) {
      list.append(element("p", items.length ? "Không tìm thấy tài liệu phù hợp." : "Kho chưa có tài liệu."));
    }
    results.replaceChildren(list);
  }

  async function request(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(path, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.text();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function load(entry) {
    const saved = await cache?.match(entry.path);
    if (saved) return saved.json();
    const text = await request(entry.path);
    const data = JSON.parse(text);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (hash !== entry.contentHash) throw new Error("Tệp đã thay đổi.");
    if (cache) {
      try {
        await cache.put(entry.path, new Response(text));
        available.add(entry.path);
      } catch {
        message.textContent = "Thiết bị thiếu chỗ lưu. Bạn vẫn có thể mở bài khi có mạng.";
      }
    }
    return data;
  }

  function getLesson(entry) {
    if (!inflight.has(entry.path)) {
      inflight.set(entry.path, load(entry).finally(() => inflight.delete(entry.path)));
    }
    return inflight.get(entry.path);
  }

  async function openEntry(entry, open) {
    if (opening) return;
    opening = true;
    open.disabled = true;
    message.textContent = "";
    try {
      const lesson = await getLesson(entry);
      if (dialog.open && await window.openLesson(lesson, entry) !== false) dialog.close();
    } catch (error) {
      message.textContent = "Chưa mở được tài liệu. " + error.message + " Hãy thử cập nhật lại kho.";
    } finally {
      opening = false;
      open.disabled = false;
    }
  }

  async function readIndex() {
    const index = JSON.parse(await request(indexPath));
    const prefix = "/" + folder + "/";
    if (index.app !== app || index.schemaVersion !== 1 || !Array.isArray(index.items) ||
        index.items.some(item => !/^[0-9a-f]{64}$/.test(item.contentHash) ||
          item.path !== prefix + item.contentHash + ".json")) {
      throw new Error("Sai định dạng danh mục.");
    }
    return index;
  }

  async function sync() {
    cache = await window.caches?.open(cacheName).catch(() => null);
    let previous = items;
    available.clear();
    if (cache) {
      for (const key of await cache.keys()) available.add(new URL(key.url).pathname);
      const snapshot = await cache.match(indexPath);
      if (snapshot) previous = await snapshot.json();
      updateItems(previous);
    }
    if (!navigator.onLine) {
      status.textContent = "Đang ngoại tuyến. Chỉ mở được bài đã tải.";
      return;
    }
    const index = await readIndex();
    const latest = index.items;
    const ids = new Set(latest.map(entry => entry.id));
    const invalid = new Set(index.skipped);
    // Keep a local copy when a published file becomes malformed. Deliberate deletions
    // are distinct from validation failures and remove the catalog item.
    for (const old of previous) {
      if (!ids.has(old.id) && invalid.has(old.source) && available.has(old.path)) {
        latest.push(old);
        message.textContent = "Một số tệp bị lỗi. Kho đang dùng bản hợp lệ gần nhất.";
      }
    }
    updateItems(latest);
    if (!cache) {
      status.textContent = "Trình duyệt chưa hỗ trợ lưu kho offline.";
      return;
    }
    const older = new Map(previous.map(entry => [entry.id, entry]));
    // Publish the list with previous local copies until the new files are complete.
    function snapshot() {
      return latest.map(entry => {
        const old = older.get(entry.id);
        return !available.has(entry.path) && old && available.has(old.path) ? old : entry;
      });
    }
    async function persist() {
      const saved = snapshot();
      await cache.put(indexPath, new Response(JSON.stringify(saved)));
      return saved;
    }
    await persist();
    const queue = latest.filter(entry => !available.has(entry.path));
    const space = await navigator.storage?.estimate?.().catch(() => null);
    if (space && space.quota - space.usage < queue.reduce((bytes, entry) => bytes + entry.bytes, 0)) {
      message.textContent = "Có thể thiếu chỗ lưu. Hãy giải phóng dung lượng rồi cập nhật lại.";
    }
    let ready = latest.length - queue.length;
    let cursor = 0;
    async function download() {
      while (cursor < queue.length && navigator.onLine) {
        const entry = queue[cursor++];
        try {
          await getLesson(entry);
          if (available.has(entry.path)) ready++;
        } catch (error) {
          console.warn(entry.source, error.message);
        }
        status.textContent = "Đã tải " + ready + "/" + latest.length + (quiz ? " đề" : " bộ từ");
      }
    }
    await Promise.all([download(), download(), download()]);
    const retained = await persist();
    updateItems(retained);
    const keep = new Set([indexPath, ...retained.map(row => row.path)]);
    for (const key of await cache.keys()) {
      if (!keep.has(new URL(key.url).pathname)) await cache.delete(key);
    }
    if (!latest.length) status.textContent = "Kho đã cập nhật.";
    else if (ready === latest.length) status.textContent = "Sẵn sàng học offline · " + ready + "/" + latest.length;
    else status.textContent = "Đã tải " + ready + "/" + latest.length + ". Đang giữ bản cũ nếu có. Bấm cập nhật để thử lại.";
  }

  async function update() {
    if (busy) return;
    busy = refresh.disabled = true;
    message.textContent = "";
    status.textContent = "Đang kiểm tra kho…";
    try {
      if (navigator.locks) await navigator.locks.request(cacheName, sync);
      else await sync();
    } catch (error) {
      console.warn("Kho học liệu", error.message);
      status.textContent = "Chưa cập nhật được. Kiểm tra kết nối, dung lượng rồi thử lại.";
    } finally {
      busy = refresh.disabled = false;
      render();
    }
  }

  button.addEventListener("click", () => {
    updateItems(items);
    dialog.showModal();
  });
  dialog.addEventListener("keydown", event => event.stopPropagation());
  find("#libraryClose").onclick = () => dialog.close();
  search.oninput = category.onchange = render;
  refresh.onclick = update;
  window.addEventListener("online", update);
  window.addEventListener("offline", () => {
    status.textContent = "Đang ngoại tuyến. Chỉ mở được bài đã tải.";
  });
  update();
})();
