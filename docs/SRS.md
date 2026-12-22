# GreenCorridor AI · Software requirements specification

## Purpose and boundaries

A single-computer Jaipur training environment lets people rehearse coordinated dispatch without contacting a hospital or operating traffic infrastructure. It runs on Node.js 24 with SQLite in a writable project directory. Use independent browser tabs and fictional information. Anyone with local access can assume the administrator role. This trust model rules out internet deployment and patient use.

## Actors and acceptance criteria

| ID | Actor | Acceptance criterion |
| --- | --- | --- |
| R1 | Citizen | Create a ticket with a junction, scenario and simulated priority. A secret permits tracking, cancellation before assignment and one rating after arrival. |
| R2 | Dispatcher | Assign one available unit per request. A concurrent assignment must fail without a second trip. |
| R3 | Driver | Accept only the assigned journey, share optional GPS, report an issue and clear trip coordinates on arrival. |
| R4 | Traffic | Apply 15-minute model overrides. Detect proximity within 500 m and exclude failed downstream junctions from path planning. |
| R5 | Hospital | Publish free bed and ICU counts, prepare for a vehicle and acknowledge an arrived handover. |
| R6 | Administrator | Review the queue, online fleet, trip history, junction failures, events and chain integrity. |
| R7 | Analyst | Display a five-minute forecast only after three readings spanning at least one minute. Report it as a model estimate. |
| R8 | Offline user | After first connected load, open cached pages and save a non-GPS draft. No background submission. |
| R9 | Presenter | Demonstrate the training network without keys, hardware or a traffic subscription. |
| R10 | Hardware operator | Use a standalone low-voltage toy model. USB loss returns the display to red after four seconds. |

## Operational constraints

- Listen only on loopback. Keep API keys in process environment variables. Never embed a token in a log or paste a tracking link into a report.
- A dispatch, its event and ticket linkage share a SQLite transaction. Use one database per demonstration. Back up the database only when stopped.
- The browser polls at roughly one second for staff and 1.5 seconds for portal views. Notifications accelerate staff updates. These are scheduling intervals, without latency guarantees.
- Approximate network points are fixed. The travel time forecast is unsuitable for driving or medical decisions. The citizen priority is a manually selected exercise input.
- Online tiles and street routing are optional. The academic interface has no real emergency dialer.
- Drafts survive on the same browser. A lost browser secret has no public lookup mechanism. Treat all local storage as disposable.
- Hardware, provider, accessibility, translated copy, field accuracy and end-to-end browser acceptance require additional validation. See TESTING.md.
