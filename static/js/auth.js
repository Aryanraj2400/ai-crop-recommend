/**
 * CropAI — Supabase Auth Layer
 * Handles login state, session, navbar user badge, and logout.
 *
 * Usage: Include LAST on every page (after chatbot.js).
 *   <script src="/static/js/auth.js"></script>
 */

(async function () {
    // ── 1. Load Supabase JS SDK (UMD) ───────────────────────────────────────
    // We load it dynamically to avoid duplicating the CDN tag on every page.
    if (!window.supabase) {
        await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js');
    }

    // ── 2. Fetch config from Flask backend ─────────────────────────────────
    let SUPABASE_URL = '';
    let SUPABASE_ANON_KEY = '';
    try {
        const cfg = await fetch('/api/config').then(r => r.json());
        SUPABASE_URL = cfg.supabase_url;
        SUPABASE_ANON_KEY = cfg.supabase_anon_key;
    } catch (e) {
        console.warn('[auth.js] Could not fetch /api/config', e);
        return;
    }

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY ||
        SUPABASE_URL.includes('your_supabase') || SUPABASE_ANON_KEY.includes('your_supabase')) {
        console.warn('[auth.js] Supabase keys not configured in .env');
        return;
    }

    // ── 3. Create Supabase client ───────────────────────────────────────────
    const _supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Expose globally so login.html can use it
    window._cropai_supabase = _supabase;

    // ── 4. Get current session ──────────────────────────────────────────────
    const { data: { session } } = await _supabase.auth.getSession();
    const user = session?.user ?? null;

    // ── 5. Update navbar with user state ───────────────────────────────────
    updateNavbar(user);

    // Listen for auth state changes (login / logout from other tabs)
    _supabase.auth.onAuthStateChange((_event, newSession) => {
        updateNavbar(newSession?.user ?? null);
    });

    // ── 6. Public helpers ───────────────────────────────────────────────────
    window.cropaiLogout = async function () {
        await _supabase.auth.signOut();
        window.location.href = '/login.html';
    };

    // ── 7. Optional: protect a page (call this on any page that needs auth)
    window.requireAuth = function () {
        if (!user) {
            window.location.href = '/login.html';
        }
    };

    // ── Helpers ─────────────────────────────────────────────────────────────
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src; s.async = true;
            s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    function updateNavbar(user) {
        // Find/create the nav actions container
        const navActions = document.querySelector('.g-nav-actions');
        if (!navActions) return;

        // Remove any existing auth widget so we don't duplicate
        const old = navActions.querySelector('.auth-widget');
        if (old) old.remove();

        const widget = document.createElement('div');
        widget.className = 'auth-widget';

        if (user) {
            // Show user email + dropdown with logout
            const email = user.email || '';
            const initials = email ? email[0].toUpperCase() : '👤';
            widget.innerHTML = `
                <div class="nav-user-wrap" id="navUserWrap">
                    <div class="g-avatar nav-user-avatar" id="navUserAvatar" title="${email}">
                        ${initials}
                    </div>
                    <div class="nav-user-dropdown" id="navUserDropdown">
                        <div class="nav-user-email">${email}</div>
                        <a href="/profile.html" class="nav-dd-item">👤 Profile</a>
                        <button class="nav-dd-item nav-dd-logout" onclick="cropaiLogout()">🚪 Logout</button>
                    </div>
                </div>`;

            // Toggle dropdown
            widget.querySelector('#navUserAvatar').addEventListener('click', (e) => {
                e.stopPropagation();
                widget.querySelector('#navUserDropdown').classList.toggle('open');
            });
            document.addEventListener('click', () => {
                widget.querySelector('#navUserDropdown')?.classList.remove('open');
            });

        } else {
            // Not logged in — show Login button
            widget.innerHTML = `
                <a href="/login.html" class="nav-login-btn">
                    Login / Sign Up
                </a>`;
        }

        // Replace the old avatar link if it exists
        const oldAvatarLink = navActions.querySelector('a[href="/profile.html"]');
        if (oldAvatarLink) oldAvatarLink.remove();

        navActions.appendChild(widget);
    }

})();
