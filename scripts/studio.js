(() => {
  const quiz = window.studyApp === 'quiz';
  const local = location.protocol === 'file:';
  const images = local ? 'home/assets/' : '/backgrounds/';
  const key = window.studyApp + '-studio-v1';
  const themeKey = quiz ? 'kt_html_v3_theme' : 'zh_vocab_reader_theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const byId = id => document.getElementById(id);
  const titles = ['Mặc định', 'Giấy Tuyên Thành', 'Sơn thủy', 'Trúc lâm', 'Mai tuyết', 'Hồ sen', 'Thư phòng', 'Nguyệt dạ', 'Thủy mặc', 'Nền trơn'];
  const defaults = {
    paper: 0, intensity: quiz ? 26 : 42, blur: 0, brightness: 100,
    panel: 97, han: quiz ? 22 : 34, py: 16, vi: 15, spacing: 1.7,
    width: quiz ? 1120 : 1040, quiet: false, fade: false, minutes: quiz ? 50 : 25
  };
  const controls = [
    ['intensity','Độ hiện',0,100,'%'], ['blur','Độ mờ',0,20,'px'],
    ['brightness','Độ sáng',40,130,'%'], ['panel','Độ đục khung bài',92,100,'%'],
    ['han','Chữ Hán',16,48,'px'], ['py','Pinyin',13,30,'px'], ['vi','Tiếng Việt',13,26,'px'],
    ['spacing','Giãn dòng',1.4,2.4,'',0.1], ['width','Vùng đọc',680,1450,'px',10]
  ];
  const css = document.createElement('style');
  css.textContent = `
    body { isolation:isolate; }
    #studyBackdrop { position:fixed; inset:-20px; background:center / cover no-repeat; pointer-events:none; z-index:-1 }
    body.studyPaper { background-color:var(--paperBase); }
    body.studyPaper :is(.card,.q-card,.empty-state,.chunk-card) {
      background-color:color-mix(in srgb,var(--surface) var(--paperPanel),transparent);
    }
    body.studyPaper .card.is-speaking { background:var(--warm-light); }
    body.studyQuiet :is(.subtitle,.badges,.title-group p,.kbd-tip) { display:none }
    body.studyQuiet header { position:static }
    body.studyQuiet header button:not(#studioButton,#btnAutoPlay,#btnGrade,#btnImport,#libraryButton,#btnDrawer), body.studyQuiet .deck-bar { display:none }
    body.studyQuiet .cluster-tabs button { display:inline-flex !important; }
    #studioDialog {
      width:min(450px,100vw); height:100dvh; max-height:100dvh; max-width:100vw;
      margin:0 0 0 auto; padding:0; color:var(--text,var(--ink)); background:var(--surface);
      border:none; box-shadow:0 0 60px #00191030; font:15px/1.5 system-ui,sans-serif;
      --jade:var(--primary,var(--accent)); --sub:var(--muted,var(--ink-muted)); overscroll-behavior:contain;
    }
    #studioDialog::backdrop { background:#04191359 }
    #studioDialog button { min-height:34px; justify-content:center }
    #studioDialog :is(select,input) { accent-color:var(--jade); min-width:0; max-width:100% }
    #studioDialog :is(select,input[type=number]) { background:var(--surface); color:inherit; border:1px solid var(--border); padding:7px; border-radius:8px }
    .studioHead { position:sticky; top:0; z-index:5; background:var(--surface); padding:16px 18px 10px; border-bottom:1px solid var(--border) }
    .studioHead h2 { font:600 19px/1.3 system-ui; margin:0 }
    .studioRow { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:space-between }
    .studioTabs { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; margin-top:12px }
    .studioTabs button { padding:5px; font-size:13px }
    #studioDialog [aria-pressed=true] { background:var(--accent-light,var(--primary-soft)); color:var(--jade); border-color:var(--jade); font-weight:600 }
    #studioDialog [data-pane] { padding:16px 18px max(28px,env(safe-area-inset-bottom)); }
    #studioDialog .studioGroup { display:grid; gap:13px; margin-bottom:18px }
    #studyPapers { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px }
    #studyPapers button { display:grid; grid-template-columns:1fr; gap:4px; padding:4px 4px 6px; overflow:hidden; font-size:13px }
    #studyPapers img { height:68px; width:100%; object-fit:cover; border-radius:5px }
    .studyRange { display:grid; grid-template-columns:1fr auto; gap:3px; font-size:14px }
    .studyRange input { grid-column:1/-1; margin:0; width:100% }
    .studyRange output, #studioDialog small { color:var(--sub); font-size:13px }
    #studyTime { text-align:center; font:500 48px/1.3 ui-monospace,monospace; color:var(--jade) }
    #studioClock { font-variant-numeric:tabular-nums }
    #studioDialog .studioRow button { flex:1 1 auto }
    #studioDialog #closeStudio { flex:0 0 auto }
    #studioDialog p { margin:0 }
    #studioDialog details > summary { cursor:pointer; font-weight:600; margin:0 0 12px }
    #studioDialog input[type=checkbox] { margin-right:6px }
    @media (max-width:650px) {
      #studioDialog { width:100vw; height:82dvh; margin:auto 0 0; border-radius:20px 20px 0 0 }
      .studioHead { padding:14px 14px 10px }
      #studioDialog [data-pane] { padding-inline:14px }
    }
    @media (prefers-reduced-motion:reduce) {
      *, *::before, *::after { transition:none !important; animation:none !important; scroll-behavior:auto !important }
    }
  `;
  document.head.append(css);
  const typography = document.createElement('style');
  document.head.append(typography);
  const backdrop = document.createElement('div');
  backdrop.id = 'studyBackdrop';
  document.body.prepend(backdrop);
  const dialog = document.createElement('dialog');
  dialog.id = 'studioDialog';
  dialog.setAttribute('aria-labelledby', 'studioTitle');
  dialog.innerHTML = `
    <div class="studioHead">
      <div class="studioRow"><h2 id="studioTitle">Không gian học tập</h2><button id="closeStudio">Đóng</button></div>
      <div class="studioTabs">
        <button data-tab="look">Giao diện</button>
        <button data-tab="audio">Âm thanh</button>
        <button data-tab="focus">Tập trung</button>
      </div>
    </div>
    <section data-pane="look">
      <div class="studioGroup">
        <label class="studioRow">Chế độ
          <select id="studyTheme"><option value="system">Theo hệ thống</option><option value="light">Ban ngày</option><option value="dark">Ban đêm</option></select>
        </label>
        <div id="studyPapers">${titles.map((title,i) =>
          '<button data-paper="' + i + '">' + (i > 0 && i < 9 ? '<img loading="lazy" alt="" src="' + images + i + '-thumb.webp">' : '') + title + '</button>'
        ).join('')}</div>
        <div class="studioRow"><button id="pickPaper">Ảnh cá nhân</button><button id="usePaper">Dùng ảnh đã lưu</button><button id="deletePaper">Xóa ảnh</button></div>
        <input id="paperFile" type="file" accept="image/*" hidden>
        <small id="paperState" role="status"></small>
      </div>
      <details open><summary>Ánh sáng và chữ</summary><div class="studioGroup">
        ${controls.map(([id, title, min, max, unit, step=1]) =>
          '<label class="studyRange">' + title + '<output></output><input type="range" data-range="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '"></label>'
        ).join('')}
      </div></details>
      <div class="studioGroup">
        <button id="resetView">Khôi phục giao diện mặc định</button>
        <div class="studioRow" id="artTools"><button id="downloadArt">Tải 8 nền offline</button><button id="clearArt">Dọn nền offline</button></div>
        <small id="artInfo" role="status"></small>
      </div>
    </section>
    <section data-pane="audio" id="studioAudio" hidden></section>
    <section data-pane="focus" hidden>
      <div class="studioGroup">
        <label class="studioRow">Cấu hình
          <select id="studyPreset">
            <option value="custom">Tùy chỉnh cá nhân</option>
            <option value="exam">Thi thử nghiêm túc</option>
            <option value="deep">Học sâu</option>
            <option value="read">Luyện đọc thư giãn</option>
            <option value="night">Học ban đêm</option>
          </select>
        </label>
        <small id="presetHint"></small>
        <label><input type="checkbox" id="quietMode">Thu gọn thanh công cụ</label>
        <output id="studyTime"></output>
        <div class="studioRow">${[15,25,45,50,60,90].map(n=>'<button data-duration="'+n+'">'+n+'</button>').join('')}</div>
        <label class="studioRow">Số phút <input type="number" id="studyMinutes" min="1" max="720" step="1"></label>
        <label><input type="checkbox" id="fadeEnd">Giảm dần âm thanh khi hết giờ</label>
        <div class="studioRow"><button id="studyStart" class="primary">Bắt đầu</button><button id="studyStop">Kết thúc</button></div>
        <small id="studyNotice" role="status"></small>
      </div>
    </section>`;
  document.body.append(dialog);
  const open = byId('studioButton');
  open.hidden = false;
  open.innerHTML = 'Không gian học tập<span id="studioClock"></span>';
  open.onclick = () => window.openStudio('look');
  byId('closeStudio').onclick = () => dialog.close();
  const tabs = dialog.querySelectorAll('[data-tab]');
  window.openStudio = tab => {
    if (!dialog.open) dialog.showModal();
    tabs.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tab === tab)));
    dialog.querySelectorAll('[data-pane]').forEach(pane => pane.hidden = pane.dataset.pane !== tab);
    dialog.scrollTop = 0;
    byId('studyTheme').value = read(themeKey) || 'system';
    if (tab === 'look') showUsage();
  };
  tabs.forEach(btn => btn.onclick = () => window.openStudio(btn.dataset.tab));

  function read(name) {
    try { return localStorage.getItem(name); } catch { return null; }
  }
  function save(name, value) {
    try { localStorage.setItem(name, JSON.stringify(value)); }
    catch { byId('paperState').textContent = 'Bộ nhớ đầy. Thiết lập này chỉ dùng trong phiên hiện tại.'; }
  }
  function restore(name) {
    try { return JSON.parse(read(name)) || {}; } catch { return {}; }
  }

  function changeTheme(choice) {
    const automatic = choice === 'system';
    try {
      if (automatic) localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, choice);
    } catch {}
    const theme = automatic ? (system.matches ? 'dark' : 'light') : choice;
    root.dataset.theme = theme;
    byId('studyTheme').value = choice;
    if (quiz) renderThemeButton();
    else renderReaderTheme();
  }
  byId('studyTheme').onchange = event => changeTheme(event.target.value);
  system.addEventListener?.('change', () => { if (!read(themeKey)) changeTheme('system'); });

  let settings = { ...defaults, ...restore(key) };
  let personal;
  const sliders = dialog.querySelectorAll('[data-range]');
  const papers = dialog.querySelectorAll('[data-paper]');
  function paint() {
    const { paper, intensity, blur, brightness, panel, han, py, vi, spacing, width } = settings;
    const url = paper === -1 ? personal : paper > 0 && paper < 9 ? images + paper + '.webp' : '';
    backdrop.style.backgroundImage = url ? 'url("' + url + '")' : 'none';
    backdrop.style.opacity = intensity / 100;
    backdrop.style.filter = 'blur(' + blur + 'px) brightness(' + brightness + '%)';
    document.body.classList.toggle('studyPaper', paper !== 0);
    document.body.classList.toggle('studyQuiet', settings.quiet);
    root.style.setProperty('--paperPanel', panel + '%');
    const text = [];
    if (han !== defaults.han) text.push('body :is(.q-prompt.zh,.passage-text,.char-btn,.sentence-zh,.chunk-pill,.opt-btn) {font-size:' + han + 'px !important}');
    if (py !== defaults.py) text.push('body :is(.pinyin,.sentence-py,.py,.q-pinyin) {font-size:' + py + 'px !important}');
    if (vi !== defaults.vi) text.push('body :is(.meaning,.lyric-vi,.ex-vi,.feedback-box,.vi-prompt,.q-sub,.hint-box) {font-size:' + vi + 'px !important}');
    if (spacing !== defaults.spacing) text.push('main :is(.q-prompt,.passage-text,.meaning,.pinyin,.sentence-zh,.feedback-box,.opt-btn,.char-btn) {line-height:' + spacing + ' !important}');
    if (width !== defaults.width) text.push('body main.container {max-width:' + width + 'px}');
    typography.textContent = ':root {--paperBase:' + (paper === 9 ? '#f1f4f2' : '#f6f2e8') + '} [data-theme=dark] body {--paperBase:#0b1720} ' + text.join('\n');
    sliders.forEach((input,i) => {
      input.value = settings[input.dataset.range];
      input.previousElementSibling.textContent = input.value + controls[i][4];
    });
    papers.forEach(btn => btn.setAttribute('aria-pressed', String(+btn.dataset.paper === paper)));
    byId('quietMode').checked = settings.quiet;
    byId('fadeEnd').checked = settings.fade;
    byId('usePaper').hidden = !personal;
    byId('deletePaper').hidden = !personal;
  }
  function customize(delta) {
    Object.assign(settings, delta);
    save(key, settings);
    paint();
  }
  papers.forEach(btn => btn.onclick = () => {
    const paper = +btn.dataset.paper;
    if (paper === 7) changeTheme('dark');
    customize({ paper });
  });
  sliders.forEach(input => input.oninput = () => customize({ [input.dataset.range]: +input.value }));
  byId('quietMode').onchange = e => customize({ quiet: e.target.checked });
  byId('fadeEnd').onchange = e => customize({ fade: e.target.checked });
  byId('resetView').onclick = () => {
    changeTheme('system');
    customize({ ...defaults, minutes:settings.minutes, fade:settings.fade });
  };
  paint();

  function photoStore(action, file) {
    return new Promise((resolve, reject) => {
      const db = indexedDB.open(key, 1);
      db.onupgradeneeded = () => db.result.createObjectStore('art');
      db.onerror = () => reject(db.error);
      db.onsuccess = () => {
        const tx = db.result.transaction('art', action === 'get' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('art');
        const request = action === 'put' ? store.put(file, 'personal') : store[action]('personal');
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
        db.result.close();
      };
    });
  }
  function setPhoto(file) {
    if (personal) URL.revokeObjectURL(personal);
    personal = file ? URL.createObjectURL(file) : null;
    byId('paperState').textContent = file ? 'Ảnh cá nhân · ' + Math.ceil(file.size / 1024) + ' KiB' : '';
    paint();
  }
  photoStore('get').then(setPhoto).catch(() => {});
  byId('pickPaper').onclick = () => byId('paperFile').click();
  byId('usePaper').onclick = () => customize({ paper:-1 });
  byId('paperFile').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      image.close();
      await photoStore('put', file);
      setPhoto(file);
      customize({ paper:-1 });
    } catch { byId('paperState').textContent = 'Không thể lưu. Kiểm tra định dạng ảnh và dung lượng trống.'; }
  };
  byId('deletePaper').onclick = async () => {
    try {
      await photoStore('delete');
      setPhoto(null);
      if (settings.paper === -1) customize({ paper:0 });
    } catch { byId('paperState').textContent = 'Chưa xóa được ảnh.'; }
  };

  const info = byId('artInfo');
  async function artCaches() {
    return (await caches.keys()).filter(name => name.startsWith('study-art-' + window.studyApp + '-'));
  }
  async function showUsage() {
    if (local || !window.caches) return;
    let bytes = 0;
    let count = 0;
    try {
      for (const name of await artCaches()) {
        const cache = await caches.open(name);
        for (const request of await cache.keys()) {
          const response = await cache.match(request);
          if (!response) continue;
          bytes += (await response.blob()).size;
          if (!request.url.endsWith('-thumb.webp')) count++;
        }
      }
      info.textContent = count + '/8 nền đã lưu · ' + (bytes / 1048576).toFixed(2) + ' MiB';
    } catch { info.textContent = 'Trình duyệt đang chặn lưu nền.'; }
  }
  byId('artTools').hidden = local || !navigator.serviceWorker || !window.caches;
  byId('downloadArt').onclick = async () => {
    const btn = byId('downloadArt');
    btn.disabled = true;
    try {
      if (!navigator.serviceWorker.controller) throw Error('Chờ ứng dụng sẵn sàng rồi thử lại.');
      for (let i=1; i<=8; i++) {
        info.textContent = 'Đang tải nền ' + i + '/8';
        for (const ext of ['.webp','-thumb.webp']) {
          const file = await fetch(images + i + ext, {cache:'reload'});
          if (!file.ok || !file.headers.get('content-type')?.startsWith('image/')) throw Error('Thiếu ảnh ' + i);
        }
      }
      await showUsage();
    } catch (error) { info.textContent = 'Tải chưa xong. ' + error.message; }
    finally { btn.disabled = false; }
  };
  byId('clearArt').onclick = async () => {
    for (const name of await artCaches()) await caches.delete(name);
    await showUsage();
  };

  const timerKey = key + '-timer';
  const timer = restore(timerKey);
  const minutes = byId('studyMinutes');
  minutes.value = settings.minutes;
  function setMinutes(value) {
    if (timer.end || timer.left) return;
    settings.minutes = value;
    minutes.value = value;
    save(key, settings);
    tick();
  }
  minutes.onchange = () => setMinutes(minutes.checkValidity() && minutes.value ? +minutes.value : settings.minutes);
  dialog.querySelectorAll('[data-duration]').forEach(btn => btn.onclick = () => setMinutes(+btn.dataset.duration));
  const presets = {
    exam: [1,10,'light','off',50,'Âm thanh tắt.'],
    deep: [8,24,'light','brown',50,'Gợi ý Brown Noise hoặc 40 Hz.'],
    read: [3,42,'light','stream',25,'Gợi ý tiếng suối.'],
    night: [7,38,'dark','rain',25,'Gợi ý tiếng mưa.']
  };
  byId('studyPreset').onchange = event => {
    const name = event.target.value;
    if (name === 'custom') {
      const custom = restore(key + '-custom');
      if (custom.view) {
        customize({ ...custom.view, minutes:settings.minutes });
        changeTheme(custom.theme);
        setMinutes(custom.view.minutes);
      }
      byId('presetHint').textContent = '';
      return;
    }
    if (!byId('presetHint').textContent) save(key + '-custom', { view:settings, theme:read(themeKey) || 'system' });
    const [paper,intensity,theme,sound,duration,hint] = presets[name];
    changeTheme(theme);
    customize({ paper, intensity, quiet:name === 'exam' || name === 'deep' });
    byId('presetHint').textContent = hint;
    setMinutes(duration);
    window.studyAudio?.suggest(sound);
  };
  function finish(done) {
    timer.end = timer.left = 0;
    save(timerKey,timer);
    if (done) {
      if (settings.fade) window.studyAudio?.fadeOut();
      const message = 'Đã hết giờ tập trung. Bạn có thể nghỉ một lát.';
      byId('studyNotice').textContent = message;
      showToast(message);
    }
  }
  function tick() {
    if (timer.end && timer.end <= Date.now()) finish(true);
    const running = !!timer.end;
    const active = !!(running || timer.left);
    const ms = running ? timer.end - Date.now() : timer.left || settings.minutes * 60000;
    const seconds = Math.ceil(ms / 1000);
    const label = Math.floor(seconds / 60).toString().padStart(2,'0') + ':' + (seconds % 60).toString().padStart(2,'0');
    byId('studioClock').textContent = active ? ' · ' + label : '';
    byId('studyTime').textContent = label;
    byId('studyStart').textContent = running ? 'Tạm dừng' : active ? 'Tiếp tục' : 'Bắt đầu';
    minutes.disabled = active;
    dialog.querySelectorAll('[data-duration]').forEach(btn => btn.disabled = active);
  }
  byId('studyStart').onclick = () => {
    byId('studyNotice').textContent = '';
    if (timer.end) {
      timer.left = Math.max(1,timer.end - Date.now());
      timer.end = 0;
    } else {
      timer.end = Date.now() + (timer.left || settings.minutes * 60000);
      timer.left = 0;
    }
    save(timerKey,timer);
    tick();
  };
  byId('studyStop').onclick = () => { finish(false); tick(); };
  tick();
  setInterval(() => { if (timer.end) tick(); }, 500);
  document.addEventListener('visibilitychange', tick);

  if (local) return;
  const install = byId('installApp');
  const standalone = matchMedia('(display-mode: standalone)');
  let prompt;
  function updateInstall() {
    install.hidden = standalone.matches || !!navigator.standalone;
  }
  updateInstall();
  standalone.addEventListener?.('change', updateInstall);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
    updateInstall();
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; });
  install.onclick = async () => {
    if (prompt) {
      const current = prompt;
      prompt = null;
      await current.prompt();
    } else {
      alert('iPhone/iPad: mở bằng Safari, chọn Chia sẻ → Thêm vào MH chính.\nAndroid hoặc máy tính: mở menu trình duyệt → Cài ứng dụng hoặc Thêm vào màn hình chính.');
    }
  };
  if (!navigator.serviceWorker) return;
  const updater = byId('updateApp');
  navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'}).then(reg => {
    function offerUpdate() {
      if (!reg.waiting || !navigator.serviceWorker.controller) return;
      updater.hidden = false;
      updater.onclick = () => {
        if (!confirm('Tải lại trang để cập nhật? Hãy lưu nội dung đang nhập trước.')) return;
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
        reg.waiting?.postMessage('activate');
      };
    }
    offerUpdate();
    reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', offerUpdate));
    navigator.serviceWorker.ready.then(() => {
      if (settings.paper > 0 && settings.paper < 9) fetch(images + settings.paper + '.webp').catch(() => {});
    });
  }).catch(() => {
    info.textContent = 'Chưa cài được chế độ offline. Hãy kiểm tra mạng và mở lại trang.';
  });
})();
