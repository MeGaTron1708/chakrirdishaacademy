# Supabase admin authentication integration

This project uses a static GitHub Pages front end. The admin login must authenticate through Supabase Auth; a password or trusted session flag in HTML/localStorage is not secure.

## Configure Supabase

1. In Supabase, enable **Authentication → Providers → Email**.
2. Create/confirm the authorized user `immr.sarkar@gmail.com` in **Authentication → Users**. Set or reset its password in the Dashboard; do not put a password in source code.
3. Disable public sign-ups if candidates should not create Supabase accounts.
4. Add `https://megatron1708.github.io/chakrirdishaacademy/` to the Supabase Auth site's **Redirect URLs**.
5. Never expose a `service_role` or secret key in this static website. The publishable key in `supabase-admin-auth.js` is designed for browser use, but database authorization still must be enforced with RLS policies.

## Integrate the script

Add this script tag after the existing application script and immediately before `</body>` in the deployed HTML page:

```html
<script src="supabase-admin-auth.js"></script>
```

The script replaces the legacy `handleAdminLogin`, `clearAdminLoginError`, and `logoutAdmin` handlers, verifies the exact allowlisted email with Supabase, checks the restored Supabase session, and fails closed if authentication cannot initialize. The existing login form's ID field should contain the administrator email address.

## Important security limitation

This change authenticates the admin UI, but the current website stores portal data in browser storage. Browser-only UI gating does not secure shared data from a determined user. For real protection of questions, settings, and leaderboard writes, move the data to Supabase and configure Row Level Security so only the authorized admin UID/email can perform writes; allow public read access only where intended. Do not rely on a front-end email allowlist as the only authorization for database writes.

The password previously posted in chat is not included in this repository. Change it in Supabase before using the site.
