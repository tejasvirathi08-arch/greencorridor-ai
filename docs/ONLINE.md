# GreenCorridor online classroom

One dedicated Supabase project serves one trusted training group. Participants use a browser on a laptop or phone. Only the generated static page is hosted. The Node demo, databases, secret keys and administrator tools stay on the instructor's computer. This is for fictional exercises only.

## Mobile APK

The installer is in dist/Android. Version 1.3 opens the #app-login view with a credential-only start. Mobile controls live in portal/android.css. A phone-sized browser also uses touch controls but retains the website landing page. Existing version 1.3 installations only need the hosted UI update. Close and reopen the application after deployment.

## Computer site

Publish only dist/online to the existing Netlify project. A wide browser uses portal/desktop.css with a fixed sidebar and a map beside active trips. The build includes the main app and a separate sandboxed street map. Approved participants can choose Preview Jaipur map from Home before a trip. The map loads MapLibre GL JS from cdnjs and tiles from OpenFreeMap. Select Diagram to use the embedded training network. All positions are simulated. The two views use the same accounts, authorization rules, data and alert channel.

## Using the role dashboards

Citizens can select a pickup on the diagram or from the list. Hospital staff assign from Queue and update beds in Capacity. Drivers follow Route and use the current trip action. Traffic staff set junction conditions. Command watches Overview and Network. Admins review activity in History, approve accounts in Members and check roll call in Account. Each role can check in under Account. The bell opens Activity. The theme button switches light and dark. The language button translates common interface labels. Location names, some server messages and additional text remain in English.

## Updating the existing Jaipur site

1. Run the updated backend/online.sql in the existing Supabase project as below. It preserves existing accounts, roles and trips and adds timestamps for roll call and route playback. The site still accepts the older schema without roll call.
2. In your existing Netlify project greencorridor-ai, open Deploys. Upload only dist/online. This folder is already built on the development laptop. Do not create a separate project. On another computer, rebuild as in section 2 first.
3. Check https://greencorridor-ai.netlify.app/ in a fresh browser tab. Look for “One ambulance. Six roles. One shared drill.” The Google verification meta tag stays in the template.
4. Install the signed dist/Android/GreenCorridor-AI.apk version 1.3 on your test Android phone. It opens the hosted credential form directly using #app-login. Sign out to return to the form. Create new accounts on the regular website.

## 1. Install the workspace

In PowerShell inside GreenCorridor, copy the migration.

    Get-Content -Raw .\backend\online.sql | Set-Clipboard

Open your existing project in Supabase, choose SQL Editor, create a query, paste and run the entire script. Check for “GreenCorridor workspace installed”. The script creates five new tables, enables RLS and checks grants. It leaves gc_exercises and local SQLite files alone. Browser access goes through the authenticated gc_workspace function. Do not add public table policies.

## 2. Create the web page

In Supabase Settings → API Keys copy the **publishable** key starting with sb_publishable_. Double-click build-online.bat in the project root, paste that key and press Enter. The builder uses the project URL already in .env.local. It rejects secret keys. If you prefer, add SUPABASE_PUBLISHABLE_KEY to .env.local and run the builder again.

## 3. Host just the online folder

Inspect dist/online. It should contain only index.html, map.html and push.js. Keep all three together at the site root. Deploy that folder to a trusted HTTPS static host, for example [Netlify Drop](https://app.netlify.com/drop). Do not upload the project root, dist itself, .env.local, the submission ZIP or any database. Do not allow the host to rewrite or inject scripts. The page checks its script hash. Keep control of the hosting account.

Open the HTTPS link. In Supabase Authentication → URL Configuration set the Site URL to that exact HTTPS site for a dedicated project. If the project has other apps, coordinate redirect settings with its owner first. Use a different browser tab for each account. Sessions are held in memory, so a reload requires sign-in. Only share the URL with participants. The Supabase server checks role permissions even if someone knows the link.

## 4. Approve the instructor and participants

1. Create an account using your own email on the new site. Complete email confirmation and sign in. You should see Waiting for approval. If using a closed group, the project owner can instead provision verified test accounts through Authentication → Users before sign-in.
2. In Supabase Table Editor open gc_members. Verify your own email and user ID against Authentication → Users. Change only your own role from pending to admin and save. Never make a stranger the first administrator. Refresh the page.
3. Participants must sign in once before they appear in Group access. Verify identities before approving. Assign citizen, hospital, driver, traffic or command. Use a dedicated email alias for training. Admins see all member emails and hospital and command users see driver emails.
4. For participants outside the Supabase project team, configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) for confirmation emails. For a private class consider disabling public signup after provisioning users. Keep accounts separate and use unique passwords.

## 5. Verify with two devices

- Use three accounts across three tabs or devices. On a phone, citizen submits Durgapura, priority 4. Hospital on the laptop should see the new case within a few seconds. Assign an approved driver and SMS Hospital.
- Driver accepts, requests a corridor and views the model route. Hospital confirms preparation. A traffic participant sets Gandhi Nagar to Roadblock with density 0. Look for the eastern bypass, then restore Auto. Changes expire after 15 minutes. Command observes active trips.
- Mark arrival and handover as driver, confirm receipt as hospital and rate as citizen. Check recent history after signing out and back in. Confirm a second citizen cannot see the first citizen's case, a pending account cannot access the board and a second assignment cannot reuse the active driver.
- Check in once for each role. Admin should see six roles within a 15-minute window. Confirm each participant's physical device separately. Repeating a check-in on another device with the same role still counts once.
- Start a trip, select it on the command map and tap Follow vehicle. With the driver in corridor stage the marker traverses a model route over 55 seconds. Playback stops at 98% until manual arrival. Clocks use device time. Changing roads recalculates the illustration from the pickup and can move the marker. No device location is collected.
- When Live updates appears, make a change in another tab. Check Activity and the visual banner. Sound is off until enabled. Public Supabase Realtime broadcast carries only an empty refresh signal. Each recipient reads authorized records via the existing function. A public signal is untrusted and cannot itself change trip data. If public channels are disabled or a socket fails, polling still works. There are no background push notifications.
- The page polls every five seconds while visible. If disconnected, check the last update time and refresh before retrying. It does not queue offline writes.

## Scope and recovery

This is a fresh online workspace. It does not migrate passwords, locations, history or local users. The original six-role demo and comparison report feature continue to work separately. The online mode shares requests, assignment, stage changes, preparation, road conditions, capacity, ratings and recent history. Routing uses the local model with shared road inputs. There is no live GPS, public signal control, clinical dispatch or automatic SQLite synchronization.

Views show up to 200 recent cases with active cases first. The admin sees the latest 50 logged actions. A driver can be assigned while offline. Confirm participation with the instructor before dispatch. For an account involved in an active trip, complete the exercise before reassigning its role. For urgent revocation, use Supabase Table Editor to set the member role to disabled. Do not delete members referenced by cases. Use Supabase Auth to manage passwords and account access. Retention and deletion are the project owner's responsibility.

If the SQL installation fails, keep the error text and review the failing statement. Do not disable RLS. A missing gc_workspace function usually means the script has not been installed in the project corresponding to the publishable key. A blank page after hosting may indicate the host changed the generated script. Rebuild and deploy the original file.

[Supabase Auth](https://supabase.com/docs/guides/auth/passwords) · [API key types](https://supabase.com/docs/guides/getting-started/api-keys) · [Database functions](https://supabase.com/docs/guides/database/functions)
