// Configure Tailwind theme before DOM paints
if (window.tailwind) {
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          burgundy: {
            950: '#2E070D',
            900: '#4A0E17',
            800: '#6D1A29',
            700: '#872335',
            600: '#A33247',
            100: '#F8E8EB',
          },
          cream: {
            50: '#FDFBF7',
            100: '#F5EFE6',
            200: '#EAE0D0',
            300: '#D8C9B2',
          },
          gold: {
            400: '#D4B473',
            500: '#C5A059',
            600: '#A6833E',
          },
        },
        fontFamily: {
          serif: ['"Playfair Display"', 'Georgia', 'serif'],
          sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
          mono: ['"Fira Code"', 'monospace'],
        },
      },
    },
  };
}

const STORAGE_KEYS = {
  users: 'veritas_users_v1',
  session: 'veritas_session_v1',
  logs: 'veritas_logs_v1',
};

const SAMPLES = {
  student: {
    json: JSON.stringify(
      {
        course: 'IFT 403',
        student: { name: 'Daniel Toluwalope', level: 400, active: true },
        courses: ['Data Exchange', 'Distributed Systems'],
      },
      null,
      2
    ),
    xml: `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <course>IFT 403</course>\n  <student>\n    <name>Daniel Toluwalope</name>\n    <level>400</level>\n    <active>true</active>\n  </student>\n  <courses>\n    <item>Data Exchange</item>\n    <item>Distributed Systems</item>\n  </courses>\n</root>`,
  },
  catalog: {
    json: JSON.stringify(
      {
        currency: 'NGN',
        items: [
          { sku: 'SKU-1', name: 'Campus Router', price: 35000 },
          { sku: 'SKU-2', name: 'Ethernet Cable', price: 4500 },
        ],
      },
      null,
      2
    ),
    xml: `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <currency>NGN</currency>\n  <items>\n    <item>\n      <sku>SKU-1</sku>\n      <name>Campus Router</name>\n      <price>35000</price>\n    </item>\n    <item>\n      <sku>SKU-2</sku>\n      <name>Ethernet Cable</name>\n      <price>4500</price>\n    </item>\n  </items>\n</root>`,
  },
  schedule: {
    json: JSON.stringify(
      {
        semester: 'Rain',
        sessions: [
          { day: 'Monday', course: 'IFT 403', room: 'SEET LT' },
          { day: 'Wednesday', course: 'IFT 405', room: 'Lab 2' },
        ],
      },
      null,
      2
    ),
    xml: `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <semester>Rain</semester>\n  <sessions>\n    <item>\n      <day>Monday</day>\n      <course>IFT 403</course>\n      <room>SEET LT</room>\n    </item>\n    <item>\n      <day>Wednesday</day>\n      <course>IFT 405</course>\n      <room>Lab 2</room>\n    </item>\n  </sessions>\n</root>`,
  },
};

let direction = 'json-to-xml';

function getUsers() {
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
  if (!users.some((u) => u.email === 'demo@veritas.edu')) {
    users.push({ name: 'Demo Presenter', email: 'demo@veritas.edu', password: 'password123' });
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }
  return users;
}

function showToast(message, tone = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    success: 'bg-emerald-900 text-cream-50 border-emerald-400/50',
    error: 'bg-red-900 text-cream-50 border-red-400/50',
    info: 'bg-burgundy-900 text-cream-50 border-gold-500/50',
  };
  const el = document.createElement('div');
  el.className = `toast-enter px-4 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-medium ${colors[tone] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function showAuthAlert(msg, isError = true) {
  const alertEl = document.getElementById('auth-alert');
  alertEl.textContent = msg;
  alertEl.className = `mb-4 px-4 py-2.5 rounded-xl text-xs font-medium border ${
    isError
      ? 'bg-red-950/80 text-red-100 border-red-400/50'
      : 'bg-emerald-950/80 text-emerald-100 border-emerald-400/50'
  }`;
  alertEl.classList.remove('hidden');
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  document.getElementById('auth-alert').classList.add('hidden');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    tabLogin.className = 'py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 bg-cream-50 text-burgundy-900 shadow-sm';
    tabRegister.className = 'py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 text-cream-100 hover:text-cream-50';
  } else {
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    tabRegister.className = 'py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 bg-cream-50 text-burgundy-900 shadow-sm';
    tabLogin.className = 'py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 text-cream-100 hover:text-cream-50';
  }
}

function fillDemoUser() {
  getUsers();
  document.getElementById('login-email').value = 'demo@veritas.edu';
  document.getElementById('login-password').value = 'password123';
  showToast('Demo credentials filled. Click Sign In to Workspace.', 'info');
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const user = getUsers().find((u) => u.email === email && u.password === password);
  if (!user) {
    showAuthAlert('Invalid email or password. Try the demo account below.', true);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
  enterApp(user);
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;

  if (password !== confirm) {
    showAuthAlert('Passwords do not match.', true);
    return;
  }
  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    showAuthAlert('An account with that email already exists.', true);
    return;
  }
  users.push({ name, email, password });
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  showAuthAlert('Account created. You can now sign in.', false);
  event.target.reset();
  setTimeout(() => switchAuthTab('login'), 900);
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.session);
  document.getElementById('app-view').classList.add('hidden');
  document.getElementById('auth-view').classList.remove('hidden');
}

function enterApp(user) {
  document.getElementById('auth-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  document.getElementById('user-display-name').textContent = user.name;
  document.getElementById('user-display-email').textContent = user.email;
  document.getElementById('user-avatar').textContent = (user.name[0] || 'U').toUpperCase();
  loadSample(document.getElementById('sample-select').value);
  renderLogs();
}

function toggleMobileMenu() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobile-overlay');
  const isClosed = sidebar.classList.contains('-translate-x-full');
  sidebar.classList.toggle('-translate-x-full', !isClosed);
  overlay.classList.toggle('hidden', !isClosed);
}

function navigateTo(sectionName) {
  document.querySelectorAll('.view-section').forEach((sec) => sec.classList.add('hidden'));
  document.getElementById(`section-${sectionName}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const active = btn.dataset.nav === sectionName;
    btn.className = active
      ? 'nav-btn w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all bg-cream-50 text-burgundy-900 shadow-sm'
      : 'nav-btn w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all text-cream-100 hover:bg-burgundy-800/80';
  });

  if (window.innerWidth < 1024) {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('mobile-overlay').classList.add('hidden');
  }
}

function setDirection(nextDir) {
  direction = nextDir;
  const jsonBtn = document.getElementById('dir-json-xml');
  const xmlBtn = document.getElementById('dir-xml-json');
  const activeCls = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all bg-burgundy-900 text-cream-50 shadow';
  const idleCls = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all text-burgundy-900 hover:bg-cream-200';

  if (direction === 'json-to-xml') {
    jsonBtn.className = activeCls;
    xmlBtn.className = idleCls;
    document.getElementById('input-label').textContent = 'Input (JSON)';
    document.getElementById('output-label').textContent = 'Output (XML)';
  } else {
    xmlBtn.className = activeCls;
    jsonBtn.className = idleCls;
    document.getElementById('input-label').textContent = 'Input (XML)';
    document.getElementById('output-label').textContent = 'Output (JSON)';
  }
  loadSample(document.getElementById('sample-select').value);
}

function loadSample(key) {
  const sample = SAMPLES[key] || SAMPLES.student;
  document.getElementById('input-editor').value = direction === 'json-to-xml' ? sample.json : sample.xml;
  document.getElementById('output-editor').value = '';
  updateMeta();
  setStatus(`Loaded ${key} sample.`, 'info');
}

function updateMeta() {
  const len = document.getElementById('input-editor').value.length;
  document.getElementById('input-meta').textContent = `${len.toLocaleString()} chars`;
}

function setStatus(message, tone = 'info') {
  const el = document.getElementById('validation-status');
  const styles = {
    info: 'bg-cream-100 border-cream-300 text-burgundy-900',
    success: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    error: 'bg-red-50 border-red-300 text-red-900',
  };
  el.className = `mb-4 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${styles[tone] || styles.info}`;
  el.querySelector('span').textContent = message;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeTag(name) {
  const cleaned = String(name).replace(/[^a-zA-Z0-9_-]/g, '_');
  return /^[0-9-]/.test(cleaned) ? `_${cleaned}` : cleaned || 'item';
}

function toXml(value, tag = 'root', depth = 0) {
  const pad = '  '.repeat(depth);
  const tagName = safeTag(tag);
  if (value === null || value === undefined) return `${pad}<${tagName} />`;
  if (Array.isArray(value)) {
    return `${pad}<${tagName}>\n${value.map((v) => toXml(v, 'item', depth + 1)).join('\n')}\n${pad}</${tagName}>`;
  }
  if (typeof value === 'object') {
    const inner = Object.entries(value).map(([k, v]) => toXml(v, k, depth + 1)).join('\n');
    return inner ? `${pad}<${tagName}>\n${inner}\n${pad}</${tagName}>` : `${pad}<${tagName} />`;
  }
  return `${pad}<${tagName}>${escapeXml(value)}</${tagName}>`;
}

function parseXml(xmlStr) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Malformed XML syntax.');
  return doc;
}

function xmlNodeToObject(node) {
  const children = Array.from(node.childNodes).filter(
    (n) => n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue.trim() !== '')
  );
  if (children.length === 1 && children[0].nodeType === 3 && node.attributes.length === 0) {
    const raw = children[0].nodeValue.trim();
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw !== '' && !Number.isNaN(Number(raw))) return Number(raw);
    return raw;
  }
  const obj = {};
  if (node.attributes.length > 0) {
    obj['@attributes'] = {};
    for (const attr of node.attributes) obj['@attributes'][attr.name] = attr.value;
  }
  for (const child of children) {
    if (child.nodeType === 1) {
      const val = xmlNodeToObject(child);
      if (obj[child.nodeName] !== undefined) {
        obj[child.nodeName] = Array.isArray(obj[child.nodeName])
          ? [...obj[child.nodeName], val]
          : [obj[child.nodeName], val];
      } else {
        obj[child.nodeName] = val;
      }
    }
  }
  return obj;
}

function validateInput() {
  const raw = document.getElementById('input-editor').value.trim();
  if (!raw) return setStatus('Input is empty.', 'error');
  try {
    if (direction === 'json-to-xml') JSON.parse(raw);
    else parseXml(raw);
    setStatus('Valid syntax.', 'success');
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

function formatInput() {
  const raw = document.getElementById('input-editor').value.trim();
  if (!raw) return;
  try {
    if (direction === 'json-to-xml') {
      document.getElementById('input-editor').value = JSON.stringify(JSON.parse(raw), null, 2);
    } else {
      const doc = parseXml(raw);
      document.getElementById('input-editor').value = `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(
        xmlNodeToObject(doc.documentElement),
        doc.documentElement.nodeName
      )}`;
    }
    updateMeta();
    setStatus('Formatted input.', 'success');
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

function runConversion() {
  const raw = document.getElementById('input-editor').value.trim();
  if (!raw) return setStatus('Paste or load data before converting.', 'error');
  try {
    let result = '';
    if (direction === 'json-to-xml') {
      result = `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(JSON.parse(raw), 'root')}`;
    } else {
      const doc = parseXml(raw);
      result = JSON.stringify({ [doc.documentElement.nodeName]: xmlNodeToObject(doc.documentElement) }, null, 2);
    }
    document.getElementById('output-editor').value = result;
    setStatus('Conversion succeeded.', 'success');
    addLog('Conversion', direction.toUpperCase(), new Blob([result]).size);
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

function clearEditors() {
  document.getElementById('input-editor').value = '';
  document.getElementById('output-editor').value = '';
  updateMeta();
  setStatus('Editors cleared.', 'info');
}

function copyOutput() {
  const out = document.getElementById('output-editor').value;
  if (!out) return showToast('Nothing to copy.', 'error');
  navigator.clipboard.writeText(out).then(() => showToast('Copied to clipboard.', 'success'));
}

function downloadOutput() {
  const out = document.getElementById('output-editor').value;
  if (!out) return showToast('Nothing to download.', 'error');
  const ext = direction === 'json-to-xml' ? 'xml' : 'json';
  const blob = new Blob([out], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ift403_output.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
}

function sendOutputToExchange() {
  const out = document.getElementById('output-editor').value;
  if (!out) return showToast('Convert data first.', 'error');
  document.getElementById('exchange-payload').value = out;
  document.getElementById('exchange-format').value = direction === 'json-to-xml' ? 'XML' : 'JSON';
  navigateTo('exchange');
}

function dispatchExchange() {
  const payload = document.getElementById('exchange-payload').value.trim();
  if (!payload) return showToast('Enter a payload first.', 'error');
  const src = document.getElementById('exchange-source').value;
  const dst = document.getElementById('exchange-target').value;
  addLog('Exchange', `${src} -> ${dst}`, new Blob([payload]).size);
  showToast('Payload dispatched and logged.', 'success');
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('input-editor').value = e.target.result;
    updateMeta();
    setStatus(`Imported ${file.name}.`, 'info');
  };
  reader.readAsText(file);
  event.target.value = '';
}

function addLog(type, route, size) {
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.logs) || '[]');
  logs.unshift({
    time: new Date().toLocaleTimeString(),
    type,
    route,
    size,
    status: 'OK',
  });
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs.slice(0, 50)));
  renderLogs();
}

function renderLogs() {
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.logs) || '[]');
  document.getElementById('history-badge').textContent = logs.length;
  const tbody = document.getElementById('logs-tbody');
  if (!logs.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-8 text-center text-burgundy-900/60">No activity recorded yet.</td></tr>';
    return;
  }
  tbody.innerHTML = logs
    .map(
      (l) => `<tr>
        <td class="px-4 py-3 font-mono text-xs">${l.time}</td>
        <td class="px-4 py-3 font-semibold">${l.type}</td>
        <td class="px-4 py-3 text-xs">${l.route}</td>
        <td class="px-4 py-3 font-mono text-xs">${l.size} B</td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">${l.status}</span></td>
      </tr>`
    )
    .join('');
}

function clearLogs() {
  localStorage.removeItem(STORAGE_KEYS.logs);
  renderLogs();
  showToast('Logs cleared.', 'info');
}

document.addEventListener('DOMContentLoaded', () => {
  const dropZone = document.getElementById('drop-zone');
  ['dragenter', 'dragover'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.add('drop-active');
    })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.remove('drop-active');
    })
  );
  dropZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      document.getElementById('input-editor').value = ev.target.result;
      updateMeta();
      setStatus(`Dropped ${file.name}.`, 'info');
    };
    reader.readAsText(file);
  });

  const session = localStorage.getItem(STORAGE_KEYS.session);
  if (session) enterApp(JSON.parse(session));
});