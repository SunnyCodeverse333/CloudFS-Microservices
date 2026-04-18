// ─── Token Helpers ────────────────────────────────────────────────────────────
function saveToken(token) { localStorage.setItem('cfs_token', token); }
function clearToken() { localStorage.removeItem('cfs_token'); localStorage.removeItem('cfs_username'); }
function isLoggedIn() { return !!localStorage.getItem('cfs_token'); }
function getUsername() { return localStorage.getItem('cfs_username') || 'User'; }
function saveUsername(name) { localStorage.setItem('cfs_username', name); }

// ─── File Size Formatting ─────────────────────────────────────────────────────
function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

// ─── Storage Bar ─────────────────────────────────────────────────────────────
// In utils.js
function formatStorageBar(usedBytes, totalBytes = 1024 * 1024 * 1024) { // Change this to 1GB
  const pct = Math.min((usedBytes / totalBytes) * 100, 100).toFixed(1);
  return { used: formatSize(usedBytes), total: formatSize(totalBytes), pct };
}

// ─── File Type Detection ──────────────────────────────────────────────────────
function getFileIcon(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  const icons = {
    pdf:  { icon: '📄', color: '#e53935', bg: '#ffebee' },
    doc:  { icon: '📝', color: '#1565c0', bg: '#e3f2fd' },
    docx: { icon: '📝', color: '#1565c0', bg: '#e3f2fd' },
    xls:  { icon: '📊', color: '#2e7d32', bg: '#e8f5e9' },
    xlsx: { icon: '📊', color: '#2e7d32', bg: '#e8f5e9' },
    ppt:  { icon: '📊', color: '#e65100', bg: '#fff3e0' },
    pptx: { icon: '📊', color: '#e65100', bg: '#fff3e0' },
    jpg:  { icon: '🖼️', color: '#6a1b9a', bg: '#f3e5f5' },
    jpeg: { icon: '🖼️', color: '#6a1b9a', bg: '#f3e5f5' },
    png:  { icon: '🖼️', color: '#6a1b9a', bg: '#f3e5f5' },
    gif:  { icon: '🎞️', color: '#6a1b9a', bg: '#f3e5f5' },
    svg:  { icon: '🎨', color: '#00695c', bg: '#e0f2f1' },
    mp4:  { icon: '🎬', color: '#bf360c', bg: '#fbe9e7' },
    mp3:  { icon: '🎵', color: '#283593', bg: '#e8eaf6' },
    zip:  { icon: '🗜️', color: '#4e342e', bg: '#efebe9' },
    rar:  { icon: '🗜️', color: '#4e342e', bg: '#efebe9' },
    js:   { icon: '⚙️', color: '#f57f17', bg: '#fffde7' },
    ts:   { icon: '⚙️', color: '#01579b', bg: '#e1f5fe' },
    html: { icon: '🌐', color: '#e64a19', bg: '#fbe9e7' },
    css:  { icon: '🎨', color: '#0277bd', bg: '#e1f5fe' },
    java: { icon: '☕', color: '#e53935', bg: '#ffebee' },
    py:   { icon: '🐍', color: '#1b5e20', bg: '#e8f5e9' },
    txt:  { icon: '📃', color: '#546e7a', bg: '#eceff1' },
  };
  return icons[ext] || { icon: '📁', color: '#607d8b', bg: '#eceff1' };
}

// ─── Date Formatting ──────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return '—';
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── Toast Notifications ──────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container') || (() => {
    const el = document.createElement('div');
    el.id = 'toast-container';
    document.body.appendChild(el);
    return el;
  })();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ─── Modal Helper ─────────────────────────────────────────────────────────────
function showModal(title, body, actions = []) {
  document.getElementById('modal-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="document.getElementById('modal-overlay').remove()">✕</button>
      </div>
      <div class="modal-body">${body}</div>
      <div class="modal-actions">
        ${actions.map(a => `<button class="btn ${a.class || ''}" id="modal-action-${a.id}">${a.label}</button>`).join('')}
      </div>
    </div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('active'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  actions.forEach(a => {
    document.getElementById(`modal-action-${a.id}`)?.addEventListener('click', () => {
      a.onClick(); if (a.close !== false) overlay.remove();
    });
  });
  return overlay;
}

function closeModal() { document.getElementById('modal-overlay')?.remove(); }

// ─── Loading State ────────────────────────────────────────────────────────────
function setLoading(id, state) {
  const el = document.getElementById(id);
  if (!el) return;
  if (state) {
    el.dataset.originalText = el.textContent;
    el.disabled = true;
    el.innerHTML = '<span class="spinner"></span>';
  } else {
    el.disabled = false;
    el.textContent = el.dataset.originalText || el.textContent;
  }
}

// ─── Context Menu ─────────────────────────────────────────────────────────────
function showContextMenu(x, y, items) {
  document.getElementById('context-menu')?.remove();
  const menu = document.createElement('div');
  menu.id = 'context-menu';
  menu.className = 'context-menu';
  menu.style.cssText = `left:${x}px;top:${y}px`;
  menu.innerHTML = items.map(item =>
    item.divider
      ? `<div class="context-divider"></div>`
      : `<div class="context-item ${item.danger ? 'danger' : ''}" data-action="${item.action}">
           <span class="context-icon">${item.icon}</span>${item.label}
         </div>`
  ).join('');
  document.body.appendChild(menu);

  const rect = menu.getBoundingClientRect();
  if (rect.right > window.innerWidth) menu.style.left = `${x - rect.width}px`;
  if (rect.bottom > window.innerHeight) menu.style.top = `${y - rect.height}px`;

  items.forEach(item => {
    if (!item.divider) {
      menu.querySelector(`[data-action="${item.action}"]`)?.addEventListener('click', () => {
        item.onClick(); menu.remove();
      });
    }
  });
  setTimeout(() => document.addEventListener('click', () => menu.remove(), { once: true }), 0);
}

// ─── Debounce ─────────────────────────────────────────────────────────────────
function debounce(fn, ms = 300) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

// ─── Escape HTML ──────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}
