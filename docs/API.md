# Local API

Use POST with Content-Type application/json, maximum 8191 characters. Use the same origin as the page. Send Authorization with Bearer followed by a session token on authenticated routes. Errors return an error string and HTTP 400, 401, 403, 404, 409, 502 or 503. IDs are integer values. Times use Unix milliseconds.

## Public

| Endpoint | Body | Result |
| --- | --- | --- |
| /demo | {} | Local role choices, including admin |
| /register | name, email, password, unit, role, optional mobile and hospital | New account. email accepts a unique login ID. |
| /login | email and password or demo ID, optional remember | token |
| /recover | email, code, password | Replaces password and revokes sessions |
| /request | pickup, category, severity, optional lat and lon | id and secret key |
| /track | key, optional cancel true or rating 1–5 | Status of one request, assigned vehicle and progress when available |

Example request

```json
{"pickup":"Durgapura","category":"Road trauma","severity":4}
```

## Authenticated

| Route | Body | Role and result |
| --- | --- | --- |
| /state | {} | Role-filtered trips, events, facilities, signals, account and optional queue |
| /stream | {} | Streaming refresh hints over POST. Fetch state again on change. |
| /logout | {} | Ends current session |
| /settings | size, language, voice, priority | Update own display settings |
| /read | {} | Acknowledge current events |
| /assign | id, driver, destination, hospital for admin | Hospital or admin. Links a waiting ticket to a new trip. |
| /dispatch | driver, pickup, destination, severity, category | Hospital. Creates a direct trip. |
| /trip | id, action, optional lat and lon | Driver accept, position, stopPosition, arrive. Hospital cancel. Traffic restore or resume. |
| /milestone | id and kind | Driver SOS, Breakdown, Corridor request or Handover. Hospital Prepare or Received. |
| /capacity | name, beds, optional total, icu, services | Hospital or admin. Update one training site. |
| /signal | id 0–7, mode, density 0–100 | Traffic or admin. Auto, Hold, Green, Roadblock, Accident or Failure. |
| /density | id and density | Traffic or admin. A manual override blocks an update. |
| /roads | active trip id | Authorized viewers. Optional TomTom landmark preview and traffic delay. |
| /audit | {} | Administrator. Verify local event digest chain. |
| /manage | account id, action | Administrator. Suspend, Activate, Reset, Service or Available. |
| /review | id, status | Administrator. Earlier pending accounts only. |
| /lab | scenario, speed, density | Comparison for the training lab |

## External services

Set TOMTOM_KEY in the server environment before launch for the [TomTom Calculate Route API](https://docs.tomtom.com/routing-api/documentation/tomtom-maps/v1/calculate-route). Only training landmark pairs are sent. Results are reused for 60 seconds. Click Street preview again for an updated route. Provider data never controls the tabletop board. Optional tiles use [OpenStreetMap](https://www.openstreetmap.org/copyright). The submission build contains no emergency dialer.
