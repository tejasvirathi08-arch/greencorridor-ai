# GreenCorridor AI | Competition guide

## One-minute pitch

Two ambulances need the same junction five seconds apart. Which crew waits, and can your trainee explain why?

Rajasthan's 108 service handled 3,11,338 medical emergencies between April and December 2024. That tells us how often teams respond. We still need local evidence on how often coordination breaks down.

We built GreenCorridor AI for a hospital instructor training a new dispatcher in Jaipur. Six roles follow one practice trip from request to handover. The instructor can close a junction and watch the team react. Then a separate lab lets the trainee change one decision and measure the trade-off.

Watch what happens when we give B priority. Even with a green corridor, A can lose time. The trainee has to explain who waited and why.

We want a hospital training partner to observe six volunteers, identify confusing steps and help us improve the next drill.

Source for case volume and period — [Government of Rajasthan, Economic Review 2024–25, 108 Ambulance Service](https://finance.rajasthan.gov.in/docs/budget/statebudget/2025-2026/EconomicReviewE.pdf#page=241). 311338 / 275 = 1132.14 per day. This figure covers Rajasthan, not just Jaipur.

## Three-minute judging sequence

1. Open start-rehearsal.bat and go to http://127.0.0.1:3010/hub/. Select Hospital dispatch to show its checklist. Return to All roles. Use rehearsal.md for the shared dispatch exercise.
2. Open Compare journeys. Read the automatic report. Standard takes 663 seconds and ideal priority takes 488. The difference is exactly seven assumed 25-second waits. Show that B waits 15 seconds.
3. Close Gandhi Nagar, run again and read the bypass. Each comparison fixes its own route. Changing scenarios may change the route.
4. Reset. Set standard wait to 0, choose B first and run. A waits five seconds for B and another twenty while B passes. This costs A 25 seconds. Set the gap to 20 and rerun for a tie.
5. Save the report as JSON or print to PDF. The lab models one conflict and compares A only. A real study would need both vehicles, cross traffic and independently observed travel times.

## What a buyer would pay for

Test demand with a hospital training lead responsible for onboarding dispatchers. Ask how drills are run today, how often they happen, how instructors document missed handovers and who approves spend. Offer a supervised trial before pricing an annual site licence, instructor onboarding and support. No sales or willingness to pay have been verified.

A classroom run assumes an existing laptop, browser and Node 24. Optional tabletop planning allowance in INR, pending supplier quotes:

| Item | Low | High |
|---|---:|---:|
| ESP32 | 400 | 700 |
| LED assembly | 300 | 600 |
| Optional GPS | 500 | 1,000 |
| Power and wires | 300 | 600 |
| Road model | 500 | 1,500 |
| Total | 2,000 | 4,400 |

Labour, training, maintenance, physical installation and live integrations are excluded. For a pilot quote, add instructor hours times hourly cost, support hours times rate and actual materials. Divide by completed sessions for cost per session.

## Volunteer protocol

Recruit six consenting adult volunteers for a formative exercise. Record the cohort type separately at group level. Student results cannot establish professional usability. Explain that they may stop at any point. Use fictional data and avoid collecting identifying information.

Give all six the same dispatch and handover task with a facilitator acting as the other roles. Ask each to assign a unit, prepare the hospital and acknowledge receipt. Observe without prompting. Mark Independent only if all actions are completed without help. Mark Assisted if prompted or Incomplete if any step is missed. Ask for ease from 1 to 5 and the hardest part. Use the lab debrief after each attempt. Keep the lab tab open and download the report before leaving. Start a fresh tab for a different task.

Proposed target per task is at least five independent completions out of six and mean ease of at least 4/5. Review every missed handover regardless of the score. Revise the hardest step and repeat with a fresh cohort. No participants have been recorded by the automated tests.

## Tabletop verification

Follow prototype/README.md for the isolated ESP32 base configuration. Close the serial monitor and any console connection. Use the lab LED check on a Web Serial capable desktop browser. Select only the model board. Observe red, green for two seconds, then red. For a separate timeout check interrupt serial updates during green while keeping the board powered. Verify red returns after roughly four seconds. Record board version, observed sequence and timeout. A successful write alone proves no physical response. Never connect to public equipment.

## Judge questions

**Why would an instructor use this instead of a map?** The instructor sees assignment, closure response and handover in one drill, then tests decision trade-offs in a separate repeatable lab.

**Has this been done before?** [C-DAC EmSerV](https://cdac.in/index.aspx?id=product_details&productId=EmSerV%28EmergencyServiceVehiclePrioritySystem%29) addresses signal priority. [Equature SmartSim](https://equature.com/solutions/smartsim) offers dispatcher training. Our focus is a locally runnable Jaipur classroom exercise combining six roles with a transparent comparison. We make no first-in-market claim.

**Where is the AI?** Traffic forecasting uses a statistical trend model with fallback. Routing uses Dijkstra search. The lab uses deterministic arithmetic and a human-selected order.

**Does it prove response time improves?** No. Signal waits are inputs. Next we would compare independent observations under matched conditions with an authorized partner.

**Who controls real lights?** No public lights are connected. Any deployment would require authority approval, independent engineering review and validation.

**What if a feature is missing?** State the current boundary, show what works, and name the next experiment. For example, “Today the instructor chooses who goes first. We plan to evaluate more complex conflicts with traffic specialists before recommending an order.”
