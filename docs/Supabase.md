# Connect Supabase reports

Use a dedicated classroom project. The optional feature shares fictional simulation results between trusted users of the local app. Everyone with access to this local server can list recent simulations and save new ones. Keep the server on loopback. SQLite continues to handle users and dispatch. The pilot and standalone offline APK are unchanged.

1. Create or open a project in the [Supabase dashboard](https://supabase.com/dashboard). In SQL Editor run the contents of backend/supabase.sql once. The script creates public.gc_exercises with row level security and removes access for anon and authenticated roles. The backend uses the service role via a secret key.
2. Find the project URL in Connect and create a dedicated secret key under Settings → API Keys. On a trusted computer create a plain text file named .env.local next to server.mjs. Use the two lines below with your own values. Never send this file or the key to anyone. Keep it out of archives and cloud sync. The secret is privileged across the Supabase project.
   
       SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
       SUPABASE_SECRET_KEY=YOUR_SERVER_KEY

3. From the project root run `node --env-file=.env.local backend/check-cloud.mjs` with Node 24. This reads at most ten reports without inserting anything. If it fails check the project URL, key, Data API availability, exposed public schema and table permissions.
4. Restart start-rehearsal.bat or start-training.bat. Open Compare journeys, choose Load latest 10, then Save to Supabase and Load latest 10 again. Select the saved run to reapply its settings. Rehearsal restarts do not erase cloud rows. Repeated saves create separate rows. If a request times out check history before retrying.
5. Remove the two settings and restart to disconnect. Cloud rows remain until removed by the project owner through Table Editor. Revoke a compromised key in the dashboard.

Only server-calculated scenario fields and model results are stored, plus a generated ID, model version and database timestamp. Feedback, contact details, GPS, user accounts and local databases are excluded. No automatic upload occurs.

[Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys) · [Data API permissions](https://supabase.com/docs/guides/api/securing-your-api)
