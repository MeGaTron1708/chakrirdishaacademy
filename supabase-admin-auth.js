// Supabase email/password gate for the standalone admin view.
// Load this as a module after the portal's existing scripts:
// <script type="module" src="./supabase-admin-auth.js"></script>
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://fyarmupburiyrhisscde.supabase.co';
// Publishable keys are intended for browser use. Never put a service-role key here.
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_SdLUgR6VHmRRKeesbBkK0A_lcKgRtU8';
const ADMIN_EMAIL = 'immr.sarkar@gmail.com';
const ADMIN_SESSION_KEY = 'cda_admin_session_v5';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
const byId = (id) => document.getElementById(id);

function isAllowed(user) {
  return String(user?.email || '').trim().toLowerCase() === ADMIN_EMAIL;
}

function showLogin(message = '') {
  byId('admin-login-view')?.classList.remove('hidden');
  byId('admin-dashboard-view')?.classList.add('hidden');
  const error = byId('admin-login-error');
  if (error) {
    error.classList.toggle('hidden', !message);
    const text = error.querySelector('span');
    if (text && message) text.textContent = message;
  }
}

function showDashboard() {
  byId('admin-login-view')?.classList.add('hidden');
  byId('admin-dashboard-view')?.classList.remove('hidden');
  // Refresh the existing page's admin data views after successful authentication.
  for (const fn of ['populateTestNumberDropdowns', 'renderAdminQuestionList', 'renderAdminLeaderboardTable', 'updateAiLiveSiteSummary']) {
    if (typeof window[fn] === 'function') window[fn]();
  }
}

// Fail closed immediately; do not trust the old client-controlled session flag.
try { window.sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
showLogin();

window.clearAdminLoginError = () => showLogin();
window.handleAdminLogin = async (event) => {
  event?.preventDefault();
  const id = byId('admin-id-input');
  const password = byId('admin-pass-input');
  const submit = byId('admin-login-submit-btn');
  const email = String(id?.value || '').trim().toLowerCase();
  const secret = String(password?.value || '');

  if (email !== ADMIN_EMAIL) {
    showLogin('Invalid administrator email or password.');
    return;
  }
  if (submit) submit.disabled = true;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: secret });
    if (error || !isAllowed(data?.user)) {
      if (data?.user) await supabase.auth.signOut();
      showLogin('Sign-in failed. Check your email and password.');
      return;
    }
    if (password) password.value = '';
    showDashboard();
    window.showToast?.('Signed in to the Admin Portal.', 'success');
  } catch {
    showLogin('Unable to contact Supabase. Please try again.');
  } finally {
    if (submit) submit.disabled = false;
  }
};

window.logoutAdmin = async () => {
  await supabase.auth.signOut();
  showLogin();
  const id = byId('admin-id-input');
  const password = byId('admin-pass-input');
  if (id) id.value = '';
  if (password) password.value = '';
  window.showToast?.('Signed out of Admin Portal.', 'info');
};

// Restore only a valid allowlisted Supabase session. Ignore untrusted local flags.
supabase.auth.getSession().then(async ({ data, error }) => {
  const user = data?.session?.user;
  if (!error && isAllowed(user)) showDashboard();
  else {
    if (user) await supabase.auth.signOut();
    showLogin();
  }
}).catch(() => showLogin());

supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT' || !isAllowed(session?.user)) showLogin();
  else if (session?.user) showDashboard();
});
