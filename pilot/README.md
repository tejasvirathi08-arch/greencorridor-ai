# Green Corridor closed exercise pilot

## What this does

This is an isolated field-test application. It has its own application database, manually reviewed staff accounts, practice pickup queue, explicit GPS sharing and an optional road preview. No request is delivered to a real ambulance or traffic controller. Do not enter patient information or use it to request emergency services.

The pilot is a single participating team. Approved dispatchers can see all waiting pickup labels. Treat each environment as one organization. Keep the training server on a separate host or offline for any private staging session. The training demo's administrator can be selected without credentials.

## Start locally

1. Run start-pilot.bat at the project root or run node pilot/server.mjs with Node.js 24. Visit http://127.0.0.2:3100/ on that computer. The different loopback address isolates cookies from the 127.0.0.1 training server.
2. Use Apply to create a test hospital and driver account with different login IDs. Use fictional IDs and long unique test passphrases. An application number is not proof of identity.
3. In a terminal opened at the project root, the operator runs node pilot/review.mjs list. Verify the organization, role and vehicle assignment independently against an authorized roster. For a classroom test use a fictional signed-off roster. Do not enter documents or personal information in the reference.
4. For each verified record use node pilot/review.mjs approved ID REFERENCE, substituting the numeric record ID and a non-sensitive approval reference. The operator can also use declined or suspended. Use node pilot/review.mjs audit to review changes. Only the operator with local database access can perform these actions. Restrict filesystem access to authorized operators.
5. Use separate browser profiles or devices for simultaneous staff roles. Cookies are shared across tabs in one profile. Each account supports one current session. The browser refreshes staff status every 2.5 seconds. Polling alone does not renew an idle session.
6. Submit a practice request. A random receipt in session storage lets that tab check status. Keep it private. Unassigned requests expire after an hour. The receipt expires 24 hours after closure. A requester can withdraw before assignment.
7. Assign the exercise to an approved vehicle. The driver accepts and explicitly starts GPS. Stop GPS clears the shared vehicle location. Completion clears pickup and vehicle coordinates from the live database record. End all exercises after testing. Active requests do not expire automatically.
8. Traffic observers see aggregate counts only. This application has no signal outputs. The separate tabletop demonstration remains in prototype/.

## Location and routing

A browser can supply actual coordinates after permission. The alternative USB GPS button reads an exercise receiver over Web Serial at 115200 baud. The ESP32 sketch GpsReceiver/GpsReceiver.ino uses TinyGPSPlus and a compatible GNSS module reporting NMEA on UART2 RX 16 at 9600 baud. The adapter sends FIX,latitude,longitude,HDOP. It is independent of the tabletop LED board. HDOP is dimensionless. The USB timestamp is the receipt time on the computer. Device authenticity is not checked. Use only an approved practice receiver.

The server drops old vehicle fixes from views after 30 seconds, then removes them during cleanup. GPS is never inferred from a simulation. Database backups and write-ahead logs may retain historical data. Use encrypted private storage, define a controlled backup lifetime and restrict access.

Provide TOMTOM_KEY in the server environment only when approved. The requester must allow external processing and the driver must confirm each preview. The preview uses current GPS and the requested pickup, refreshes on explicit action and expires on the screen after one minute. The chart displays coordinates and geometry without third-party map tiles. The preview is for evaluation only. There is no continuous turn-by-turn navigator or emergency-vehicle routing authorization. See [TomTom routing documentation](https://docs.tomtom.com/routing-api/documentation/tomtom-maps/v1/calculate-route).

## Private deployment preparation

The local launcher uses loopback only. For a controlled, multi-device test, operate a dedicated private HTTPS host with an authorized TLS certificate, private DNS and network restrictions. Set PILOT_ORIGIN to the exact HTTPS origin including its external port, PILOT_KEY and PILOT_CERT to the private certificate files, PILOT_BIND to the private interface, PILOT_PORT to the listener port and GC_DATA to a protected persistent directory. Do not publish the training app.

A Compose template is supplied for a single private host. Set PILOT_ORIGIN, KEY_FILE and CERT_FILE for the approved staging host. Run docker compose -f pilot/compose.yaml up --build -d from the project root after authorization. The port mapping is host-loopback only. Private ingress must preserve Host and Origin and connect over trusted HTTPS. The container account must be able to read the mounted TLS files. Use docker compose -f pilot/compose.yaml exec pilot node pilot/review.mjs list for container-managed accounts. Do not use the training database as a volume.

The template uses one local SQLite volume. It is not a managed cloud database. Do not run replicas against a shared filesystem. For a stopped backup, stop the process, copy the entire private data directory including any WAL and SHM files to encrypted storage, and test restore separately. A restored database can contain sessions. Revoke them before resuming access.

## Validation and release gates

Run node tests/pilot.mjs. It uses an in-memory database, simulated HTTP requests and a fixture for the traffic provider. The login design uses scrypt with unique salts, hashed session records and HttpOnly cookies. HTTPS adds Secure and a host-only cookie prefix. See [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). These checks do not establish production certification.

Before any real use, the operating organization must review privacy and retention, authenticate staff through its approved identity system and MFA, restrict operator access, test backups and failover, validate monitoring and alerts, test all browser, GPS and hardware paths, and arrange independent security and operational review. Rate limits are process-local. There is no managed cloud database, multi-tenant isolation, external identity proofing, signed hardware identity, public dispatch integration or emergency fallback service. Real integrations require an authorized interface contract and a supervised acceptance process.
