# Verification report

The six mock clients exercise APK and website entry modes, role-specific navigation, language selection and theme switching. Check the live Netlify deployment on one desktop browser and in the Android WebView for layout, keyboard and touch behavior.

tests/team.mjs runs six isolated simulated browser contexts against a shared fixture. It covers check-ins, cross-role events, the simulated route, road changes, zoom, handover, receipt, rating, fallback polling and sign-out. It does not verify remote SQL, live sockets, physical devices or browser layout.

tests/online.mjs exercises the generated page with mock Auth and RPC responses, six roles, routing, polling, sign-out and key filtering. It does not execute PostgreSQL. See ONLINE.md for live checks.

tests/exercise.mjs covers 240 paired scenarios, conflict timing, feedback undo and a simulated serial sequence. tests/integration.mjs checks the lab page, script and default calculation. See Competition.md for manual checks. No field outcomes are inferred.

The tests use synthetic trips and temporary databases. No external emergency action was initiated.

| Check | Result | Evidence |
| --- | --- | --- |
| Driver registration, mobile login, roles and practice journey | Passed | node tests/driver.mjs |
| Permissions, capacity, route change, priority, proximity, breakdown, receipt and password recovery | Passed | node tests/operations.mjs |
| Dashboard composition and stream notifications | Passed with mock DOM and response stream | node tests/operations.mjs |
| Citizen access, competing assignments, cancellation, feedback, clearing GPS, failure and integrity detection | Passed | node tests/citizen.mjs |
| Traffic preview | Passed with a fixture, missing-key and unauthorized cases | node tests/citizen.mjs |
| Route failures and forecasts | 154 paths, 14 disconnected cases, 51 predictions per sequence | node tests/benchmark.mjs |
| Registration through restart, session persistence and assets | Passed through an in-process request adapter with child process restarts | node tests/integration.mjs --handler |
| Portal rendering | Simulated DOM and map | node tests/portal.mjs |
| Camera counter sample labels | Two frames, mean 15 percent | python prototype/traffic.py --sample |
| Rehearsal, backup and icons | Rehearsal script with simulated document and API, restored snapshot checks and PNG dimensions passed | node tests/submission.mjs |
| Pilot | Sign-in, approval, permission boundaries, GPS expiry, consent, cookie and receipt checks passed with in-memory storage | node tests/pilot.mjs |
| Documents | 14 PDF pages rendered, 12-slide presentation passed Open XML schema validation | Windows PDF renderer and Open XML validator |
| Shared Android and desktop session | Separate simulated browser contexts using the same HTTP handler passed assignment, location removal, rerouting, receipt and rating | node tests/shared.mjs |
| Signed Android package | APK v2 signature, package content digest, asset matching, two shared destinations and offline role exercise passed in Node | node android/verify.mjs |
| Video structure | 240 JPEG frames with an AVI index | docs/walkthrough.avi |

## Remaining acceptance checks

- Install the APK on a test phone, forward the two ports with connect-android.bat and follow android/README.md. The Android SDK, ADB, emulator and device were unavailable here. A package check cannot establish installation.
- Direct TCP connections were denied with EACCES in the test environment. The integration suite exercised the actual handler through process messaging. Brave also failed to initialize its graphics process.

- Launch start-training.bat and open citizen, hospital, command, driver and traffic pages in separate tabs. Verify selecting an ambulance, accepting, travelling, arrival, receipt and rating. Test duplicate roles in fresh tabs.
- Exercise desktop and mobile breakpoints, Hindi text, keyboard access, motion preferences, audio opt-in, fullscreen and printing. Chrome and Edge headless did not produce a usable DOM in this environment. The browser self-test still needs to be run in the actual presentation browser.
- After a connected first visit, disconnect the server. Open a cached citizen page, save a draft and reconnect. Confirm that the request still needs manual submission.
- Configure an authorized provider key and confirm preview geometry, delay and directions. The real service was not called during testing.
- Run node tests/integration.mjs on a host allowing loopback sockets. Verify physical GPS, mock LED timeout and camera inference with a compatible board, camera and trusted weights.
- Keep a separately recorded event head for comparison. A local hash chain cannot withstand a party able to rewrite both the database and its reference digests. It covers recorded event rows only.
