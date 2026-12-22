"""Generate the report and two-column paper using standard Python only."""
from pathlib import Path
import textwrap, json, re
D=Path(__file__).resolve().parent
author=json.loads((D/'student.json').read_text(encoding='utf-8'))
green='123F35'
ink='193E36'
mint='E3F1E8'
accent='F1C778'
gray='47665E'
def rgb(c):
    return ' '.join(str(round(int(c[i:i+2],16)/255,4)) for i in (0,2,4))
def clean(s):
    return s.replace('→',' to ').replace('–','-').replace('’',"'").replace('×','x').replace('²','2').replace('•','-').encode('cp1252','replace').decode('cp1252')
def wrap(s,w,sz):
    return textwrap.wrap(s,max(5,int(w/(sz*.54))))
class PDF:
    def __init__(self):
        self.pages=[]
    def page(self):
        self.ops=[]
        self.pages.append(self.ops)
    def box(self,x,y,w,h,c):
        self.ops.append(f'{rgb(c)} rg {x} {842-y-h} {w} {h} re f')
    def label(self,x,y,s,size=11,c=ink,bold=False):
        s=clean(s).replace(chr(92),chr(92)*2).replace('(',chr(92)+'(').replace(')',chr(92)+')')
        self.ops.append(f'BT /F{2 if bold else 1} {size} Tf {rgb(c)} rg {x} {842-y-size} Td ({s}) Tj ET')
    def para(self,x,y,s,width=490,size=11,c=ink):
        for line in wrap(s,width,size):
            self.label(x,y,line,size,c)
            y+=size*1.44
        return y+10
    def save(self,file):
        pages=self.pages
        refs=' '.join(f'{5+2*i} 0 R' for i in range(len(pages)))
        objects=['<< /Type /Catalog /Pages 2 0 R >>',f'<< /Type /Pages /Count {len(pages)} /Kids [{refs}] >>']
        for font in ['Helvetica','Helvetica-Bold']:
            objects.append(f'<< /Type /Font /Subtype /Type1 /BaseFont /{font} /Encoding /WinAnsiEncoding >>')
        for i,p in enumerate(pages):
            raw=chr(10).join(p)
            objects.append('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+str(6+2*i)+' 0 R >>')
            objects.append('<< /Length '+str(len(raw.encode('cp1252')))+' >>\nstream\n'+raw+'\nendstream')
        data=bytearray(b'%PDF-1.4\n')
        offsets=[]
        for i,obj in enumerate(objects,1):
            offsets.append(len(data))
            data.extend(f'{i} 0 obj\n{obj}\nendobj\n'.encode('cp1252'))
        start=len(data)
        data.extend(f'xref\n0 {len(objects)+1}\n0000000000 65535 f \n'.encode())
        for n in offsets:data.extend(f'{n:010d} 00000 n \n'.encode())
        data.extend(f'trailer\n<< /Root 1 0 R /Size {len(objects)+1} >>\nstartxref\n{start}\n%%EOF\n'.encode())
        (D/file).write_bytes(data)
        print(file,len(pages),'pages')
p=PDF()
p.page()
p.box(0,0,595,842,green)
p.label(46,59,'FINAL-YEAR PROJECT    /    JAIPUR TRAINING NETWORK',11,accent,True)
p.label(42,152,'GreenCorridor AI',49,'FFFFFF',True)
p.para(46,226,'A local simulation of ambulance dispatch, junction priority and hospital handover',470,19,mint)
for i in range(7):
    p.box(50+i*69,349,69,4,accent)
    p.box(50+i*69,345,12,12,mint)
p.box(517,336,31,31,'FFFFFF')
p.box(529,341,7,21,green);p.box(522,348,21,7,green)
y=444
for key,value in author.items():
    p.label(46,y,key.replace('_',' ').upper(),9,accent,True)
    y=p.para(176,y-3,value or '________________________________________',360,12,'FFFFFF')+12
p.label(46,763,'SOFTWARE PROTOTYPE     /     SYNTHETIC EVALUATION',10,mint,True)
def page(title,desc):
    p.page()
    p.label(46,35,'GREEN CORRIDOR AI    /    PROJECT REPORT',9,gray,True)
    p.label(512,35,'%02d'%len(p.pages),10,green,True)
    p.box(46,58,503,2,green)
    p.label(45,80,title,25,green,True)
    p.box(46,125,503,60,mint)
    p.para(58,136,desc,476,11)
    p.box(46,786,503,1,gray)
    p.label(46,798,'JAIPUR    /    TRAINING ONLY                                      GC     +     FINAL-YEAR PROJECT',9,gray,True)
    return 209
def body(y,heading,paragraph):
    p.label(46,y,heading,15,green,True)
    y=p.para(46,y+25,paragraph,500,11)+9
    assert y<788,(heading,y)
    return y
def flow(y,rows):
    for i,(a,b) in enumerate(rows):
        p.box(46,y,151,46,green);p.box(197,y,352,46,mint)
        p.label(57,y+14,a,11,'FFFFFF',True)
        p.para(207,y+7,b,332,10)
        y+=51
    return y+18
y=page('01   Project overview','Research question: can a classroom system coordinate concurrent dispatch requests and explain its routing decisions under changing conditions?')
y=body(y,'Abstract','This project models one practice journey across six browser views. A citizen creates a request. A dispatcher assigns a vehicle. The driver updates the journey, traffic staff manage simulated junctions, and a hospital confirms receipt. A command dashboard aggregates activity. A separate pilot explores manually approved accounts and genuine GPS fixes.')
y=body(y,'Purpose and scope','The project makes coordination decisions visible and repeatable. A small network illustrates how a closure changes available routes. The forecasting experiment compares an adaptive trend estimate with the most recent measurement. All reported route and prediction results use synthetic inputs.')
y=body(y,'Deliverables','The repository includes Node.js services, local SQLite storage, Leaflet dashboards, optional camera and ESP32 code, tests, operator instructions, an illustrated video and a presentation. A disposable rehearsal mode lets evaluators repeat the workflow without access to saved accounts.')
body(y,'Reading guide','Sections 2 and 3 describe requirements and architecture. Sections 4 to 6 cover data, routing and prediction. Sections 7 and 8 discuss implementation and experiments. Sections 9 and 10 cover testing, operation and limitations. Detailed API contracts and diagram sources accompany this report.')
y=page('02   Requirements and actors','Six interfaces share a training database. An independent pilot demonstrates a smaller, manually reviewed workflow.')
y=flow(y,[('Citizen','Submit a scenario, follow a private receipt and rate the journey once.'),('Hospital','Select an available vehicle, update capacity and acknowledge handover.'),('Driver','Accept the assignment, share optional GPS and report completion.'),('Traffic','Inspect junction loads, model a failure and restore normal timing.'),('Command centre','Monitor concurrent trips and assign waiting requests.'),('Administrator','Manage fictional accounts, audit activity and export reports.')])
y=body(y,'Acceptance criteria','A duplicate assignment must fail. Drivers can update only their own trip. A failed downstream junction must be excluded. Handover must precede receipt. Closed trips clear stored location fields. GPS must never be fabricated in the pilot.')
body(y,'Non-functional requirements','A fresh training installation runs locally without paid services. The role hub supports keyboard navigation and responsive layouts. The offline workflow supports an explicit draft and requires a manual send when the server returns.')
y=page('03   Architecture and data flow','A single Node.js process provides static assets and a JSON API. All local changes use a shared SQLite database.')
y=flow(y,[('01  Browser','Citizen, command, hospital, traffic, driver and admin views.'),('02  HTTP boundary','Validate origin and body, select an endpoint and check access.'),('03  Domain logic','Dispatch, journey state, network costs, receipts and reporting.'),('04  SQLite','Commit or roll back related changes in one transaction.'),('05  Updates','Refresh hints and periodic reads update each authorized view.')])
y=body(y,'Update path','An assignment links the citizen ticket to one trip. An authenticated stream asks staff dashboards to refresh. The request handler returns a role-specific snapshot. The citizen tracker independently polls with its secret receipt. The displayed model clock is independent of polling frequency.')
body(y,'External boundaries','Optional street tiles and road previews require a network connection. A tabletop microcontroller reads model state over USB. The local camera counter can submit an aggregate density. None of these interfaces contacts a public signal controller.')
y=page('04   Data and lifecycle','The data model links a practice ticket to at most one trip. The same staff account can participate in many exercises.')
y=flow(y,[('Users  1 : many','Sessions, account preferences, role and optional driver details.'),('Calls  0 : 1','Optional link to a trip. Direct hospital dispatch has no citizen call.'),('Trips  1 : many','Milestones include preparation, handover and receipt.'),('Events  1 : 1','Each recorded event has a corresponding linked digest.'),('Junctions  1 : many','Recent density observations support the local trend estimate.')])
y=body(y,'State transitions','Waiting becomes requested when assigned. Acceptance starts the trip. A traffic pause records a timestamp and resumption adds elapsed delay. Arrival closes the trip. Handover and receipt are recorded after closure. Cancellation releases the vehicle.')
body(y,'Concurrency','The server begins an immediate write transaction. The assignment handler checks that a request is waiting and the driver is free. A partial unique index on open trips enforces one active trip per vehicle even when two dispatchers choose the same unit.')
y=page('05   Routing and priority','The training model uses eight monitored junctions, one hospital gate and three bypass nodes. The coordinates are approximate.')
y=body(y,'Path search','Dijkstra search evaluates edges with non-negative cost. Segment cost combines estimated length multiplied by 67 seconds per kilometre, 1.5 times the greater of observed and predicted congestion, and 180 seconds for a held junction. A failed, blocked or accident node cannot be entered.')
y=body(y,'Queue discipline','Citizen priority = 10 times scenario severity + min(9, completed waiting minutes). Severity is selected for the exercise. The capped age term orders similar requests without overtaking a higher severity. This policy can starve lower classes during sustained high demand.')
y=body(y,'Geofencing','A vehicle within 500 metres of a model junction can request its simulated priority state. The closest matching junction is used. Higher severity and earlier starts win conflicts. The model distinguishes outside-zone, held, queued and reserved states.')
body(y,'Interpretation','A blocked path has no reliable arrival estimate. The 55-second playback clock remains independent of signal queues. A route change can reposition the marker along a different path. No travel-time savings in public traffic can be inferred.')
y=page('06   Congestion prediction','The model estimates a five-minute change in a congestion proxy. The latest reading is the comparison baseline.')
y=body(y,'Observation window','Use at most 30 samples from the last hour. The newest observation must be within 15 minutes. At least three readings must span one minute. If there are insufficient readings the interface shows that it is learning.')
y=body(y,'Least-squares fit','For times x and densities y, compute b = sum((x - mean x)(y - mean y)) / sum((x - mean x)^2). The estimate adds the fitted change from mean time to five minutes ahead to the mean density. Limit the change to 20 points in either direction and the output to 0 through 100.')
y=body(y,'Fallback decision','When R-squared is below 0.85, or the observed density is constant, use the most recent value. The decision followed an oscillation experiment in which the linear trend exaggerated changes. This is development tuning rather than independent validation.')
body(y,'Separate ETA calculation','A second model estimates seconds per kilometre from qualifying completed simulated journeys. It falls back to a fixed speed assumption if fewer than three samples exist. That calculation and the optional provider preview serve different purposes.')
y=page('07   Implementation','Node.js 24 and SQLite support the local application. The main demonstration does not require a paid API or external hardware.')
y=body(y,'Training environment','The role hub opens independent tabs. A manifest, local icons and a service worker support installation on compatible browsers. A saved draft excludes the GPS fix. Static assets can load from cache after installation. API requests still require a running server.')
y=body(y,'Closed exercise pilot','The pilot separates staff applications, operator review and session records from the training database. An assigned driver can provide device or USB GPS. A stale fix is removed from the view. The optional pickup preview requires consent from both participants.')
y=body(y,'Hardware design','The training sketch drives an isolated display. A separate ESP32 adapter reads a GNSS receiver. An optional RFID tag identifies a toy vehicle in standalone mode. OLED and buzzer outputs provide local feedback. GPIO assignments and the schematic appear in the hardware appendix.')
body(y,'Computer vision','The optional script samples video frames with OpenCV and a compatible YOLO model. It counts vehicle labels and converts the count to a bounded percentage. The default saturation is twenty vehicles per frame. An ambulance class requires suitable weights. No detector accuracy was measured.')
y=page('08   Evaluation results','The experiments use controlled input sequences. They measure internal behaviour and prediction error on synthetic cases.')
y=body(y,'Graph experiment','For eight pickup nodes and three gates, remove each of seven other monitored nodes. This gives 168 combinations. The checks verify endpoints and absence of the failed node on every returned path. They do not independently prove optimality.')
p.box(46,y,503,25,'E2E9E0');p.box(46,y,461,25,'20775F')
p.label(54,y+5,'154 paths avoiding the failed junction',11,'FFFFFF',True)
p.label(513,y+5,'14',11,ink,True)
y+=41
y=body(y,'Five-minute forecast error','Evaluate at minutes 9 through 59 against minute i + 5. Each trace supplies 51 predictions. The numbers are mean absolute errors in percentage points. Smaller is better.')
for i,r in enumerate([('Trace','Baseline','Initial fit','Final model'),('Constant','0.00','0.00','0.00'),('Steady rise','5.00','0.00','0.00'),('Oscillation','18.69','27.27','18.69')]):
    p.box(46,y,503,28,green if not i else mint)
    for x,t in zip([55,224,322,426],r):p.label(x,y+6,t,11,'FFFFFF' if not i else green,True)
    y+=31
body(y+12,'Finding','The final estimator improved on persistence for the ramp and matched it for the oscillatory trace. The 14 disconnected cases show why an explicit no-route state is useful. The model still needs validation on independent field data.')
y=page('09   Testing and operation','The project includes automated role, state, routing, pilot, backup and workflow checks. Tests use disposable data.')
y=body(y,'Verification','The driver and operations tests cover registration, permissions, receiving capacity and recovery. Citizen tests exercise concurrent assignment rejection, geofencing and feedback. Portal composition uses a simulated document and map. The HTTP adapter tests request handling and persistence across restarts.')
y=body(y,'Recovery','A saved training run creates a dated local snapshot. The backup clears login sessions, reset records, presence and coordinate columns before a database integrity check. It can still contain names, login hashes and free-text fields. Protect the private directory and never distribute it.')
y=body(y,'Demonstration procedure','Start the rehearsal launcher and visit the role hub on port 3010. Submit a fictional ticket, assign it in the hospital queue, then accept as the selected driver. Introduce a roadblock and observe the route change. Close the journey, confirm handover and open the administrator history.')
body(y,'Remaining acceptance tests','Real browser rendering, screen capture, mobile installation, accessibility, live location, provider responses, camera inference and board timing require physical or browser testing. A simulated test harness does not establish those results.')
y=page('10   Conclusions and references','This work provides a repeatable local demonstration of dispatch coordination, road disruption and forecast limitations.')
y=body(y,'Main conclusion','Transactional assignment and role-filtered state let multiple participants rehearse a shared journey. The strongest result is the ability to repeat failure cases and inspect the decision path. Neither simulated delay estimates nor synthetic traffic forecasts establish clinical or operational effectiveness.')
y=body(y,'Limitations and future work','The priority scale is a fictional input. Training administrator access is deliberately open. The pilot has a single-team trust boundary. An operational study would require independent review, identity verification, authorized aggregate counts, held-out evaluation, monitoring and measured hardware behaviour.')
y=body(y,'References','E. W. Dijkstra, A note on two problems in connexion with graphs, Numerische Mathematik 1, 269-271, 1959. DOI 10.1007/BF01386390. Technical resources include Leaflet, SQLite, the Node.js SQLite module and the TomTom Calculate Route API. Source links appear in the accompanying API reference and paper.')
body(y,'Reproducibility','Run check-project.bat with Node.js 24. See tests/benchmark.mjs for data generation, backend/network.mjs for route search, backend/forecast.mjs for regression, and docs/TESTING.md for the test boundaries. The project includes no field dataset or identifiable case history.')
p.save('Project-Report.pdf')
