# Coordinating simulated ambulance dispatch under changing junction conditions

**GreenCorridor AI · Technical paper draft**

## Abstract

This project studies whether a single-machine simulator can combine role-specific dispatch, route disruption and inspectable traffic predictions. The prototype uses a 12-node illustrative road graph, an authenticated update stream and a relational event log. In 168 synthetic single-failure combinations, 154 produced a path avoiding the failed node and 14 returned no path. A five-minute linear forecast improved on persistence for a deterministic ramp but required a fallback on an oscillatory trace. These tests address internal model behaviour. They cannot establish emergency response benefits.

## 1. Research question

How can a classroom system coordinate simultaneous requests while exposing the assumptions behind its recommendations? The design separates a citizen's secret ticket from staff identities and keeps network playback independent of external providers. The design allows failures to be introduced repeatedly using one local database.

## 2. System and method

A request carries an exercise priority from one to five. The waiting score equals ten times priority plus completed minutes waiting, capped at nine additional points. Thus waiting time breaks ties within a class. Lower classes may starve during a sustained influx. SQLite serializes assignment and maintains a unique active journey per driver.

The illustrative network contains eight monitored junctions, a gate and three bypass nodes. Dijkstra search minimizes an additive cost using approximate segment length, a density penalty and a hold penalty. Failed, blocked and accident nodes are excluded on entry. A fresh GPS fix or simulated marker is compared with junction coordinates using a local planar distance approximation. Inside 500 m, the closest junction becomes the model candidate. The simulation orders reservations by severity and start time. Independent clocks continue while vehicles are queued, limiting the interpretation of any timing result.

For each junction, use at most 30 readings from the last hour. Reject samples whose newest observation is over 15 minutes old, windows spanning less than a minute, or fewer than three points. Fit ordinary least squares against elapsed time. Predict five minutes ahead with the extrapolation component capped at 20 points and the final result clipped to 0–100. If the explanatory fraction R² is below 0.85 or the response is constant, persist the latest observation.

## 3. Experimental design

Run node tests/benchmark.mjs without external services. For each of eight starting nodes, choose one of three destination gates and fail one of seven other monitored nodes. Assert the origin, destination and exclusion of a failed node on every returned path. A failed destination can cause a no-path result. The experiment does not independently prove optimality.

Generate minute-indexed sequences of 45, 20 + i, and round(55 + 25 sin(i/4)). Evaluate forecasts at minutes 9 through 59 inclusive against the generated value at i + 5. Mean absolute error is measured in congestion percentage points. The baseline repeats the latest observation.

## 4. Results

| Sequence | Latest reading | Initial linear fit | Fit with fallback |
| --- | ---: | ---: | ---: |
| Constant | 0.00 | 0.00 | 0.00 |
| Ramp | 5.00 | 0.00 | 0.00 |
| Oscillation | 18.69 | 27.27 | 18.69 |

The graph returned 154 paths and 14 no-path outcomes. No returned path entered a failed node. On a linear increase, the fitted slope predicts the next five-minute change exactly. The oscillating series illustrates sensitivity to the regression window. The fallback threshold was selected after inspecting these synthetic examples, so these are development results. They are not an independent validation set.

## 5. Limitations and follow-up

The road geometry, speeds, severity classes and delay formula are synthetic. Real observations could exhibit irregular sampling, correlated errors and weather effects. A follow-up should use held-out, authorized, aggregate counts across dates and junctions, compare several forecast horizons and quantify error under missing data. A queue simulation should stop blocked vehicles before evaluating travel-time gains. No patient outcomes, street trials, hardware measurements or public traffic changes are reported.

## References

- E. W. Dijkstra (1959). [A note on two problems in connexion with graphs](https://doi.org/10.1007/BF01386390).
- [TomTom Calculate Route](https://docs.tomtom.com/routing-api/documentation/tomtom-maps/v1/calculate-route), optional traffic-aware comparison.
- [Leaflet](https://leafletjs.com/), bundled map rendering library.
- Project implementation in backend/network.mjs, backend/forecast.mjs and tests/benchmark.mjs.
