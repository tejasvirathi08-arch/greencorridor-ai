# Green Corridor training guide

Run start-training.bat on Windows with Node.js 24. Open http://127.0.0.1:3001/console/#login in separate fresh tabs. Keep the database private. The demo administrator can reset passwords, so use fictional data and unique practice passwords only.

## Citizen and command workflow

Open /citizen/ and /command/ in separate tabs on the same local origin. Choose a simulated priority and send a practice ticket. The citizen link contains a tracking secret in the fragment. Keep it private. Coordinates are optional and are cleared on cancellation or arrival. Unassigned tickets retain coordinates until cancelled or completed. For a local-only exercise, omit GPS.

Enter the command demo. Select a dispatch hospital, receiving site and available vehicle. Assign it once. Alternatively, hospital staff can select the destination and vehicle in New dispatch, then use Assign selected ambulance in Hospital queue. Open the assigned driver in another tab to accept. Once the driver marks arrival, the citizen can give a single rating. The ETA represents the simulated trip to the hospital.

Live tiles and the independent TomTom street preview are optional. Set TOMTOM_KEY in the server environment before launch to use Street preview on an active trip. It sends the public model landmarks and gets a traffic-aware comparison. It never sends the citizen's coordinates to that provider. The preview is separate from the simulated graph and updates on request. Access may require a paid provider account.

The control centre shows driver presence within 30 seconds, occupancy where total beds are supplied, the training congestion layer, simulated failures and the five-minute density estimate. Enter at least three observations spanning a minute. Verify audit checks a local event chain. The first use seals older rows as a baseline. Protect a separate checkpoint for later comparison. There is no external timestamp or append-only storage.

The top bar switches common labels between Hindi and English, toggles the theme and enables a local sound. Some generated text remains English. After the first successful page load in a service-worker-compatible browser, the app caches local static assets. Save draft stores only a citizen scenario, never GPS. Reopen and submit manually when the server returns. A draft does not dispatch anything.

## Run a shared trip

1. Select Hospital dispatch. Publish free beds, ICU capacity and services. Select a pickup from the junction list and assign an available vehicle. Each training hospital can update any of the three simulated sites.
2. Open the matching ambulance driver in another tab. Accept the request. Use Settings to enable voice. Optional GPS sends the latest fix to the local app. Participants with access to that trip, including traffic and admin, can see it. Stop sharing clears the last fix after a successful server update. Arrival and cancellation also clear it.
3. Open Traffic control. Apply an accident, roadblock, green, hold or congestion level. Changes expire after 15 minutes. Higher severity wins conflicts, then earlier start. Restore normal traffic pauses a trip and releases its reservation. Resume starts it again. Manual overrides take precedence until changed or expired.
4. Try Corridor request, SOS or Breakdown. These only record local simulated events. Breakdown removes a vehicle from availability until an administrator returns it. The hospital can mark Prepare. After Mark arrival, the driver selects Handover in history, followed by Received in the hospital tab.
5. Print the dashboard with Print / PDF and select Save as PDF. Excel XML produces a SpreadsheetML file for Excel. CSV remains available.
6. In Administrator, review performance, account status, vehicle availability and audit history. Recovery code creates a one-time code valid for 15 minutes. Enter it under Reset password on the console login screen with the registered ID. Suspension ends existing sessions.

## How to interpret the map

Leaflet is bundled under console/vendor with its license. Street tiles are optional. Loading them contacts OpenStreetMap and shares the viewed area. The graph and facilities are approximate simulation coordinates. Unknown pickup labels fall back to Durgapura. The simulated route uses Dijkstra with reported conditions and a bypass. A route change remaps the current playback fraction onto the new path and may move a marker abruptly. No route means the model found no connected path.

Direction prompts are for this tabletop scenario only. GPS markers are independent of model playback. A fresh fix within 500 m of a training junction produces a proximity label. A fix older than 30 seconds is marked stale. The capacity suggestion ranks sites by straight-line distance and reported beds, requiring ICU capacity for simulated severity 4 or 5. It does not evaluate clinical suitability.

The playback clock runs for 55 seconds excluding pauses. Signal queues are simulated indicators and do not stop the clock. The ETA starts at 67 seconds per km with a congestion adjustment. After three qualifying completed trips in the viewer's history, the model fits seconds per km using a linear regression through the origin, with a 10x time scale. The estimate and savings are hypothetical and can differ from playback. The lab and offline illustrated practice are independent scenarios.

## Optional computer vision

Run python prototype/traffic.py --sample for an offline label-count example. For local footage, install the dependencies in prototype/requirements.txt in a compatible Python environment. Use a trusted local YOLO detection model and fictional or authorized footage.

    python prototype/traffic.py --video training.mp4 --weights model.pt --publish 3 --port 3001

Omit --publish for analysis only. With --publish, enter a registered traffic control account to update one junction with the average density after the video finishes. A manual override blocks publication. OpenCV samples every fifteenth frame. The density proxy uses 20 vehicles per frame as 100 percent by default. Ambulance counting requires a model with an ambulance class. No model weights, training footage or accuracy claims are included. Detections do not override signals.

## Optional ESP32 tabletop LEDs

Use a compatible ESP32 development board with onboard or prewired resistor-limited indicators on GPIO 18 for green and GPIO 19 for red. Load prototype/SignalDemo/SignalDemo.ino using the Arduino ESP32 toolchain. In a Web Serial capable browser select a junction and USB LED demo. Choose only the demo board. It reads G or R at 115200 baud and returns to red after four seconds without updates. Only connect to isolated display LEDs.

## Checks

Run node tests/driver.mjs, node tests/operations.mjs, node tests/shared.mjs, node android/verify.mjs, node tests/citizen.mjs, node tests/portal.mjs, node tests/benchmark.mjs and node tests/integration.mjs --handler. Use node tests/integration.mjs for live loopback testing. The first two use memory databases. The console uses native HTTP streaming and polling, SQLite and vanilla JavaScript. No public deployment, map subscription or external traffic feed is configured.

