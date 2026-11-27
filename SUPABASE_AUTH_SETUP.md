# Supabase admin sign-in integration

The `supabase-admin-auth.js` module is intended for the standalone admin view in `cbt_online_examination_portal_ai_website_architect.html` (or the corresponding portal page).

## Connect the module

1. Add this module script after the existing application script and before `</body>`:

   ```html
   <script type="module" src="./supabase-admin-auth.js"></script>
   ```

2. Keep the existing IDs used by the login/dashboard: `admin-login-view`, `admin-dashboard-view`, `admin-id-input`, `admin-pass-input`, `admin-login-error`, and `admin-login-submit-btn`.
3. In Supabase, enable the Email provider, create/confirm the administrator account for `immr.sarkar@gmail.com`, and disable public sign-ups if no other users should register. The “Administrator ID” field must contain that account's email; Supabase email/password auth does not authenticate a separate arbitrary ID.
4. Add `https://megatron1708.github.io/chakrirdishaacademy/` to the Supabase project's allowed redirect URLs.
5. Never add a service-role key or a password to the repository. The publishable key in the module is browser-safe by design; rotate it in Supabase if you want to replace the exposed value.

## Important security limitation

This module authenticates the admin UI with Supabase Auth and checks the signed-in email. It does **not** make data mutations secure by itself. The supplied portal keeps site configuration and question data in browser `localStorage`; a visitor can modify their own browser state or call client-side functions directly. To protect and share admin-managed content, migrate writes to Supabase tables/storage and enforce authorization with Row Level Security policies (and, where appropriate, server-side functions). Do not treat hiding the dashboard as a substitute for database authorization.

The original supplied HTML also contains default credentials in client-side JavaScript. Those are exposed to every visitor and must be removed from the original application logic; never reuse those defaults as a real password.
