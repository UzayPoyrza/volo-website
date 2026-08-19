# Volo content dashboard

The private `/dashboard` route is an internal console for remotely managed Volo
content and API connection settings. It uses the same Supabase project as the
mobile app. Newsletter/update content and the API proxy remain separate
features even though the team manages them from one dashboard. CI/CD is a third,
unrelated project.

## What the dashboard manages

- Newsletter articles
- iOS update availability, including the version, message, App Store link, and
  publication time
- Draft, previewed, published, scheduled-by-date, and archived content. Saving
  opens a private preview and never changes the app's published copy. Publishing
  copies the reviewed draft into a separate live snapshot. Publication times
  are entered, stored, and shown in UTC, so a scheduled item goes live at the
  same moment regardless of the editor's local timezone. Leaving the time empty
  publishes immediately after approval on the preview screen.
- Third-party API provider addresses, endpoint paths, timeouts, cache durations,
  and enabled states

Nothing is permanently deleted through the dashboard. Team members archive old
content so it remains recoverable.

## Security model

1. Every teammate signs in with their own Supabase Auth account, using Google,
   a one-time email sign-in link, or an email and password. There is no shared
   account and no public sign-up.
2. `public.content_admins` is the allowlist of accounts permitted to use the
   dashboard.
3. Postgres Row Level Security checks that allowlist on every write, even if
   someone tries to bypass the website.
4. The website uses only the public Supabase publishable key. It does not need
   or expose the service-role key.
5. Pilots can read only content that is published and whose publication time
   has arrived.
6. Only dashboard admins can read or edit API connection settings. Adapter code
   and secret values cannot be changed through the website.

The schema is defined in the mobile repository migration:

```text
../volo/supabase/migrations/20260819090000_remote_content_dashboard.sql
../volo/supabase/migrations/20260819150000_api_proxy_connections.sql
../volo/supabase/migrations/20260819190000_content_preview_workflow.sql
```

The migration creates separate tables because articles and app releases have
different fields and safety rules. They still share authentication, publishing
patterns, permissions, and the website dashboard.

## Website configuration

Set these values locally in `.env.local` and in the Vercel project settings:

```text
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
NEXT_PUBLIC_SITE_URL=https://www.volopilot.app
```

These are browser-safe project identifiers. Never add the Supabase service-role
key to a `NEXT_PUBLIC_` variable.

`NEXT_PUBLIC_SITE_URL` is used only to build the Supabase sign-in redirect URLs,
so it must be the host the team opens the dashboard on. It is not the marketing
site's canonical domain: `voloapp.co` stays the canonical SEO host defined by
the site metadata in `src/app/layout.tsx` and `src/app/sitemap.ts`. Both hosts
serve the same deployment, and crawlers are kept off `/dashboard` and `/auth`
through `src/app/robots.ts`.

Add these Supabase Auth redirect URLs before enabling Google sign-in and the
secure email sign-in links:

```text
http://localhost:3000/auth/callback
https://www.volopilot.app/auth/callback
http://localhost:3000/auth/confirm
https://www.volopilot.app/auth/confirm
```

Google sign-in returns through `/auth/callback`; the emailed one-time links
return through `/auth/confirm`. Both must be allowlisted or Supabase falls back
to the Site URL and the sign-in never completes.

## Adding the first administrators

First ensure each teammate has signed in or otherwise has an account listed in
Supabase Authentication → Users. Then run this in the Supabase SQL Editor for
each approved teammate:

```sql
insert into public.content_admins (user_id, display_name)
select id, '<team member name>'
from auth.users
where lower(email) = lower('<team member email>');
```

Removing a row from `content_admins` removes dashboard permission without
deleting that person's normal Volo account.

The live allowlist contains only:

- `upoyrazlol@gmail.com`
- `ipoyraz@hotmail.com`

The Supabase project team lists `uzay@launchspace.org` as Owner and
`ipoyraz@hotmail.com` as Administrator. Both dashboard emails now also have app
Auth users and live `content_admins` rows. Project membership and dashboard
access remain separate permissions.

## Mobile read contracts

The app reads versioned Postgres functions through the Supabase client. No Edge
Function is required for these stored-content reads.

### Newsletter

```ts
const { data } = await supabase.rpc("get_news_articles_v1");
```

```json
{
  "schemaVersion": 1,
  "articles": [
    {
      "id": "uuid",
      "slug": "welcome-to-volo-news",
      "title": "Welcome to Volo News",
      "excerpt": "Short summary",
      "body": "Full article",
      "publishedAt": "2026-08-19T12:00:00Z",
      "updatedAt": "2026-08-19T12:00:00Z"
    }
  ]
}
```

### iOS update availability

```ts
const { data } = await supabase.rpc("get_ios_update_v1");
```

```json
{
  "schemaVersion": 1,
  "update": {
    "platform": "ios",
    "latestVersion": "1.6.0",
    "title": "A new Volo update is available",
    "message": "Update in the App Store when convenient.",
    "appStoreUrl": "https://apps.apple.com/app/id…",
    "publishedAt": "2026-08-19T12:00:00Z",
    "isRequired": false
  }
}
```

When no update is published, `update` is `null`. Version one is optional-only:
the database rejects `isRequired: true`, and the dashboard exposes no forced
update control.

The mobile integrations should cache the last valid response, refresh in the
background, fail silently offline, and never delay startup. Those app-side
changes are separate from this website dashboard.

## API connections

`/dashboard/apis` controls where Volo's versioned proxy routes send provider
requests. Saving a change updates `public.api_connections`; Postgres records the
old and new values in `public.api_connection_changes` automatically.

The editable fields are deliberately limited to the provider name, approved
HTTPS address, endpoint path, timeout, cache duration, and enabled state. The
dashboard and Edge Function both reject unsafe hosts. Changing request formats,
response parsing, or credentials still requires a reviewed function deployment.

The route and error contract is documented in:

```text
../volo/docs/API_PROXY_CONTRACT.md
```

## Production status

The dashboard is deployed at `https://www.volopilot.app/dashboard`. Production
Supabase contains the content, app-release, API-connection, and audit tables.
The approved dashboard accounts are `upoyrazlol@gmail.com` and
`ipoyraz@hotmail.com`; both can use a one-time email link instead of sharing a
password. The provider proxy is deployed separately in the mobile repository's
Supabase project.

The mobile app still needs a later release to read the content functions and
replace its direct provider calls with the Volo proxy routes.
