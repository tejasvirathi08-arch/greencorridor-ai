# GreenCorridor AI · Academic submission

## Two release folders

- Android phone — dist/Android contains the signed installer. Version 1.3 opens the hosted login page directly.
- Computer website — dist/online contains the Netlify deployment. Publish this folder only. This also updates the interface inside the installed app.

## Multi-device training

Follow docs/ONLINE.md to install backend/online.sql and build the separate HTTPS site with build-online.bat. Publish only dist/online. The server, ZIP and offline APK are not web deployments.

## Optional cloud reports

See docs/Supabase.md for setup. Keep .env.local private. Local exercises work without Supabase.

## Competition demo

Open **Compare journeys** from the hub. Follow docs/Competition.md for the pitch, experiment, costs, questions and volunteer protocol. The lab runs independently of dispatch history.

## First run

1. Extract the full archive to a writable folder. Install Node.js 24 if needed. No npm installation, cloud key, Python or hardware is needed for the main demonstration.
2. Double-click start-rehearsal.bat. Keep its terminal open. Visit http://127.0.0.1:3010/hub/ in a modern browser. This server starts empty every time. Use the six role cards, which open independent tabs.
3. Use Run browser self-test on the rehearsal hub. It creates one completed practice trip. Restart rehearsal if you want a clean history for recording.
4. Follow docs/rehearsal.md for the five-minute demonstration and viva preparation. The hub can record a silent browser window if your browser permits it. Never capture private tabs.
5. Run check-project.bat for the repeatable test suite. See docs/TESTING.md for test boundaries.

## Android and shared exercise

Install dist/Android/GreenCorridor-AI.apk as an update. Version 1.3 opens the online sign-in page directly. Publish dist/online to the existing site first. See android/README.md.

## Submission documents

- docs/Project-Report.pdf contains the project report and measured results.
- docs/GreenCorridor.pptx is an editable 12-slide presentation. docs/presentation.html is a browser alternative.
- docs/Technical-Paper.pdf is a two-column technical paper draft. Check your department's required format before submission.
- docs/Hardware-Schematic.pdf describes signal connections for a tabletop board. prototype/README.md describes setup and unverified parts.
- docs/SRS.md, docs/diagrams.md, docs/API.md and docs/TESTING.md document requirements, Mermaid diagrams, interfaces and tests.
- docs/walkthrough.avi is an illustrated video. It is not a screen recording.

## Personalize

Fill in the six fields in docs/student.json. From the project root, run python docs/paper_layout.py followed by python docs/slides.py with Python 3.11 or later. This overwrites the generated report, paper, schematic and slides. The report uses Western European PDF fonts. Check names, long text and your college format before printing. The PowerPoint text can also be edited directly.

## Other modes

- start-training.bat uses http://127.0.0.1:3001/hub/ and saves data. Never distribute the live database. One local snapshot per UTC date is created in private-backups while the default file server runs. Keep this folder private. It contains account hashes and free text. For recovery, stop the server, preserve the original database and test the snapshot first in a separate extracted copy as corridor.sqlite. Session records, reset records and GPS fields are cleared from snapshots.
- start-pilot.bat starts a separate manually reviewed exercise environment. Read pilot/README.md first. It is not needed for the final-year demonstration.
- Only use fictional data. The local role picker includes an unrestricted demo administrator. Do not expose this training server publicly. Real clinical outcomes, field traffic improvements, camera accuracy and physical board operation have not been established.

The submission package excludes saved databases, identity documents, local backups, credentials and provider keys.
