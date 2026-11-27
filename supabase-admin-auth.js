/*
 * Supabase email/password admin gate for the standalone admin portal.
 * Load this file after the existing inline application script.
 * The publishable key is intended for browser use; never put a service-role key here.
 */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://fyarmupburiyrhisscde.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_SdLUgR6VHmRRKeesbBkK0A_lcKgRtU8';
  const ADMIN_EMAIL = 'immr.sarkar@gmail.com';
  const OLD_SESSION_KEY = 'cda_admin_session_v5';

  // Fail closed: never trust the old client-side boolean session from localStorage.
  try { window.sessionStorage.removeItem(OLD_SESSION_KEY); } catch (_) {}

  const loadSupabase = () => new Promise((resolve, reject) => {
    if (window.supabase?.createClient) return resolve(window.supabase);
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.onload = () => window.supabase?.createClient
      ? resolve(window.supabase)
      : reject(new Error('Supabase client library did not load.'));
    script.onerror = () => reject(new Error('Could not load the Supabase client library.'));
    document.head.appendChild(script);
  });

  const setAdminView = (authenticated) => {
    const login = document.getElementById('admin-login-view');
    const dashboard = document.getElementById('admin-dashboard-view');
    if (login) login.classList.toggle('hidden', authenticated);
    if (dashboard) dashboard.classList.toggle('hidden', !authenticated);
    if (!authenticated) return;

    // Reinitialize the existing admin UI only after Supabase confirms the allowlisted user.
    ['populateTestNumberDropdowns', 'renderAdminQuestionList', 'renderAdminLeaderboardTable', 'updateAiLiveSiteSummary']
      .forEach((name) => { if (typeof window[name] === 'function') window[name](); });
  };

  const showError = (message) => {
    const box = document.getElementById('admin-login-error');
    if (box) {
      const text = box.querySelector('span');
      if (text) text.textContent = message;
      box.classList.remove('hidden');
    }
  };

  const clearError = () => {
    const box = document.getElementById('admin-login-error');
    if (box) box.classList.add('hidden');
  };

  const start = async () => {
    const { createClient } = await loadSupabase();
    const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
    window.cdaSupabase = client;

    const verifyUser = async (user) => {
      if (user?.email?.toLowerCase() === ADMIN_EMAIL) {
        setAdminView(true);
        return true;
      }
      setAdminView(false);
      if (user) await client.auth.signOut();
      return false;
    };

    // Replace the legacy localStorage credential check with Supabase Auth.
    window.handleAdminLogin = async (event) => {
      event?.preventDefault();
      clearError();
      const idField = document.getElementById('admin-id-input');
      const passwordField = document.getElementById('admin-pass-input');
      const submit = document.getElementById('admin-login-submit-btn');
      const email = (idField?.value || '').trim().toLowerCase();
      const password = passwordField?.value || '';

      if (!email || !password) return showError('Enter your authorized email ID and password.');
      if (email !== ADMIN_EMAIL) return showError('This account is not authorized for the Admin Portal.');

      if (submit) submit.disabled = true;
      try {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error || !(await verifyUser(data?.user))) {
          showError('Sign-in failed. Check your email and password, then try again.');
          return;
        }
        if (passwordField) passwordField.value = '';
        setAdminView(true);
        if (typeof window.showToast === 'function') window.showToast('Admin signed in successfully.', 'success');
      } catch (error) {
        showError(error?.message || 'Unable to sign in. Please try again.');
      } finally {
        if (submit) submit.disabled = false;
      }
    };

    window.clearAdminLoginError = clearError;
    window.logoutAdmin = async () => {
      setAdminView(false);
      const { error } = await client.auth.signOut();
      if (error) showError('Sign-out could not be completed. Please reload and try again.');
      const idField = document.getElementById('admin-id-input');
      const passwordField = document.getElementById('admin-pass-input');
      if (idField) idField.value = '';
      if (passwordField) passwordField.value = '';
      if (typeof window.showToast === 'function') window.showToast('Signed out of Admin Portal.', 'info');
    };

    // Hide admin dashboard until the persisted Supabase session is checked.
    setAdminView(false);
    const { data: { session }, error } = await client.auth.getSession();
    if (error) throw error;
    await verifyUser(session?.user || null);
    client.auth.onAuthStateChange((_event, nextSession) => {
      // Avoid awaiting Supabase calls from inside this callback.
      if (nextSession?.user?.email?.toLowerCase() === ADMIN_EMAIL) setAdminView(true);
      else setAdminView(false);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => start().catch((error) => {
      setAdminView(false);
      showError(error?.message || 'Supabase authentication could not initialize.');
      console.error('Admin authentication initialization failed:', error);
    }), { once: true });
  } else {
    start().catch((error) => {
      setAdminView(false);
      showError(error?.message || 'Supabase authentication could not initialize.');
      console.error('Admin authentication initialization failed:', error);
    });
  }
})();
