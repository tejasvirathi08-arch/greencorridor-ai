# GreenCorridor AI · Jaipur training project

**Start here** — [Submission guide](START-HERE.md) · [Rehearsal hub](http://127.0.0.1:3010/hub/) · [Saved training hub](http://127.0.0.1:3001/hub/)

**Android** — Install [the signed APK](dist/Android/GreenCorridor-AI.apk) for a login-only start and touch navigation in the shared online workspace. See [Android setup](android/README.md).

**Closed exercise pilot** — See [pilot/README.md](pilot/README.md) for the isolated application on [127.0.0.2 port 3100](http://127.0.0.2:3100/). Use start-pilot.bat. Training logins do not carry over. Staff applications need local operator approval.

Start **start-training.bat** in the extracted project directory with Node.js 24. Use the same hostname in all tabs. The recommended launcher listens on port 3001.

- [Citizen](http://127.0.0.1:3001/citizen/) creates practice requests and keeps a private tracking link.
- [Central command](http://127.0.0.1:3001/command/) opens a local admin demo and dispatch queue.
- [Role login](http://127.0.0.1:3001/console/#login) opens hospital, traffic, admin and driver views.
- [Driver home](http://127.0.0.1:3001/) offers shared dispatch and independent offline practice.

Read [the training guide](TRAINING.md), [requirements](docs/SRS.md), [diagrams](docs/diagrams.md), [API](docs/API.md), [test results](docs/TESTING.md), [paper](docs/paper.md) and [hardware notes](prototype/README.md). Open docs/presentation.html directly and use the arrow keys. The illustrated walkthrough is docs/walkthrough.avi.

Local training only. Use fictional details. Administrator demo access is intentionally open on this machine. Keep the app private and never treat a training request as an emergency call.

## Alternate launcher on port 3000

Install Node.js 24. Extract the whole ZIP into a writable folder. On Windows double-click start.bat, or run `node server.mjs` from this directory. Leave the terminal open and visit http://127.0.0.1:3000 in your browser. No npm install, cloud account or API key needed. Ctrl+C stops the server. Run `node tests/integration.mjs` from this folder for isolated API tests on port 32917.

## Driver app

The main URL opens the driver demo after the splash screen. Select View request, Accept request, Request green corridor and Start navigation. Use Simulate for failure scenarios or to advance to the hospital. Mark arrival, confirm arrival and complete handover. Profile includes language, voice, text size, dark mode, permissions and onboarding. Log out to try registration.

If port 3000 is occupied, run `$env:PORT=3001; node server.mjs` in PowerShell and visit http://127.0.0.1:3001/. Restart the server after server code changes.

Use Live dispatch for shared trips. The illustrated offline practice option has separate browser-only history. Signing in opens your role dashboard. Use fictional information only.

Run `node tests/driver.mjs` for offline rendering, journey and registration checks.

## Shared dashboard walkthrough

Open `/console/` on the same server for the original multi-role simulation and account approvals.

1. Choose Sign in and select Hospital dispatch under Try a demo role. Enter Durgapura, choose RJ-14-PA-4821 and submit.
2. Open the address in a fresh tab and pick the driver with that vehicle number. Accept the journey. A server event triggers a refresh, with one-second polling for playback. GPS is optional and needs browser permission. Stop sharing clears the last fix after the server confirms the update.
3. In another fresh tab choose Traffic control. Restore normal traffic to release a simulated reservation and pause that trip's clock. Resume to restart. Try two vehicles at the same junction with different severity levels.
4. Mark arrival in the driver tab. Check the hospital history, alerts and CSV export.
5. Choose Register for Hospital dispatch, Ambulance driver or Traffic control. Pick any unique login ID (username, number or email, up to 90 characters, case-insensitive) and a demo password of 10 to 128 characters. Sign in immediately. Driver vehicle numbers must be unique. Driver mobile numbers also work as login IDs. Administrators can review older pending accounts. Login sessions are scoped to a tab. If you duplicate a signed-in tab it may inherit the same session.
6. Simulation runs separately from dispatch. Settings offer larger text, priority filtering, Hindi navigation labels and driver speech where supported.

## Implementation

Node HTTP server, SQLite database beside server.mjs, vanilla JS and CSS. The running UI uses the supplied preview SVG and simplified responsive screens. The database is created automatically. Keep corridor.sqlite private. With the server stopped, move it to another folder to start fresh.

All API calls use POST with application/json. Public endpoints include /demo, /register, /recover, /request, /track and /login. Send the returned token as Authorization: Bearer TOKEN for /state, /dispatch, /trip, /review, /read, /settings, /lab, /stream, /milestone, /capacity, /manage, /signal, /density and /logout. See tests/integration.mjs for complete request examples. Transactions and a unique active-trip index protect against double booking. Events and preferences persist. The dashboard shows up to 100 recent events.

## Limits

Local training only. Anyone on this machine can enter demo roles including admin and issue recovery codes. Never expose the server publicly or use personal data. No emergency service, real traffic signal or hospital network is connected. See TRAINING.md for simulation assumptions and prototype setup.

## Backend layout

Run `node server.mjs` from the project root. The entry point starts the HTTP listener. Keep the entire `backend/` directory with it.

| File in backend/ | Responsibility |
| --- | --- |
| network.mjs | Local route planning, directions and proximity |
| operations.mjs | Capacity, junctions, trip milestones and account controls |
| stream.mjs | Authenticated update notifications |
| http.mjs | Local HTTP checks, static files and JSON requests |
| routes.mjs | API routing and transaction boundaries |
| database.mjs | SQLite connection, query helpers and initial demo accounts |
| schema.sql | Tables and indexes |
| auth.mjs | Registration, passwords, sessions and role checks |
| accounts.mjs | Preferences, notification status and account review |
| dispatch.mjs | Hospital dispatch and ambulance availability checks |
| trips.mjs | Trip actions, GPS updates and traffic controls |
| dashboard.mjs | Role-specific trip, fleet and event data |
| simulation.mjs | Scenario calculations |
| catalog.mjs | Shared destinations and categories |
| validation.mjs | Request validation helpers |
