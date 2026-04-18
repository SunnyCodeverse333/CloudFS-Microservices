// ─── API Configuration ────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:8080';

function getToken() {
  return localStorage.getItem('cfs_token');
}

function authHeaders() {
  return { 'Authorization': `Bearer ${getToken()}` };
}

function jsonHeaders() {
  return {
    'Authorization': `Bearer ${getToken()}`,
    'Content-Type': 'application/json'
  };
}

async function handleResponse(res) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  if (ct.includes('application/octet-stream') || ct.includes('application/')) return res.blob();
  return res.text();
}

// ─── Auth API ─────────────────────────────────────────────────────────────────
// Backend: POST /api/auth/register  body: { username, email, password }  → String (message)
// Backend: POST /api/auth/login     body: { username, password }          → String (JWT token)
const AuthAPI = {
  async register(username, email, password) {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    return handleResponse(res); // returns plain string message
  },

  async login(username, password) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })  // NOTE: backend only needs username + password
    });
    return handleResponse(res); // returns plain JWT string
  }
};

// ─── File API ─────────────────────────────────────────────────────────────────
// FileResponse shape: { id, name, size, folderId, path }
// MoveFileRequest:    { folderId }            ← target folder id
// RenameFileRequest:  { name }                ← new name  (NOT newName!)
const FileAPI = {
  // POST /api/files  multipart: file + folderId
  async upload(file, folderId = null) {
    const form = new FormData();
    form.append('file', file);
    if (folderId) form.append('folderId', folderId);
    const res = await fetch(`${BASE_URL}/api/files`, {
      method: 'POST',
      headers: authHeaders(),
      body: form
    });
    return handleResponse(res);
  },

  // GET /api/files  → List<FileResponse>
  async getAll() {
    const res = await fetch(`${BASE_URL}/api/files`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/files/folder/{folderId}  → List<FileResponse>
  async getByFolder(folderId) {
    const res = await fetch(`${BASE_URL}/api/files/folder/${folderId}`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/files/download/{fileId}  → bytes
  async download(fileId, fileName) {
    const res = await fetch(`${BASE_URL}/api/files/download/${fileId}`, { headers: authHeaders() });
    if (!res.ok) { const t = await res.text(); throw new Error(t || 'Download failed'); }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName || 'download';
    a.click(); URL.revokeObjectURL(url);
  },

  // DELETE /api/files/{id}  → String "Deleted"
  async delete(id) {
    const res = await fetch(`${BASE_URL}/api/files/${id}`, {
      method: 'DELETE', headers: authHeaders()
    });
    return handleResponse(res);
  },

  // PUT /api/files/{fileId}/move  body: { folderId }
  async move(fileId, targetFolderId) {
    const res = await fetch(`${BASE_URL}/api/files/${fileId}/move`, {
      method: 'PUT',
      headers: jsonHeaders(),
      body: JSON.stringify({ folderId: targetFolderId })  // MoveFileRequest.folderId
    });
    return handleResponse(res);
  },

  // PUT /api/files/{fileId}/rename  body: { name }
  async rename(fileId, newName) {
    const res = await fetch(`${BASE_URL}/api/files/${fileId}/rename`, {
      method: 'PUT',
      headers: jsonHeaders(),
      body: JSON.stringify({ name: newName })  // RenameFileRequest.name (not newName!)
    });
    return handleResponse(res);
  },

  // PUT /api/files/{id}/star  → FileResponse
  async toggleStar(id) {
    const res = await fetch(`${BASE_URL}/api/files/${id}/star`, {
      method: 'PUT', headers: authHeaders()
    });
    return handleResponse(res);
  },

  // GET /api/files/starred  → List<FileResponse>
  async getStarred() {
    const res = await fetch(`${BASE_URL}/api/files/starred`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/files/recent  → List<FileResponse>
  async getRecent() {
    const res = await fetch(`${BASE_URL}/api/files/recent`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/files/storage  → Long (raw number of bytes)
  async getStorage() {
    const res = await fetch(`${BASE_URL}/api/files/storage`, { headers: authHeaders() });
    return handleResponse(res); // returns plain Long (number)
  }
};

// ─── Folder API ───────────────────────────────────────────────────────────────
// FolderResponse shape:      { id, name, parentId }
// FolderRequest (create):    { name, parentFolderId }  ← note: parentFolderId not parentId
// RenameFolderRequest:       { name }
const FolderAPI = {
  // POST /api/folders  body: { name, parentFolderId }
  async create(name, parentFolderId = null) {
    const res = await fetch(`${BASE_URL}/api/folders`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ name, parentFolderId })  // FolderRequest.parentFolderId
    });
    return handleResponse(res);
  },

  // GET /api/folders  → List<FolderResponse> (all user folders)
  async getAll() {
    const res = await fetch(`${BASE_URL}/api/folders`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/folders/root  → List<FolderResponse> (top-level folders)
  async getRoot() {
    const res = await fetch(`${BASE_URL}/api/folders/root`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/folders/parent/{id}  → List<FolderResponse>
  async getSubFolders(parentId) {
    const res = await fetch(`${BASE_URL}/api/folders/parent/${parentId}`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/folders/{id}  → FolderResponse
  async getById(id) {
    const res = await fetch(`${BASE_URL}/api/folders/${id}`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // PUT /api/folders/{folderId}/rename  body: { name }
  async rename(folderId, newName) {
    const res = await fetch(`${BASE_URL}/api/folders/${folderId}/rename`, {
      method: 'PUT',
      headers: jsonHeaders(),
      body: JSON.stringify({ name: newName })  // RenameFolderRequest.name
    });
    return handleResponse(res);
  },

  // DELETE /api/folders/{folderId}  → String "Deleted"
  async delete(folderId) {
    const res = await fetch(`${BASE_URL}/api/folders/${folderId}`, {
      method: 'DELETE', headers: authHeaders()
    });
    return handleResponse(res);
  },

  // PUT /api/folders/{id}/star  → FolderResponse
  async toggleStar(id) {
    const res = await fetch(`${BASE_URL}/api/folders/${id}/star`, {
      method: 'PUT', headers: authHeaders()
    });
    return handleResponse(res);
  },

  // GET /api/folders/starred  → List<FolderResponse>
  async getStarred() {
    const res = await fetch(`${BASE_URL}/api/folders/starred`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/folders/recent  → List<FolderResponse>
  async getRecent() {
    const res = await fetch(`${BASE_URL}/api/folders/recent`, { headers: authHeaders() });
    return handleResponse(res);
  },

  // GET /api/folders/tree  → List<FolderTreeResponse>
  async getTree() {
    const res = await fetch(`${BASE_URL}/api/folders/tree`, { headers: authHeaders() });
    return handleResponse(res);
  }
};

// ─── Search API ───────────────────────────────────────────────────────────────
// Backend: GET /api/search?q=...  → SearchResponse { files: [], folders: [] }
// NOTE: The search-service is a SEPARATE microservice with its own route.
//       The gateway routes /api/search/** to search-service.
//       Do NOT call /api/files/search or /api/folders/search for combined search.
const SearchAPI = {
  async search(query) {
    const res = await fetch(`${BASE_URL}/api/search?q=${encodeURIComponent(query)}`, {
      headers: authHeaders()
    });
    return handleResponse(res); // returns { files: FileResponse[], folders: FolderResponse[] }
  }
};
