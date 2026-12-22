# System design

## Architecture

```mermaid
flowchart LR
  C[Citizen portal] --> H[Loopback HTTP]
  M[Command centre] --> H
  R[Role dashboards] --> H
  D[Driver start page] --> R
  H --> A[API and authorization]
  A --> S[(SQLite)]
  A --> N[Network and forecast]
  S --> N
  H --> V[Optional traffic preview]
  V --> T[TomTom]
  H --> E[Change stream]
  E --> R
  R --> U[USB tabletop model]
  P[Optional camera counter] --> H
```

## Entity relationships

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : signs_in
  USERS ||--o| DRIVER_INFO : owns
  USERS ||--o| PRESENCE : refreshes
  USERS ||--o| RESETS : requests
  USERS ||--o| UNAVAILABLE : service_flag
  USERS ||--o{ TRIPS : dispatches
  USERS ||--o{ TRIPS : drives
  CALLS o|--o| TRIPS : links
  TRIPS ||--o{ MILESTONES : records
  EVENTS ||--|| SEALS : verifies
  JUNCTIONS ||--o{ OBSERVATIONS : samples
  FACILITIES {
    string name PK
    int beds
    int icu
  }
  CALLS {
    int id PK
    string secret UK
    int trip FK
    int rating
  }
  TRIPS {
    int id PK
    int driver FK
    int hospital FK
    string state
  }
```

## Data flow · context

```mermaid
flowchart LR
 Citizen -->|scenario and consented fix| App[Training system]
 App -->|private tracking status| Citizen
 Staff -->|dispatch and milestones| App
 App -->|scoped state| Staff
 Traffic -->|junction conditions| App
 App -->|display state| LEDs
```

## Data flow · level 1

```mermaid
flowchart LR
  A[Validate request] --> B[(Calls)]
  B --> C[Rank waiting tickets]
  C --> D[Assign vehicle]
  D --> E[(Trips)]
  E --> F[Compute proximity and route]
  G[(Conditions and observations)] --> F
  F --> I[Filter by role]
  I --> K[Map and dashboards]
  D --> J[(Events and seals)]
  E --> L[Private ticket status]
```

## UML sequence

```mermaid
sequenceDiagram
 participant C as Citizen
 participant S as Server
 participant H as Dispatcher
 participant D as Driver
 C->>S: Request practice assistance
 S-->>C: Secret ticket
 H->>S: Assign ticket and free driver
 S-->>D: Refresh notification
 D->>S: Accept and share optional fix
 C->>S: Track with secret
 S-->>C: Unit and journey status
 D->>S: Arrive and submit handover
 H->>S: Confirm receipt
 C->>S: Rate once
```

## UML lifecycle

```mermaid
stateDiagram-v2
 [*] --> Waiting
 Waiting --> Cancelled
 Waiting --> Requested
 Requested --> EnRoute
 Requested --> Cancelled
 EnRoute --> Paused
 Paused --> EnRoute
 EnRoute --> Arrived
 EnRoute --> Cancelled
 Arrived --> HandedOver
 HandedOver --> Received
 Received --> [*]
```

Handover and receipt are milestones on an arrived trip. Pause is a timestamp. The physical prototype diagram is in [the hardware guide](../prototype/README.md).
