# GreenCorridor browser release

## Existing Supabase project

1. Back up your database. Run the complete [online.sql](../backend/online.sql) in SQL Editor. This updates the existing workspace function and adds three access-controlled tables. Check the success result. Test a separate training account first. Older clients cannot enter accounts with verified factors.
2. Enable authenticator app enrollment and verification in Supabase Auth. Use Account to register a time-based setup key and verify the code. Store a recovery copy in a secure password manager. Confirm a wrong code fails and a fresh correct code works after sign-out. Check the workspace RPC rejects an enrolled user at AAL1. Manage lost factors through the project administrator. Never send setup keys or codes to support.
3. Profile photos are small cropped JPEG thumbnails stored as account metadata and may be present in session tokens. Use a non-sensitive image. Verify persistence after signing back in. Test admin History downloads. They contain aggregate counts for the latest 50 actions.
4. In a secure browser, accept an assigned driver trip and explicitly start GPS in Account. Check command and admin for matching trip ID, coordinates, accuracy and timestamp. The route diagram remains simulated. Verify other roles cannot read coordinates. Hiding the page or stopping ends collection. Reads exclude fixes older than 30 seconds. The latest row is deleted on stop or later workspace actions. For cleanup after disconnected sessions, enable Supabase Cron and schedule the following query every minute.

~~~sql
delete from public.gc_fixes where stamp < now() - interval '30 seconds';
~~~

## Web Push

Run from the local source root. Use a real operator contact in place of the example. Keep the generated file private. The generator refuses to overwrite keys.

~~~text
node backend/setup-push.mjs mailto:operator@example.org
~~~

Run the printed public-key SQL. Link the Supabase CLI to the same project, then run the following. The webhook uses its own random header secret instead of a user JWT.

~~~text
supabase secrets set --env-file private-backups/.env.push
supabase functions deploy training-push --no-verify-jwt
~~~

Create a Database Webhook on public.gc_log for INSERT, HTTP POST to the training-push function URL. Add x-training-secret with the TRAINING_WEBHOOK_SECRET value from the private file. Use the default JSON payload. Limit admin access to webhook configuration. Verify a second approved user receives a generic alert after another user changes a training case. Check-ins are skipped. Notifications are group-wide and may continue after logout. Disable on shared browsers. Supported endpoint hosts are listed in the function. This small training deployment has no guaranteed delivery or retries.

## Vercel

Import the GitHub repository into Vercel with production branch main, framework Other, repository root as the static output and no build command. Publish only index.html, map.html and push.js. Disable preview deployments of source-code before connecting or deploy only the dist/online directory with the Vercel CLI. Never upload the full local workspace or private-backups. For a standalone deployment run the following from the project folder with an authenticated Vercel CLI.

~~~text
vercel --prod --cwd dist/online
~~~

Use the assigned production hostname. For a domain you own, add it under Project Settings > Domains and copy the DNS records Vercel displays to your DNS provider. Wait for verification and HTTPS. Keep the existing Netlify origin until migration is confirmed. Add the exact HTTPS root and /?reset=1 for the new host to Supabase Auth redirect URLs. Test Google authentication, recovery email and browser location permission on the new origin. Push subscriptions are per origin. The installed Android wrapper still targets Netlify.

## Verification

Run node tests/online.mjs, node tests/features.mjs and node tests/resilience.mjs. These are local simulations. Verify the SQL, Web Push, MFA, camera file picker and location permissions with disposable training accounts on actual devices before rollout. Use fictional exercises only.
