// ─── Dashboard Page Controller ────────────────────────────────────────────────
const DashboardPage = (() => {

  let state = {
    view: 'my-drive',       // 'my-drive' | 'starred' | 'recent' | 'search'
    currentFolderId: null,
    breadcrumb: [{ id: null, name: 'My Drive' }],
    folders: [],
    files: [],
    storage: 0,
    searchQuery: '',
    sortBy: 'name',
    sortDir: 'asc',
    viewMode: 'grid'        // 'grid' | 'list'
  };

  // ─── Render Shell ────────────────────────────────────────────────────────────
  function render() {
    document.getElementById('app').innerHTML = `
      <div class="drive-layout">
        <!-- Sidebar -->
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-brand">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#2563eb"/>
              <path d="M10 28 L20 12 L30 28 Z" fill="white" opacity="0.9"/>
              <circle cx="20" cy="20" r="5" fill="white" opacity="0.6"/>
            </svg>
            <span>CloudFS</span>
          </div>

          <button class="new-btn" id="new-btn">
            <span>+</span> New
          </button>

          <nav class="sidebar-nav">
            <a class="nav-item active" data-view="my-drive" href="#">
              <svg viewBox="0 0 24 24" class="nav-icon"><path d="M3 6a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6z"/></svg>
              My Drive
            </a>
            <a class="nav-item" data-view="recent" href="#">
              <svg viewBox="0 0 24 24" class="nav-icon"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Recent
            </a>
            <a class="nav-item" data-view="starred" href="#">
              <svg viewBox="0 0 24 24" class="nav-icon"><path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>
              Starred
            </a>
          </nav>

          <div class="storage-section">
            <div class="storage-label">
              <span>Storage</span>
              <span id="storage-text">Loading…</span>
            </div>
            <div class="storage-bar">
              <div class="storage-fill" id="storage-fill" style="width:0%"></div>
            </div>
            <div class="storage-detail" id="storage-detail"></div>
          </div>

          <div class="sidebar-user">
            <div class="user-avatar">${getUsername().charAt(0).toUpperCase()}</div>
            <span class="user-name">${escHtml(getUsername())}</span>
            <button class="logout-btn" id="logout-btn" title="Sign out">⏻</button>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="main-content">
          <header class="topbar">
            <button class="sidebar-toggle" id="sidebar-toggle">☰</button>
            <div class="search-wrap">
              <span class="search-icon">🔍</span>
              <input type="text" class="search-input" id="search-input" placeholder="Search files and folders…" />
              <button class="search-clear hidden" id="search-clear">✕</button>
            </div>
            <div class="topbar-actions">
              <button class="icon-btn ${state.viewMode === 'grid' ? 'active' : ''}" id="view-grid" title="Grid view">⊞</button>
              <button class="icon-btn ${state.viewMode === 'list' ? 'active' : ''}" id="view-list" title="List view">☰</button>
            </div>
          </header>

          <div class="breadcrumb-bar" id="breadcrumb-bar"></div>

          <div class="content-area" id="content-area">
            <div class="loading-state"><div class="spinner-lg"></div></div>
          </div>
        </main>
      </div>

      <!-- Drop Zone Overlay -->
      <div class="drop-overlay hidden" id="drop-overlay">
        <div class="drop-content">
          <div class="drop-icon">📂</div>
          <p>Drop files to upload</p>
        </div>
      </div>

      <!-- Hidden file input -->
      <input type="file" id="file-input" multiple style="display:none" />
    `;

    bindEvents();
    loadStorage();
    loadView('my-drive');
  }

  // ─── Event Binding ───────────────────────────────────────────────────────────
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        loadView(item.dataset.view);
      });
    });

    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      clearToken();
      AuthPage.render();
    });

    document.getElementById('view-grid')?.addEventListener('click', () => setViewMode('grid'));
    document.getElementById('view-list')?.addEventListener('click', () => setViewMode('list'));

    // Search — FIX: uses SearchAPI.search() → /api/search?q= (search-service)
    // which returns SearchResponse { files: [], folders: [] } in one call
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const doSearch = debounce(async (q) => {
      if (!q.trim()) {
        loadView(state.view === 'search' ? 'my-drive' : state.view);
        return;
      }
      state.searchQuery = q;
      state.view = 'search';
      await loadSearchResults(q);
    }, 350);

    searchInput?.addEventListener('input', e => {
      searchClear?.classList.toggle('hidden', !e.target.value);
      doSearch(e.target.value);
    });
    searchClear?.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.classList.add('hidden');
      loadView('my-drive');
    });

    document.getElementById('new-btn')?.addEventListener('click', e => {
      e.stopPropagation();
      showContextMenu(e.clientX, e.clientY, [
        { action: 'upload', icon: '📤', label: 'Upload files', onClick: () => document.getElementById('file-input').click() },
        { divider: true },
        { action: 'folder', icon: '📁', label: 'New folder', onClick: () => promptNewFolder() }
      ]);
    });

    document.getElementById('file-input')?.addEventListener('change', e => {
      uploadFiles(Array.from(e.target.files));
      e.target.value = '';
    });

    // Drag & Drop
    const main    = document.querySelector('.main-content');
    const overlay = document.getElementById('drop-overlay');
    main?.addEventListener('dragover', e => { e.preventDefault(); overlay?.classList.remove('hidden'); });
    overlay?.addEventListener('dragleave', () => overlay.classList.add('hidden'));
    overlay?.addEventListener('drop', e => {
      e.preventDefault();
      overlay.classList.add('hidden');
      uploadFiles(Array.from(e.dataTransfer.files));
    });
  }

  // ─── View Loader ─────────────────────────────────────────────────────────────
  async function loadView(view) {
    state.view = view;

    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === view);
    });

    setContentLoading();

    try {
      if (view === 'my-drive') {
        state.currentFolderId = null;
        state.breadcrumb = [{ id: null, name: 'My Drive' }];
        await loadFolderContents(null);

      } else if (view === 'recent') {
        state.breadcrumb = [{ id: null, name: 'Recent' }];
        const [files, folders] = await Promise.all([
          FileAPI.getRecent(),
          FolderAPI.getRecent()
        ]);
        state.files   = files   || [];
        state.folders = folders || [];
        renderBreadcrumb();
        renderContent();

      } else if (view === 'starred') {
        state.breadcrumb = [{ id: null, name: 'Starred' }];
        const [files, folders] = await Promise.all([
          FileAPI.getStarred(),
          FolderAPI.getStarred()
        ]);
        state.files   = files   || [];
        state.folders = folders || [];
        renderBreadcrumb();
        renderContent();
      }
    } catch (err) {
      showError(err.message);
    }
  }

  // FIX: Root folder — use getRoot() for folders and getAll() filtered by no folderId for files.
  // For a subfolder — use getSubFolders(id) and getByFolder(id).
  async function loadFolderContents(folderId) {
    setContentLoading();
    try {
      const [folders, files] = await Promise.all([
        folderId ? FolderAPI.getSubFolders(folderId) : FolderAPI.getRoot(),
        folderId
          ? FileAPI.getByFolder(folderId)
          : FileAPI.getAll().then(list => (list || []).filter(f => !f.folderId))
      ]);
      state.folders         = folders || [];
      state.files           = files   || [];
      state.currentFolderId = folderId;
      renderBreadcrumb();
      renderContent();
    } catch (err) {
      showError(err.message);
    }
  }

  // FIX: Search now uses SearchAPI (dedicated search-service at /api/search?q=)
  // which returns SearchResponse { files: FileResponse[], folders: FolderResponse[] }
  async function loadSearchResults(query) {
    setContentLoading();
    try {
      const result = await SearchAPI.search(query);
      state.files   = result.files   || [];
      state.folders = result.folders || [];
      state.breadcrumb = [{ id: null, name: `Search: "${query}"` }];
      renderBreadcrumb();
      renderContent();
    } catch (err) {
      showError(err.message);
    }
  }

  // ─── Render Content ──────────────────────────────────────────────────────────
  function renderBreadcrumb() {
    const bar = document.getElementById('breadcrumb-bar');
    if (!bar) return;
    bar.innerHTML = state.breadcrumb.map((crumb, i) => {
      const isLast = i === state.breadcrumb.length - 1;
      return `${i > 0 ? '<span class="bc-sep">›</span>' : ''}
        <span class="bc-item ${isLast ? 'active' : 'clickable'}" data-id="${crumb.id || ''}" data-idx="${i}">
          ${escHtml(crumb.name)}
        </span>`;
    }).join('');

    bar.querySelectorAll('.bc-item.clickable').forEach(item => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.dataset.idx);
        const id  = item.dataset.id || null;
        state.breadcrumb = state.breadcrumb.slice(0, idx + 1);
        loadFolderContents(id);
      });
    });
  }

  function renderContent() {
    const area = document.getElementById('content-area');
    if (!area) return;
    const isEmpty = state.folders.length === 0 && state.files.length === 0;
    if (isEmpty) { area.innerHTML = renderEmpty(); return; }

    const sorted = sortItems([
      ...state.folders.map(f => ({ ...f, _type: 'folder' })),
      ...state.files.map(f   => ({ ...f, _type: 'file'   }))
    ]);
    area.innerHTML = state.viewMode === 'grid'
      ? renderGrid(sorted)
      : renderList(sorted);

    bindItemEvents();
  }

  function sortItems(items) {
    return items.sort((a, b) => {
      if (a._type !== b._type) return a._type === 'folder' ? -1 : 1;
      let va = a[state.sortBy] || '', vb = b[state.sortBy] || '';
      if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
      return state.sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
  }

  function renderGrid(items) {
    return `<div class="item-grid">
      ${items.map(item => item._type === 'folder' ? folderGridCard(item) : fileGridCard(item)).join('')}
    </div>`;
  }

  function renderList(items) {
    return `<div class="item-list">
      <div class="list-header">
        <span class="col-name sortable" data-sort="name">Name ${sortIndicator('name')}</span>
        <span class="col-size sortable" data-sort="size">Size ${sortIndicator('size')}</span>
        <span class="col-type">Type</span>
        <span class="col-actions">Actions</span>
      </div>
      ${items.map(item => item._type === 'folder' ? folderListRow(item) : fileListRow(item)).join('')}
    </div>`;
  }

  function sortIndicator(col) {
    if (state.sortBy !== col) return '<span class="sort-arrow muted">⇅</span>';
    return `<span class="sort-arrow">${state.sortDir === 'asc' ? '↑' : '↓'}</span>`;
  }

  function folderGridCard(f) {
    return `<div class="grid-card folder-card" data-id="${f.id}" data-type="folder">
      <div class="card-icon folder-icon">📁</div>
      <div class="card-name" title="${escHtml(f.name)}">${escHtml(f.name)}</div>
      <div class="card-meta">Folder</div>
      <button class="card-menu-btn" data-id="${f.id}" data-type="folder" data-name="${escHtml(f.name)}">⋮</button>
    </div>`;
  }

  function fileGridCard(f) {
    const icon = getFileIcon(f.name);
    return `<div class="grid-card file-card" data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">
      <div class="card-icon file-icon" style="background:${icon.bg};color:${icon.color}">${icon.icon}</div>
      <div class="card-name" title="${escHtml(f.name)}">${escHtml(f.name)}</div>
      <div class="card-meta">${formatSize(f.size)}</div>
      <button class="card-menu-btn" data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">⋮</button>
    </div>`;
  }

  function folderListRow(f) {
    return `<div class="list-row" data-id="${f.id}" data-type="folder">
      <span class="col-name"><span class="row-icon">📁</span>${escHtml(f.name)}</span>
      <span class="col-size muted">—</span>
      <span class="col-type muted">Folder</span>
      <span class="col-actions">
        <button class="action-btn" title="Star"   data-action="star"   data-id="${f.id}" data-type="folder" data-name="${escHtml(f.name)}">⭐</button>
        <button class="action-btn" title="Rename" data-action="rename" data-id="${f.id}" data-type="folder" data-name="${escHtml(f.name)}">✏️</button>
        <button class="action-btn danger" title="Delete" data-action="delete" data-id="${f.id}" data-type="folder" data-name="${escHtml(f.name)}">🗑️</button>
      </span>
    </div>`;
  }

  function fileListRow(f) {
    const icon = getFileIcon(f.name);
    return `<div class="list-row" data-id="${f.id}" data-type="file">
      <span class="col-name"><span class="row-icon" style="color:${icon.color}">${icon.icon}</span>${escHtml(f.name)}</span>
      <span class="col-size muted">${formatSize(f.size)}</span>
      <span class="col-type muted">${(f.name.split('.').pop() || 'file').toUpperCase()}</span>
      <span class="col-actions">
        <button class="action-btn" title="Download" data-action="download" data-id="${f.id}" data-name="${escHtml(f.name)}">⬇️</button>
        <button class="action-btn" title="Star"     data-action="star"     data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">⭐</button>
        <button class="action-btn" title="Move"     data-action="move"     data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">🔁</button>
        <button class="action-btn" title="Rename"   data-action="rename"   data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">✏️</button>
        <button class="action-btn danger" title="Delete" data-action="delete" data-id="${f.id}" data-type="file" data-name="${escHtml(f.name)}">🗑️</button>
      </span>
    </div>`;
  }

  function renderEmpty() {
    const msgs = {
      'my-drive': { icon: '📂', title: 'Your drive is empty',   sub: 'Upload files or create a folder to get started.' },
      'starred':  { icon: '⭐', title: 'No starred items',      sub: 'Star files and folders to find them here.' },
      'recent':   { icon: '🕐', title: 'No recent activity',    sub: 'Files you open or upload will appear here.' },
      'search':   { icon: '🔍', title: 'No results found',      sub: `Nothing matched "${escHtml(state.searchQuery)}"` }
    };
    const m = msgs[state.view] || msgs['my-drive'];
    return `<div class="empty-state">
      <div class="empty-icon">${m.icon}</div>
      <h3>${m.title}</h3>
      <p>${m.sub}</p>
      ${state.view === 'my-drive' ? `<button class="btn-primary" onclick="document.getElementById('file-input').click()">Upload Files</button>` : ''}
    </div>`;
  }

  // ─── Item Events ─────────────────────────────────────────────────────────────
  function bindItemEvents() {
    // Double-click folder → open
    document.querySelectorAll('.folder-card, .list-row[data-type="folder"]').forEach(el => {
      el.addEventListener('dblclick', e => {
        if (e.target.closest('.card-menu-btn, .action-btn')) return;
        const id   = el.dataset.id;
        const name = el.querySelector('.card-name, .col-name')?.textContent?.trim() || 'Folder';
        state.breadcrumb.push({ id, name });
        loadFolderContents(id);
      });
    });

    // Double-click file → download
    document.querySelectorAll('.file-card').forEach(el => {
      el.addEventListener('dblclick', e => {
        if (e.target.closest('.card-menu-btn')) return;
        FileAPI.download(el.dataset.id, el.dataset.name);
      });
    });

    // Grid ⋮ menu
    document.querySelectorAll('.card-menu-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const { id, type, name } = btn.dataset;
        showItemMenu(e.clientX, e.clientY, id, type, name);
      });
    });

    // List action buttons
    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const { action, id, type, name } = btn.dataset;
        if (action === 'rename')   promptRename(id, type, name);
        if (action === 'delete')   confirmDelete(id, type, name);
        if (action === 'download') FileAPI.download(id, name);
        if (action === 'star')     starItem(id, type);
        if (action === 'move')     promptMove(id, type, name);
      });
    });

    // Sortable headers
    document.querySelectorAll('.sortable').forEach(h => {
      h.addEventListener('click', () => {
        const col = h.dataset.sort;
        if (state.sortBy === col) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortBy = col; state.sortDir = 'asc'; }
        renderContent();
      });
    });

    // Right-click context menu
    document.querySelectorAll('.grid-card, .list-row').forEach(el => {
      el.addEventListener('contextmenu', e => {
        e.preventDefault();
        const { id, type } = el.dataset;
        const name = el.querySelector('.card-name, .col-name')?.textContent?.trim() || '';
        showItemMenu(e.clientX, e.clientY, id, type, name);
      });
    });
  }

  function showItemMenu(x, y, id, type, name) {
    const items = type === 'folder'
      ? [
          { action: 'open',   icon: '📂', label: 'Open',   onClick: () => { state.breadcrumb.push({ id, name }); loadFolderContents(id); } },
          { divider: true },
          { action: 'star',   icon: '⭐', label: 'Star',   onClick: () => starItem(id, 'folder') },
          { action: 'rename', icon: '✏️', label: 'Rename', onClick: () => promptRename(id, 'folder', name) },
          { divider: true },
          { action: 'delete', icon: '🗑️', label: 'Delete', danger: true, onClick: () => confirmDelete(id, 'folder', name) }
        ]
      : [
          { action: 'download', icon: '⬇️', label: 'Download', onClick: () => FileAPI.download(id, name) },
          { divider: true },
          { action: 'star',     icon: '⭐', label: 'Star',     onClick: () => starItem(id, 'file') },
          { action: 'move',     icon: '🔁', label: 'Move',     onClick: () => promptMove(id, type, name) },
          { action: 'rename',   icon: '✏️', label: 'Rename',   onClick: () => promptRename(id, 'file', name) },
          { divider: true },
          { action: 'delete',   icon: '🗑️', label: 'Delete',   danger: true, onClick: () => confirmDelete(id, 'file', name) }
        ];
    showContextMenu(x, y, items);
  }

  // ─── Actions ─────────────────────────────────────────────────────────────────
  async function uploadFiles(files) {
    if (!files.length) return;
    showToast(`Uploading ${files.length} file(s)…`, 'info');
    const results = await Promise.allSettled(
      files.map(f => FileAPI.upload(f, state.currentFolderId))
    );
    const failed = results.filter(r => r.status === 'rejected').length;
    if (failed > 0) showToast(`${failed} file(s) failed to upload`, 'error');
    if (failed < files.length) {
      showToast(`${files.length - failed} file(s) uploaded successfully!`, 'success');
      await refreshContents();
      loadStorage();
    }
  }

  function promptNewFolder() {
    showModal('New Folder', `
      <div class="field-group">
        <label>Folder name</label>
        <div class="field-wrap"><span class="field-icon">📁</span>
          <input type="text" id="folder-name-input" class="modal-input" placeholder="Untitled folder" />
        </div>
      </div>`,
      [
        { id: 'cancel', label: 'Cancel', class: 'btn-ghost', onClick: closeModal },
        { id: 'create', label: 'Create', class: 'btn-primary', close: false, onClick: async () => {
          const name = document.getElementById('folder-name-input').value.trim();
          if (!name) return;
          try {
            // FolderAPI.create sends { name, parentFolderId } matching FolderRequest DTO
            await FolderAPI.create(name, state.currentFolderId);
            showToast('Folder created!', 'success');
            closeModal();
            await refreshContents();
          } catch (e) { showToast(e.message, 'error'); }
        }}
      ]
    );
    setTimeout(() => document.getElementById('folder-name-input')?.focus(), 100);
  }

  function promptRename(id, type, currentName) {
    showModal(`Rename ${type}`, `
      <div class="field-group">
        <label>New name</label>
        <div class="field-wrap"><span class="field-icon">${type === 'folder' ? '📁' : '📄'}</span>
          <input type="text" id="rename-input" class="modal-input" value="${escHtml(currentName)}" />
        </div>
      </div>`,
      [
        { id: 'cancel', label: 'Cancel', class: 'btn-ghost', onClick: closeModal },
        { id: 'rename', label: 'Rename', class: 'btn-primary', close: false, onClick: async () => {
          const newName = document.getElementById('rename-input').value.trim();
          if (!newName || newName === currentName) return;
          try {
            if (type === 'folder') await FolderAPI.rename(id, newName); // sends { name: newName }
            else                   await FileAPI.rename(id, newName);   // sends { name: newName }  ← FIX: was { newName }
            showToast('Renamed!', 'success');
            closeModal();
            await refreshContents();
          } catch (e) { showToast(e.message, 'error'); }
        }}
      ]
    );
    setTimeout(() => { const inp = document.getElementById('rename-input'); inp?.focus(); inp?.select(); }, 100);
  }

  function confirmDelete(id, type, name) {
    showModal('Confirm Delete', `
      <p class="confirm-text">Delete <strong>${escHtml(name)}</strong>?</p>
      <p class="confirm-sub">${type === 'folder' ? 'All files inside will also be deleted.' : 'This action cannot be undone.'}</p>`,
      [
        { id: 'cancel', label: 'Cancel', class: 'btn-ghost', onClick: closeModal },
        { id: 'delete', label: 'Delete', class: 'btn-danger', close: false, onClick: async () => {
          try {
            if (type === 'folder') await FolderAPI.delete(id);
            else                   await FileAPI.delete(id);
            showToast('Deleted!', 'success');
            closeModal();
            await refreshContents();
            loadStorage();
          } catch (e) { showToast(e.message, 'error'); }
        }}
      ]
    );
  }

  async function starItem(id, type) {
    try {
      if (type === 'folder') await FolderAPI.toggleStar(id);
      else                   await FileAPI.toggleStar(id);
      showToast('Starred!', 'success');
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function promptMove(fileId, type, name) {
    if (type !== 'file') return; // folder move not implemented in backend
    try {
      // 1. Call your new Tree API instead of getAll()
      const treeNodes = await FolderAPI.getTree();

      // 2. Recursive function to build hierarchical HTML
      function buildFolderTreeHtml(nodes, depth = 0) {
        if (!nodes || !nodes.length) return '';
        return nodes.map(node => {
          const hasChildren = node.children && node.children.length > 0;
          // Add indentation based on depth (16px per level)
          return `
            <div class="tree-node">
              <div style="display: flex; align-items: center; padding-left: ${depth * 16}px; border-bottom: 1px solid var(--border);">
                
                <span class="tree-toggle" style="width: 24px; text-align: center; cursor: pointer; user-select: none; color: var(--text-muted);" data-target="children-${node.id}">
                  ${hasChildren ? '▶' : ' '}
                </span>
                
                <div class="context-item clickable-folder" data-fid="${node.id}" style="flex: 1; border: none; padding: 8px;">
                  📁 ${escHtml(node.name)}
                </div>

              </div>
              
              ${hasChildren ? `
                <div class="tree-children hidden" id="children-${node.id}">
                  ${buildFolderTreeHtml(node.children, depth + 1)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('');
      }

      const folderTreeHtml = buildFolderTreeHtml(treeNodes);

      // 3. Show the Modal
      showModal('Move File', `
        <p class="confirm-text">Move <strong>${escHtml(name)}</strong> to:</p>
        <div style="max-height: 300px; overflow-y: auto; margin-top: 12px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-surface);">
          
          <div style="display: flex; align-items: center; border-bottom: 1px solid var(--border);">
             <span style="width: 24px;"></span>
             <div class="context-item clickable-folder" data-fid="root" style="flex: 1; border: none; padding: 8px; font-weight: bold;">
               🏠 Root Directory
             </div>
          </div>
          
          ${folderTreeHtml || '<p style="padding:10px;color:var(--text-muted);text-align:center;">No other folders available</p>'}
        </div>`,
        [{ id: 'cancel', label: 'Cancel', class: 'btn-ghost', onClick: closeModal }]
      );

      // 4. Bind Expand/Collapse Events to the arrows
      document.querySelectorAll('.tree-toggle').forEach(el => {
        el.addEventListener('click', (e) => {
          e.stopPropagation(); // prevent triggering the move action
          const targetId = el.dataset.target;
          if (!targetId) return;
          const targetEl = document.getElementById(targetId);
          if (targetEl) {
            targetEl.classList.toggle('hidden');
            el.textContent = targetEl.classList.contains('hidden') ? '▶' : '▼';
          }
        });
      });

      // 5. Bind Click Events for actually moving the file
      document.querySelectorAll('.clickable-folder').forEach(el => {
        el.addEventListener('click', async () => {
          const targetId = el.dataset.fid === 'root' ? null : el.dataset.fid;
          try {
            await FileAPI.move(fileId, targetId);
            showToast('File moved successfully!', 'success');
            closeModal();
            await refreshContents();
          } catch (e) { showToast(e.message, 'error'); }
        });
      });

    } catch (err) {
      showToast('Failed to load folders', 'error');
    }
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  async function refreshContents() {
    if (state.view === 'my-drive') await loadFolderContents(state.currentFolderId);
    else if (state.view === 'search') await loadSearchResults(state.searchQuery);
    else await loadView(state.view);
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    document.getElementById('view-grid')?.classList.toggle('active', mode === 'grid');
    document.getElementById('view-list')?.classList.toggle('active', mode === 'list');
    renderContent();
  }

  function setContentLoading() {
    const area = document.getElementById('content-area');
    if (area) area.innerHTML = '<div class="loading-state"><div class="spinner-lg"></div><p>Loading…</p></div>';
  }

  function showError(msg) {
    const area = document.getElementById('content-area');
    if (area) area.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Something went wrong</h3><p>${escHtml(msg)}</p></div>`;
  }

  // FIX: FileAPI.getStorage() returns a plain Long (number), not an object.
  // formatStorageBar(bytes) expects a number — pass the result directly.
  async function loadStorage() {
    try {
      const usedBytes = await FileAPI.getStorage(); // plain Long from backend
      const { used, total, pct } = formatStorageBar(usedBytes);
      const textEl   = document.getElementById('storage-text');
      const fillEl   = document.getElementById('storage-fill');
      const detailEl = document.getElementById('storage-detail');
      if (textEl)   textEl.textContent      = used;
      if (fillEl)   fillEl.style.width      = `${pct}%`;
      if (detailEl) detailEl.textContent    = `${used} of ${total} used`;
    } catch (_) { /* silently fail */ }
  }

  return { render };
})();
