import { validateQuiz, validateReader } from './validate.mjs';

const byId = id => document.getElementById(id);
const form = document.querySelector('form');
const root = byId('root');
const folder = byId('folder');
const sub = byId('sub');
const file = byId('file');
const status = byId('status');
const preview = byId('preview');
const repo = 'Minhduc94410/han-ngu-tu-hoc';
const apps = {
  json_dekiemtra: 'han-ngu-kiem-tra',
  json_tuvung: 'han-ngu-luyen-doc'
};
const dark = matchMedia('(prefers-color-scheme:dark)').matches;
let theme;
try { theme = localStorage.getItem('hoctrung-home-theme'); } catch {}
document.documentElement.dataset.theme = theme || (dark ? 'dark' : 'light');

function report(text, error = false) {
  status.textContent = text;
  status.dataset.error = String(error);
}
function link(label, url) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = label;
  a.target = '_blank';
  a.rel = 'noopener';
  byId('result').append(a);
}

async function github(path, token, body) {
  const headers = { Accept:'application/vnd.github+json' };
  const options = { headers, cache:'no-store', redirect:'error', signal:AbortSignal.timeout(30000) };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) {
    options.method = 'PUT';
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await fetch('https://api.github.com/repos/' + repo + path, options);
  if (!response.ok) {
    if (response.status === 401) {
      if (token) byId('token').value = '';
      throw Error('Token không hợp lệ hoặc đã hết hạn. Hãy cập nhật token đã lưu.');
    }
    if (response.status === 403 || response.status === 404) throw Error('Kiểm tra quyền truy cập repo và giới hạn GitHub API.');
    if ([409,422].includes(response.status)) throw Error('Kiểm tra lại đường dẫn. Tệp có thể vừa thay đổi trên GitHub.');
    throw Error('GitHub trả về lỗi ' + response.status + '.');
  }
  return response.json();
}

async function tree(token) {
  const result = await github('/git/trees/main?recursive=1', token);
  if (result.truncated) throw Error('Danh mục GitHub quá lớn để xác minh đường dẫn.');
  return result.tree;
}
let folders = [];
function listFolders() {
  const prefix = root.value + '/';
  folder.replaceChildren(new Option('Thư mục gốc',''));
  for (const path of folders) {
    if (path.startsWith(prefix)) folder.add(new Option(path.slice(prefix.length),path.slice(prefix.length)));
  }
}
tree().then(entries => {
  const selected = folder.value;
  folders = entries.filter(e => e.type === 'tree').map(e => e.path);
  listFolders();
  folder.value = selected;
}).catch(() => report('Chưa tải được danh sách. Bạn có thể nhập đường dẫn thư mục con.'));

function validName(name) {
  return name.trim() === name && name.length && !name.startsWith('.') && !/[\\/:*?"<>|\u0000-\u001f]/.test(name);
}
async function check() {
  const selected = file.files[0];
  const dir = sub.value.trim();
  if (dir && !dir.split('/').every(validName)) throw Error('Tên thư mục không hợp lệ. Dùng / để phân cách các cấp.');
  if (!selected) return null;
  if (!validName(selected.name) || !/\.json$/i.test(selected.name) || /^index\.json$/i.test(selected.name)) {
    throw Error('Chọn tệp .json có tên khác index.json.');
  }
  const text = await selected.text();
  const data = JSON.parse(text);
  const counts = root.value === 'json_dekiemtra' ? validateQuiz(data) : validateReader(data);
  const path = [root.value, folder.value, dir, selected.name].filter(Boolean).join('/');
  return { path, text, counts };
}
let version = 0;
async function showPreview() {
  const current = ++version;
  preview.textContent = '';
  preview.dataset.error = 'false';
  try {
    const value = await check();
    if (current !== version || !value) return;
    const { path, counts } = value;
    const unit = root.value === 'json_dekiemtra' ? ' câu hỏi' : ' từ · ' + counts.chunkCount + ' câu';
    preview.textContent = counts.itemCount + unit + '\n' + path;
  } catch (error) {
    if (version !== current) return;
    preview.textContent = error.message;
    preview.dataset.error = 'true';
  }
}
root.onchange = listFolders;
form.addEventListener('input', event => {
  if (event.target === byId('token')) return;
  report('');
  byId('result').replaceChildren();
  showPreview();
});
root.addEventListener('change', showPreview);

function base64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i=0; i<bytes.length; i+=16384) binary += String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(binary);
}
async function monitor(commit, project) {
  for (let i = 0; i < 12; i++) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const result = await github('/commits/' + commit + '/status');
    const deployment = result.statuses.find(item => item.context.toLowerCase().includes('vercel') && item.context.includes(project));
    if (!deployment || deployment.state === 'pending') continue;
    if (deployment.state === 'success') report('Vercel đã triển khai. Mở ứng dụng rồi chọn Cập nhật kho để tải bài mới.');
    else report('Đã ghi tệp lên GitHub. Vercel báo lỗi triển khai, hãy xem trạng thái commit.', true);
    return;
  }
  report('GitHub đã nhận tệp. Mở commit để kiểm tra tiến độ triển khai.');
}

form.onsubmit = async event => {
  event.preventDefault();
  const fields = form.querySelector('fieldset');
  if (fields.disabled) return;
  fields.disabled = true;
  byId('result').replaceChildren();
  let commit;
  try {
    report('Đang kiểm tra tệp và thư mục…');
    const { path, text } = await check();
    const token = byId('token').value.trim();
    if (!token) throw Error('Nhập token GitHub.');
    const entries = await tree(token);
    const existing = entries.find(item => item.path === path);
    if (existing && existing.type !== 'blob') throw Error('Đường dẫn này là một thư mục.');
    if (existing && !confirm('Ghi đè tệp ' + path + ' trên GitHub?')) {
      report('Đã hủy đăng.');
      return;
    }
    const encoded = path.split('/').map(encodeURIComponent).join('/');
    const result = await github('/contents/' + encoded, token, {
      branch:'main', content:base64(text), sha:existing?.sha, message:(existing ? 'Cập nhật ' : 'Thêm ') + path
    });
    commit = result.commit.sha;
    const project = apps[root.value];
    link('Xem commit', 'https://github.com/' + repo + '/commit/' + commit);
    link('Mở ứng dụng', 'https://' + project + '.vercel.app/');
    report('Đã ghi tệp lên GitHub. Đang chờ Vercel triển khai…');
    await monitor(commit, project);
  } catch (error) {
    report(commit ? 'Đã ghi tệp. Hãy xem trạng thái Vercel trong commit.' : error.message, !commit);
  } finally {
    fields.disabled = false;
  }
};
window.addEventListener('pagehide', () => { byId('token').value = ''; });
form.querySelector('fieldset').disabled = false;
report('');
showPreview();
