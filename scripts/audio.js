(() => {
  const panel = document.getElementById('studioAudio');
  const key = 'hoc-trung-audio-' + window.studyApp;
  const byId = id => document.getElementById('music-' + id);
  panel.innerHTML = `
    <style>
      #studioAudio .music-row,#music-dock .music-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:7px 0}
      #studioAudio :is(input,select){max-width:100%;box-sizing:border-box;min-width:0}
      #studioAudio select,#music-youtube input[type=url]{width:100%;padding:8px}
      #studioAudio p{font-size:14px;margin:6px 0;overflow-wrap:anywhere}
      #studioAudio [hidden],#music-dock[hidden],#music-dock [hidden]{display:none!important}
      #music-dock{position:fixed;bottom:env(safe-area-inset-bottom,0);left:8px;max-width:calc(100% - 16px);background:var(--surface,#fff);border:1px solid var(--border,#ccc);padding:0 6px;z-index:74;border-radius:12px;font-size:13px;box-shadow:0 2px 12px #0002}
      #music-dock iframe{display:block;width:min(355px,calc(100vw - 32px));height:200px;border:0}
      #music-dock button{font-size:13px;padding:6px}
      #music-name{max-width:min(32vw,185px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      #music-dock input[type=range]{width:90px}
      body:has(#music-dock:not([hidden]))::after{content:"";display:block;height:var(--music-height,75px);pointer-events:none}
      html:has(#music-dock:not([hidden])){scroll-padding-bottom:var(--music-height,75px)}
      .music-row input[type=range]{flex:1;min-width:60px}
    </style>
    <label>Nguồn âm thanh
      <select id="music-source">
        <option value="off">Tắt âm thanh</option>
        <optgroup label="Nhạc cụ mô phỏng">
          <option value="qin">Cổ cầm · 古琴</option><option value="zheng">Cổ tranh · 古筝</option>
          <option value="flute">Sáo trúc · 竹笛</option><option value="song">Cổ phong không lời</option>
        </optgroup>
        <optgroup label="Thiên nhiên mô phỏng">
          <option value="rain">Mưa trên mái ngói</option><option value="stream">Suối rừng trúc</option>
          <option value="wind">Gió qua lá trúc</option><option value="room">Mưa bên thư phòng</option>
          <option value="birds">Suối và chim rừng</option>
        </optgroup>
        <optgroup label="Âm đều">
          <option value="white">White noise</option><option value="pink">Pink noise</option><option value="brown">Brown noise</option>
        </optgroup>
        <optgroup label="40 Hz · Thử nghiệm">
          <option value="sine">Sóng sin thuần 40 Hz</option>
          <option value="am">Âm 220 Hz điều biến biên độ 40 Hz</option>
          <option value="beats">Binaural 40 Hz · Trái 200 Hz, phải 240 Hz</option>
        </optgroup>
        <option value="file">Nhạc cá nhân</option><option value="yt">YouTube · Có mạng</option>
      </select>
    </label>
    <p id="music-tip"></p>
    <section id="music-files" hidden>
      <label class="music-row"><input type="checkbox" id="music-save">Lưu các tệp mới để nghe ngoại tuyến</label>
      <input id="music-upload" aria-label="Thêm nhạc" type="file" accept="audio/*,.flac,.m4a,.aac" multiple>
      <select id="music-list" aria-label="Danh sách phát"></select>
      <div class="music-row">
        <button id="music-prev">Trước</button><button id="music-next">Tiếp</button>
        <button id="music-remove">Xóa bài</button><button id="music-clear">Xóa tất cả</button>
      </div>
      <select id="music-order" aria-label="Thứ tự phát">
        <option value="normal">Theo thứ tự</option><option value="one">Lặp một bài</option>
        <option value="all">Lặp danh sách</option><option value="random">Ngẫu nhiên</option>
      </select>
      <div class="music-row"><input type="range" aria-label="Vị trí trong bài" min="0" max="1" value="0" step="0.1" id="music-seek"><output id="music-time"></output></div>
    </section>
    <section id="music-youtube" hidden>
      <input id="music-url" type="url" placeholder="Dán liên kết video hoặc playlist YouTube" aria-label="Đường dẫn YouTube">
      <div class="music-row"><label><input id="music-loop" type="checkbox"> Lặp</label><button id="music-add">Lưu yêu thích</button></div>
      <select id="music-links" aria-label="Liên kết yêu thích"></select>
      <div class="music-row"><button id="music-rename">Đổi tên</button><button id="music-delete">Xóa liên kết</button></div>
      <p>Đóng bảng cài đặt để thao tác trực tiếp với trình phát YouTube.</p>
    </section>
    <div class="music-row"><button id="music-play">Phát</button><button id="music-stop">Dừng</button><button id="music-mute">Tắt tiếng</button></div>
    <label class="music-row">Âm lượng <input type="range" min="0" max="100" id="music-volume"><output id="music-percent"></output></label>
    <label>Khi nghe tiếng Trung
      <select id="music-duck"><option value="lower">Giảm nhạc nền</option><option value="pause">Tạm dừng nhạc</option><option value="keep">Giữ âm lượng</option></select>
    </label>
    <div class="music-row">
      <label>Hẹn tắt sau <input type="number" min="1" max="720" value="30" id="music-minutes" style="width:68px"> phút</label>
      <button id="music-sleep">Hẹn tắt</button><output id="music-left"></output>
    </div>
    <p id="music-info" role="status"></p>
    <p id="music-size"></p>`;
  const dock = document.createElement('aside');
  dock.hidden = true;
  dock.id = 'music-dock';
  dock.innerHTML = `<div id="music-screen"></div><div class="music-row">
    <button id="music-name" title="Mở âm thanh"></button>
    <button id="music-toggle"></button><button id="music-miniMute"></button>
    <span id="music-remaining"></span><button id="music-more" aria-label="Thu gọn hoặc mở rộng">+</button>
    </div><div class="music-row" id="music-details" hidden>
    <label>Âm lượng <input type="range" id="music-level" min="0" max="100"></label><button id="music-end">Dừng</button></div>`;
  document.body.append(dock);
  for (const element of [panel, dock]) {
    element.querySelectorAll('button').forEach(button => button.type = 'button');
    element.addEventListener('keydown', event => event.stopPropagation());
  }
  new ResizeObserver(() => document.documentElement.style.setProperty('--music-height', dock.offsetHeight + 18 + 'px')).observe(dock);
  const source = byId('source');
  const list = byId('list');
  let media;
  const tracks = [];
  const links = byId('links');
  const url = byId('url');
  const duck = byId('duck');
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const favorites = Array.isArray(prefs.links) ? prefs.links : [];
  let volume = Number.isFinite(prefs.volume) ? prefs.volume : 12;
  let muted = false;
  let playing = false;
  let speech = false;
  let suspended = false;
  let ending = 0;
  let sleepTick;
  let fadeTimer;
  let fade = 1;
  let generation = 0;
  let context, master, currentFile, video, youtubeAPI;
  let videoReady = false;
  duck.value = prefs.duck || 'lower';
  function message(text) { byId('info').textContent = text; }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({volume, duck: duck.value, links: favorites}));
    } catch { message('Trình duyệt chưa lưu được tuỳ chọn.'); }
  }
  function clock(seconds) {
    const n = Math.max(0, Math.ceil(seconds || 0));
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }
  function setGain() {
    const level = muted ? 0 : volume * fade * (speech && duck.value === 'lower' ? 1/6 : 1);
    if (master) master.gain.setTargetAtTime(level / 100, context.currentTime, 0.04);
    if (videoReady) video.setVolume(Math.round(level));
    byId('level').value = byId('volume').value = volume;
    byId('percent').textContent = volume + '%';
    byId('miniMute').textContent = byId('mute').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng';
  }
  function display() {
    const text = playing ? 'Tạm dừng' : 'Phát';
    byId('play').textContent = byId('toggle').textContent = text;
    byId('name').textContent = currentFile?.name || source.selectedOptions[0].textContent;
    dock.hidden = !context && !video;
    byId('play').disabled = source.value === 'off';
    setGain();
  }

  // A finite, seamless noise loop and scheduled notes keep synthesis local.
  function synthesize(kind, ctx, out) {
    function oscillator(frequency, node, start = ctx.currentTime) {
      const wave = ctx.createOscillator();
      wave.frequency.value = frequency;
      wave.connect(node);
      wave.start(start);
      return wave;
    }
    if (kind === 'beats') {
      const stereo = ctx.createChannelMerger(2);
      stereo.connect(out);
      [200, 240].forEach((hz, side) => {
        const input = ctx.createGain();
        input.connect(stereo, 0, side);
        oscillator(hz, input);
      });
      return;
    }
    if (kind === 'sine') return oscillator(40, out);
    if (kind === 'am') {
      const carrier = ctx.createGain();
      carrier.gain.value = 0.5;
      carrier.connect(out);
      const depth = ctx.createGain();
      depth.gain.value = 0.45;
      depth.connect(carrier.gain);
      oscillator(40, depth);
      oscillator(220, carrier);
      return;
    }
    const musical = ['qin','zheng','flute','song'].includes(kind);
    if (!musical) {
      const noise = ctx.createBufferSource();
      noise.buffer = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate);
      const samples = noise.buffer.getChannelData(0);
      let brown = 0, slow = 0, mid = 0, fast = 0;
      for (let i = 0; i < samples.length; i++) {
        const white = Math.random() * 2 - 1;
        brown = brown * 0.993 + white * 0.09;
        slow = slow * 0.99765 + white * 0.099046;
        mid = mid * 0.963 + white * 0.2965164;
        fast = fast * 0.57 + white * 1.0526913;
        const pink = (slow + mid + fast + white * 0.1848) * 0.18;
        let sample = pink;
        if (kind === 'brown' || kind === 'wind') sample = brown;
        if (kind === 'white' || kind === 'rain') sample = white * 0.55;
        samples[i] = sample * Math.min(1, i / 300, (samples.length - i) / 300);
      }
      noise.loop = true;
      const filters = {rain:4100,room:1150,stream:2700,wind:720,birds:1750};
      if (filters[kind]) {
        const filter = ctx.createBiquadFilter();
        filter.frequency.value = filters[kind];
        filter.connect(out);
        const drift = ctx.createGain();
        drift.gain.value = filters[kind] * (kind === 'wind' ? 0.7 : 0.22);
        drift.connect(filter.frequency);
        oscillator(kind === 'wind' ? 0.13 : 0.32, drift);
        noise.connect(filter);
      } else noise.connect(out);
      noise.start();
      if (!['birds','stream','rain','room'].includes(kind)) return;
    }
    function note(hz, time, duration, amplitude, glide, attack) {
      const level = ctx.createGain();
      level.connect(out);
      level.gain.setValueAtTime(0, time);
      level.gain.linearRampToValueAtTime(amplitude, time + attack);
      level.gain.exponentialRampToValueAtTime(0.00001, time + duration);
      const wave = oscillator(hz, level, time);
      wave.frequency.exponentialRampToValueAtTime(hz * glide, time + duration);
      wave.stop(time + duration);
      wave.onended = () => { wave.disconnect(); level.disconnect(); };
    }
    // Schedule against audio time so pausing the context freezes the phrase.
    const phrase = [0, 7, 12, 9, 7, 4, 2, 4, 7, 14, 12, 7, 4, 2, 0, -3];
    let step = 0;
    let time = ctx.currentTime;
    function schedule() {
      if (time < ctx.currentTime) time = ctx.currentTime;
      while (time < ctx.currentTime + 8) {
        if (musical) {
          const flute = kind === 'flute' || (kind === 'song' && step % 4 === 2);
          const hz = (flute ? 392 : kind === 'qin' ? 146.83 : 293.66) * 2 ** (phrase[step % phrase.length] / 12);
          const attack = flute ? 0.21 : 0.009;
          note(hz,time,flute ? 2.1 : 3.8,0.38,0.997,attack);
          note(hz*2.002,time,1.9,flute ? 0.03 : 0.16,1,attack);
          note(hz*3.001,time,1.3,0.055,1,attack);
          time += [1.4,0.7,1.4,1.4,0.7,1.4,0.7,2.1][step++ % 8];
        } else if (kind === 'birds') {
          note(2200,time,0.42,0.12,1.8,0.065);
          note(2800,time+0.28,0.46,0.08,0.67,0.07);
          time += 5 + Math.random() * 6;
        } else {
          note(450+Math.random()*1100,time,0.15,kind === 'room' ? 0.025 : 0.07,kind === 'stream' ? 1.9 : 0.85,0.004);
          time += 0.07 + Math.random()*0.32;
        }
      }
    }
    schedule();
    const loop = setInterval(schedule, 3000);
    ctx.onstatechange = () => {
      if (ctx.state === 'closed') clearInterval(loop);
    };
  }

  function changePlayback(active) {
    if (videoReady) {
      if (active) video.playVideo();
      else video.pauseVideo();
    }
    if (!context) return;
    if (active) {
      context.resume().catch(() => message('Hãy nhấn Phát để tiếp tục.'));
      if (currentFile) {
        const token = generation;
        media.play().catch(() => {
          if (token === generation && playing && !suspended) {
            stop();
            message('Trình duyệt chưa phát được tệp này.');
          }
        });
      }
    } else {
      media?.pause();
      context.suspend();
    }
  }
  function onSpeech(active) {
    speech = active;
    const hold = active && duck.value === 'pause';
    if (playing && suspended !== hold) {
      suspended = hold;
      changePlayback(!hold);
    }
    setGain();
  }
  function clearSleep() {
    ending = 0;
    clearInterval(sleepTick);
    byId('left').textContent = byId('remaining').textContent = '';
    byId('sleep').textContent = 'Hẹn tắt';
  }
  function stop(resetTimer = true) {
    generation++;
    clearInterval(fadeTimer);
    fade = 1;
    if (resetTimer) clearSleep();
    playing = suspended = videoReady = false;
    if (video) {
      video.destroy();
      video = null;
      byId('screen').replaceChildren();
    }
    if (context) {
      const old = context;
      master?.gain.setTargetAtTime(0, old.currentTime, 0.012);
      setTimeout(() => old.close(), 75);
      context = master = null;
    }
    if (currentFile) {
      media.ontimeupdate = media.onended = null;
      media.pause();
      URL.revokeObjectURL(media.src);
      media.removeAttribute('src');
      media.load();
      media = null;
      byId('time').textContent = '';
      byId('seek').value = 0;
      currentFile = null;
    }
    display();
  }
  function fadeOut() {
    clearInterval(fadeTimer);
    const end = Date.now() + 1800;
    fadeTimer = setInterval(() => {
      fade = Math.max(0, (end - Date.now()) / 1800);
      setGain();
      if (!fade) stop();
    }, 80);
  }
  function tick() {
    if (!ending) return;
    const left = ending - Date.now();
    byId('left').textContent = byId('remaining').textContent = clock(left/1000);
    if (left <= 0) {
      clearSleep();
      fadeOut();
    }
  }
  byId('sleep').onclick = () => {
    if (ending) return clearSleep();
    const minutes = byId('minutes').valueAsNumber;
    if (!(minutes >= 1 && minutes <= 720)) return message('Chọn từ 1 đến 720 phút.');
    ending = Date.now() + minutes * 60000;
    byId('sleep').textContent = 'Hủy hẹn';
    tick();
    sleepTick = setInterval(tick, 500);
  };

  function openStore() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(key,1);
      req.onupgradeneeded = () => req.result.createObjectStore('files',{autoIncrement:true});
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
    });
  }
  async function useStore(mode, action) {
    const db = await openStore();
    try {
      return await new Promise((resolve,reject) => {
        const tx = db.transaction('files', mode);
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        action(tx.objectStore('files'));
      });
    } finally { db.close(); }
  }
  function renderTracks(index = 0) {
    list.replaceChildren(...tracks.map(({file,id}) => new Option((id ? '↓ ' : '') + file.name)));
    list.selectedIndex = tracks.length ? Math.max(0, Math.min(index,tracks.length-1)) : -1;
    byId('size').textContent = 'Nhạc đã lưu trên thiết bị · ' + (tracks.reduce((sum,t) => sum + (t.id ? t.file.size : 0),0) / 1048576).toFixed(2) + ' MB';
  }
  const ready = useStore('readonly', store => {
    const request = store.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        tracks.push({file:cursor.value,id:cursor.key});
        cursor.continue();
      }
    };
  }).catch(() => message('Kho nhạc ngoại tuyến chưa khả dụng.')).then(() => renderTracks());
  byId('upload').onchange = async event => {
    const extra = Array.from(event.target.files, file => ({file}));
    event.target.value = '';
    const saveFiles = byId('save').checked;
    await ready;
    if (saveFiles) {
      try {
        const space = await navigator.storage?.estimate?.();
        if (space && space.quota - space.usage < extra.reduce((n,t) => n+t.file.size,0)) throw new Error();
        await useStore('readwrite', store => {
          for (const track of extra) store.add(track.file).onsuccess = e => track.id = e.target.result;
        });
      } catch {
        extra.forEach(t => delete t.id);
        message('Chưa đủ dung lượng hoặc quyền lưu. Các bài mới chỉ dùng trong phiên này.');
      }
    }
    const before = list.selectedIndex;
    tracks.push(...extra);
    renderTracks(before);
  };
  async function removeFiles(all) {
    await ready;
    const index = list.selectedIndex;
    if (index < 0 || (all && !confirm('Xóa tất cả các bài nhạc cá nhân?'))) return;
    const target = tracks[index];
    if (all || target.id) {
      try {
        await useStore('readwrite', store => all ? store.clear() : store.delete(target.id));
      } catch { return message('Xóa nhạc chưa thành công.'); }
    }
    if (currentFile && (all || target.file === currentFile)) stop();
    if (all) tracks.length = 0;
    else if (tracks.includes(target)) tracks.splice(tracks.indexOf(target),1);
    renderTracks(index);
  }
  byId('remove').onclick = () => removeFiles(false);
  byId('clear').onclick = () => removeFiles(true);
  function move(delta, ended = false) {
    const n = tracks.length;
    if (!n) return;
    const order = byId('order').value;
    let next = list.selectedIndex + delta;
    if (ended && order === 'one') next = list.selectedIndex;
    if (order === 'random' && n > 1) next = list.selectedIndex + 1 + Math.floor(Math.random() * (n - 1));
    if (ended && order === 'normal' && next >= n) return stop();
    list.selectedIndex = (next + n) % n;
    list.onchange();
  }
  function bindMedia() {
    media.onended = () => move(1,true);
    media.ontimeupdate = updateSeek;
  }
  list.onchange = () => {
    const resume = playing;
    stop(false);
    if (resume) start();
  };
  byId('prev').onclick = () => move(-1);
  byId('next').onclick = () => move(1);
  function updateSeek() {
    const duration = Number.isFinite(media.duration) ? media.duration : 0;
    byId('seek').max = duration;
    byId('seek').value = media.currentTime;
    byId('time').textContent = clock(media.currentTime) + ' / ' + clock(duration);
  }
  byId('seek').oninput = e => { if (currentFile) media.currentTime = e.target.valueAsNumber; };

  function parseVideo() {
    let link;
    try { link = new URL(url.value.trim()); } catch { return null; }
    if (!['https:', 'http:'].includes(link.protocol)) return null;
    const host = link.hostname.replace(/^(www|m|music)\./,'');
    const playlist = link.searchParams.get('list');
    let id;
    if (host === 'youtu.be') id = link.pathname.slice(1);
    else if (host === 'youtube.com') {
      if (link.pathname === '/watch') id = link.searchParams.get('v');
      else if (link.pathname.startsWith('/embed/')) id = link.pathname.split('/')[2];
      else if (link.pathname !== '/playlist') return null;
    } else return null;
    if (id && !/^[\w-]{11}$/.test(id)) return null;
    if (playlist && !/^[\w-]{2,120}$/.test(playlist)) return null;
    return id || playlist ? {id, playlist} : null;
  }
  function renderLinks(index = -1) {
    links.replaceChildren(new Option('Chọn từ mục yêu thích'),...favorites.map(item => new Option(item.name)));
    links.selectedIndex = index+1;
  }
  links.onchange = () => {
    stop(false);
    url.value = favorites[links.selectedIndex-1]?.url || '';
  };
  url.oninput = () => { stop(false); links.selectedIndex = 0; };
  byId('add').onclick = () => {
    if (!parseVideo()) return message('Kiểm tra lại đường dẫn YouTube.');
    const name = prompt('Tên yêu thích', url.value)?.trim();
    if (!name) return;
    favorites.push({name,url:url.value});
    renderLinks(favorites.length-1);
    persist();
  };
  byId('rename').onclick = () => {
    const index = links.selectedIndex-1;
    const item = favorites[index];
    if (!item) return;
    const name = prompt('Đổi tên', item.name)?.trim();
    if (name) { item.name = name; renderLinks(index); persist(); }
  };
  byId('delete').onclick = () => {
    if (links.selectedIndex < 1) return;
    favorites.splice(links.selectedIndex-1, 1);
    renderLinks();
    persist();
  };
  renderLinks();
  function loadYoutube() {
    if (window.YT?.Player) return Promise.resolve();
    if (!youtubeAPI) youtubeAPI = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(() => script.onerror(),15000);
      window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        youtubeAPI = null;
        reject(new Error('Không tải được YouTube. Hãy kiểm tra kết nối.'));
      };
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.append(script);
    });
    return youtubeAPI;
  }
  async function playVideo(token) {
    const item = parseVideo();
    if (!item) return message('Kiểm tra lại đường dẫn YouTube.');
    if (!navigator.onLine) return message('Cần kết nối mạng để phát YouTube.');
    message('Đang mở YouTube…');
    await loadYoutube();
    if (generation !== token) return;
    const element = document.createElement('div');
    byId('screen').append(element);
    dock.hidden = false;
    const vars = {playsinline:1};
    if (item.playlist) Object.assign(vars,{listType:'playlist',list:item.playlist});
    video = new YT.Player(element,{
      videoId:item.id || undefined, playerVars:vars, width:355,height:200,
      events:{
        onReady() {
          if (generation !== token) return;
          message('');
          videoReady = true;
          video.setLoop(byId('loop').checked);
          setGain();
          if (playing && !suspended && !document.hidden) video.playVideo();
        },
        onStateChange(e) {
          if (generation !== token || suspended) return;
          if (e.data === 1) {
            if (document.hidden) return video.pauseVideo();
            playing = true;
            onSpeech(speech);
          }
          if (e.data === 2) playing = false;
          if (e.data === 0) {
            if (byId('loop').checked && !item.playlist) video.playVideo();
            else playing = false;
          }
          display();
        },
        onAutoplayBlocked() {
          if (generation !== token) return;
          playing = false;
          display();
          message('Nhấn Phát trong trình phát YouTube.');
        },
        onError(e) {
          if (generation !== token) return;
          stop();
          message('Video bị hạn chế nhúng hoặc không khả dụng. Mã YouTube ' + e.data);
        }
      }
    });
  }
  byId('loop').onchange = e => { if (videoReady) video.setLoop(e.target.checked); };
  window.addEventListener('offline', () => {
    if (source.value === 'yt') { stop(); message('Đã mất kết nối YouTube.'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && video) { playing = false; changePlayback(false); display(); }
    tick();
  });

  async function start() {
    const kind = source.value;
    const token = ++generation;
    message('');
    if (kind === 'off') return;
    try {
      if (kind === 'yt') {
        await playVideo(token);
        if (!video || generation !== token) return;
      } else {
        if (kind === 'file' && !tracks[list.selectedIndex]) return message('Hãy chọn tệp nhạc.');
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        if (kind === 'file') {
          currentFile = tracks[list.selectedIndex].file;
          media = new Audio();
          bindMedia();
          media.src = URL.createObjectURL(currentFile);
          context.createMediaElementSource(media).connect(master);
        } else synthesize(kind,context,master);
      }
      playing = true;
      suspended = speech && duck.value === 'pause';
      changePlayback(!suspended);
      display();
    } catch (error) {
      if (token !== generation) return;
      stop();
      message('Không thể mở âm thanh. ' + error.message);
    }
  }
  function toggle() {
    if (!video && !context) return start();
    playing = !playing;
    suspended = speech && duck.value === 'pause';
    changePlayback(playing && !suspended);
    display();
  }
  function suggest(kind) {
    stop();
    source.value = kind;
    byId('files').hidden = kind !== 'file';
    byId('youtube').hidden = kind !== 'yt';
    byId('tip').textContent = ({
      beats:'Dùng tai nghe stereo để tách hai tần số. Độ chênh là 40 Hz.',
      sine:'Âm trầm đơn tần. Loa điện thoại có thể phát rất nhỏ.',
      am:'Âm 220 Hz có cường độ biến thiên 40 lần mỗi giây.'
    })[kind] || '';
    message('');
    display();
  }
  source.onchange = () => suggest(source.value);
  byId('play').onclick = byId('toggle').onclick = toggle;
  byId('stop').onclick = byId('end').onclick = () => stop();
  byId('miniMute').onclick = byId('mute').onclick = () => { muted = !muted; setGain(); };
  byId('level').oninput = byId('volume').oninput = e => {
    volume = e.target.valueAsNumber;
    muted = false;
    setGain();
    persist();
  };
  duck.onchange = () => { onSpeech(speech); persist(); };
  byId('name').onclick = () => window.openStudio('audio');
  byId('more').onclick = () => {
    const details = byId('details');
    details.hidden = !details.hidden;
    byId('more').textContent = details.hidden ? '+' : '−';
  };
  window.addEventListener('pagehide', () => stop());
  window.studyAudio = {
    onSpeechStart: () => onSpeech(true),
    onSpeechEnd: () => onSpeech(false),
    stop, fadeOut, suggest,
    clearFiles: () => removeFiles(true)
  };
  display();
})();
