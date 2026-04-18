// ─── Auth Page Controller ──────────────────────────────────────────────────────
const AuthPage = (() => {

  function render() {
    document.getElementById('app').innerHTML = `
      <div class="auth-bg">
        <div class="auth-glow"></div>
        <div class="auth-card">
          <div class="auth-brand">
            <div class="brand-logo">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="12" fill="#2563eb"/>
                <path d="M10 28 L20 12 L30 28 Z" fill="white" opacity="0.9"/>
                <circle cx="20" cy="20" r="5" fill="white" opacity="0.6"/>
              </svg>
            </div>
            <span class="brand-name">CloudFS</span>
          </div>

          <div class="auth-tabs">
            <button class="auth-tab active" data-tab="login">Sign In</button>
            <button class="auth-tab" data-tab="register">Sign Up</button>
          </div>

          <!-- Login Form -->
          <form id="login-form" class="auth-form">
            <div class="field-group">
              <label>Username</label>
              <div class="field-wrap">
                <span class="field-icon">👤</span>
                <input type="text" id="login-username" placeholder="Enter your username" autocomplete="username" required />
              </div>
            </div>
            <div class="field-group">
              <label>Password</label>
              <div class="field-wrap">
                <span class="field-icon">🔒</span>
                <input type="password" id="login-password" placeholder="Enter your password" autocomplete="current-password" required />
                <button type="button" class="toggle-pw" data-target="login-password">👁</button>
              </div>
            </div>
            <div id="login-error" class="auth-error hidden"></div>
            <button type="submit" id="login-btn" class="btn-primary auth-submit">Sign In</button>
          </form>

          <!-- Register Form -->
          <form id="register-form" class="auth-form hidden">
            <div class="field-group">
              <label>Username</label>
              <div class="field-wrap">
                <span class="field-icon">👤</span>
                <input type="text" id="reg-username" placeholder="Choose a username" autocomplete="username" required />
              </div>
            </div>
            <div class="field-group">
              <label>Email</label>
              <div class="field-wrap">
                <span class="field-icon">✉️</span>
                <input type="email" id="reg-email" placeholder="Your email address" autocomplete="email" required />
              </div>
            </div>
            <div class="field-group">
              <label>Password</label>
              <div class="field-wrap">
                <span class="field-icon">🔒</span>
                <input type="password" id="reg-password" placeholder="Create a password" autocomplete="new-password" required />
                <button type="button" class="toggle-pw" data-target="reg-password">👁</button>
              </div>
            </div>
            <div id="reg-error" class="auth-error hidden"></div>
            <div id="reg-success" class="auth-success hidden"></div>
            <button type="submit" id="reg-btn" class="btn-primary auth-submit">Create Account</button>
          </form>

          <p class="auth-footer">Secure cloud storage powered by microservices</p>
        </div>
      </div>`;

    bindEvents();
  }

  function bindEvents() {
    // Tab switching
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const which = tab.dataset.tab;
        document.getElementById('login-form').classList.toggle('hidden', which !== 'login');
        document.getElementById('register-form').classList.toggle('hidden', which !== 'register');
      });
    });

    // Password toggles
    document.querySelectorAll('.toggle-pw').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.dataset.target);
        inp.type = inp.type === 'password' ? 'text' : 'password';
        btn.textContent = inp.type === 'password' ? '👁' : '🙈';
      });
    });

    // Login submit
    // FIX: backend returns plain JWT string — save it directly (not res.token)
    document.getElementById('login-form').addEventListener('submit', async e => {
      e.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const errEl = document.getElementById('login-error');
      errEl.classList.add('hidden');
      setLoading('login-btn', true);
      try {
        const token = await AuthAPI.login(username, password);
        // backend /api/auth/login returns a raw JWT string, not { token: '...' }
        saveToken(token);
        saveUsername(username);
        showToast('Welcome back!', 'success');
        setTimeout(() => DashboardPage.render(), 200);
      } catch (err) {
        errEl.textContent = err.message.includes('401') ? 'Invalid credentials' : (err.message || 'Login failed');
        errEl.classList.remove('hidden');
      } finally {
        setLoading('login-btn', false);
      }
    });

    // Register submit
    document.getElementById('register-form').addEventListener('submit', async e => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value.trim();
      const email    = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const errEl  = document.getElementById('reg-error');
      const succEl = document.getElementById('reg-success');
      errEl.classList.add('hidden');
      succEl.classList.add('hidden');
      setLoading('reg-btn', true);
      try {
        await AuthAPI.register(username, email, password);
        succEl.textContent = 'Account created! Sign in now.';
        succEl.classList.remove('hidden');
        document.getElementById('reg-username').value = '';
        document.getElementById('reg-email').value    = '';
        document.getElementById('reg-password').value = '';
        setTimeout(() => {
          document.querySelector('[data-tab="login"]').click();
          document.getElementById('login-username').value = username;
        }, 1200);
      } catch (err) {
        errEl.textContent = err.message || 'Registration failed';
        errEl.classList.remove('hidden');
      } finally {
        setLoading('reg-btn', false);
      }
    });
  }

  return { render };
})();
