# Presentation plan and viva guide

## Five-minute live exercise

1. Double-click start-rehearsal.bat. Leave its terminal open. Open http://127.0.0.1:3010/hub/ in Chrome or Edge. Confirm the indicator says Rehearsal. Use the exercise buttons in fresh tabs.
2. Run the browser self-test if desired. This creates one finished example and verifies a server workflow. Restart rehearsal before recording if you want an empty history. It does not automate every visual interaction.
3. Choose Record rehearsal only if you want a local video. Use a dedicated browser window with no personal tabs or notifications. Pick that window in the browser prompt. Recording one tab will miss other roles. Recording has no audio. Stop and save from the hub before closing it.
4. Open Citizen. Pick Durgapura, priority 4 and a fictional scenario. Do not attach GPS for this exercise. Do not use an emergency dialer. Send the request once.
5. Open Hospital dispatch and choose the first available ambulance. Select SMS Hospital. In Hospital queue select Assign selected ambulance. Using the separate direct dispatch button would create an unrelated trip.
6. Open Ambulance driver. Check the assigned vehicle, accept and request a corridor. Use Driver 2 in the guide if necessary. Return to the hospital and select Prepare.
7. In Traffic control apply Roadblock at Gandhi Nagar and observe the bypass. Return to Auto. Open Central command centre and enter the command demo. Click a vehicle to follow it. The model clock runs for 55 seconds but does not mark arrival automatically.
8. As driver choose Mark arrival and confirm. In Trip history select Handover. In the hospital history select Received. Rate the exercise from Citizen. Review performance and export CSV in Administrator.
9. Finish with the benchmark and limitations slides. Close the rehearsal terminal with Ctrl+C when ready to discard the exercise.

For Android, sign in with a driver account. Use the same online workspace in a laptop browser with separate hospital and citizen accounts. Follow docs/ONLINE.md for this shared drill. The local rehearsal uses separate data.

## Viva questions

**Why SQLite?** It provides transactions, unique indexes and portable local storage on one computer. A replicated multi-site deployment needs a different persistence design.

**What prevents two dispatchers assigning the same vehicle?** A write transaction checks the waiting ticket and driver. A partial unique index permits only one open trip per driver. Duplicate assignments are rejected.

**Why Dijkstra?** All modeled costs are non-negative. The implementation scans the open set for the minimum cost. The graph is small enough for a simple scan. A larger road graph would benefit from adjacency lists and a priority queue.

**Where does AI enter the project?** A fitted linear trend predicts five-minute congestion when recent observations support it. A separate optional detector counts vehicles. Route search and the priority rules are deterministic.

**What do the 14 disconnected cases mean?** Some failures remove the only path or destination. No path is a valid output. Displaying an invented route would mislead users.

**How are simultaneous emergencies ranked?** The training queue adds at most nine waiting points to ten times the selected priority. At a junction, severity wins first and earlier start breaks ties. Sustained high demand can starve a lower class.

**How is GPS distinguished from simulation?** Training labels each source. The pilot suppresses expired fixes and never synthesizes motion. The GPS and scenario clocks are independent.

**Is the forecast accurate?** The benchmark demonstrates behaviour on constructed traces. It cannot establish accuracy in Jaipur. Field validation needs independent data from multiple times and locations.

**What happens offline?** A service worker caches static training pages after the first successful load. A saved draft stays on the device and must be submitted manually. Dispatch and shared tracking require the server.

**Can the audit records be changed?** The hash chain detects mismatches against locally stored digests. Anyone with write access to the whole database could rewrite both the records and hashes. Independent checkpoints are needed for stronger evidence.

**What is the safety boundary?** Practice requests do not call emergency services. Only an isolated model board may display the exercise signal. No public traffic controllers are connected.

**What still requires validation?** Browser acceptance, translation coverage, actual GNSS accuracy, provider responses, camera detection quality, board behaviour and institutional requirements.
