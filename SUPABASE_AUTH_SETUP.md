# Supabase admin authentication setup

The Supabase auth module is in `supabase-admin-auth.js`. The current `index.html` still needs the module script tag and a compatible admin login form before this module can protect the admin interface.

## Supabase configuration

1. Enable the Email provider in Supabase Authentication.
2. Create and confirm `immr.sarkar@gmail.com` in Authentication → Users. Set/reset the password only in Supabase; never put it in source code.
3. Disable public sign-ups if only the pre-created administrator should authenticate.
4. Add `https://megatron1708.github.io/chakrirdishaacademy/` to the allowed redirect URLs.
5. Never expose a service-role or secret key in this static website. A publishable key is intended for browser use; rotate it if desired.

## Required HTML integration

The module expects these element IDs: `admin-login-view`, `admin-dashboard-view`, `admin-id-input`, `admin-pass-input`, `admin-login-error`, and `admin-login-submit-btn`. Add the login markup and this script after the existing application script and immediately before `</body>`:

```html
<script type="module" src="./supabase-admin-auth.js"></script>
```

The login ID must be the authorized email address. Supabase Email/Password does not authenticate a separate arbitrary ID.

## Security limitations

This only gates the admin interface. The portal's localStorage-based data is not protected or shared securely. For secure shared admin data, move reads/writes to Supabase and enforce authorization with Row Level Security policies. Do not rely on client-side email checks to authorize database writes.

Remove any old hardcoded admin ID/password checks from the portal before deployment. Any credentials previously included in source or chat should be changed in Supabase.
