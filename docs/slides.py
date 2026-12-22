"""Build a 16:9, editable Open XML slide deck from the project results."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from xml.sax.saxutils import escape
import json,textwrap
D=Path(__file__).resolve().parent
who=json.loads((D/'student.json').read_text(encoding='utf-8'))
slides=[
 ('JAIPUR  /  TRAINING NETWORK','GreenCorridor AI','A shared exercise for ambulance dispatch, junction priority and hospital handover.',[
 ('Presented by',who['students'] or 'Project team'),('Institution',who['college'] or 'Final-year project'),('Project guide',who['supervisor'] or 'Academic demonstration')]),
 ('01  /  RESEARCH QUESTION','Who has the next move?','Two vehicles need the same junction. A road closes and the receiving hospital updates its capacity.',[
 ('Dispatch','Can two staff members assign the same vehicle?'),('Routing','What should the dashboard show when a gate is blocked?'),('Prediction','When does a trend improve on the latest reading?')]),
 ('02  /  SYSTEM DESIGN','Six views, one journey','A role hub launches separate browser tabs. The browser never opens the database directly.',[
 ('Request','The citizen receives a private ticket. Hospital staff assign an available unit.'),('Coordinate','The driver accepts. Traffic control manages a simulated junction.'),('Review','Command monitors activity. The administrator reviews history and reports.')]),
 ('03  /  ARCHITECTURE','One assignment per vehicle','Node.js handles requests. SQLite transactions and indexes enforce the assignment rules.',[
 ('01   Validate','Check the session, role, waiting ticket and vehicle availability.'),('02   Commit','Link the ticket and trip. Reject a second open assignment.'),('03   Refresh','Send an update hint. Each role requests its own dashboard snapshot.')]),
 ('04  /  ROUTING','A road closes at Gandhi Nagar','Dijkstra search compares travel and congestion costs over twelve illustrative network nodes.',[
 ('Before','The driver follows a route from Durgapura toward SMS Hospital.'),('Closure','The search excludes a blocked node and evaluates the eastern bypass.'),('No connection','If the gate is unreachable, the interface reports that no route is available.')]),
 ('05  /  PRIORITY','Priority follows the exercise rules','The training model treats severity as a scenario input. It does not perform medical triage.',[
 ('500 m','The closest in-range junction becomes a candidate for simulated green.'),('5 levels','Higher severity wins. Earlier acceptance breaks a tie.'),('1 vehicle','Only one vehicle holds a reservation at a given model junction.')]),
 ('06  /  EVALUATION','What happened in 168 cases?','The experiment varied the starting junction, destination gate and failed node.',[
 ('168','Eight starts, three gates and seven possible failures per pair.'),('154','Returned routes avoided the failed node and reached their destination.'),('14','No path was returned. A closed destination can disconnect a trip.')]),
 ('07  /  FORECAST','When should the model fall back?','Five-minute mean absolute error in congestion points. Each synthetic trace has 51 forecasts.',[
 ('Constant','Baseline 0.00  /  Final 0.00. The latest reading is sufficient.'),('Steady rise','Baseline 5.00  /  Final 0.00. The fitted slope follows a linear rise.'),('Oscillation','Initial fit 27.27. The fallback matches the baseline at 18.69.')]),
 ('08  /  WORKING MODEL','From a map to a tabletop','Physical components remain optional. The classroom demonstration runs without a traffic subscription.',[
 ('Browser','A simulated signal state can drive an isolated USB display.'),('ESP32','Optional RFID prop, OLED and buzzer. A separate receiver reads GNSS.'),('Vision','The optional camera counter requires a compatible model and validation.')]),
 ('09  /  TESTING','What the tests establish','The automated checks exercise the application with synthetic data and disposable databases.',[
 ('Verified','Role filtering, duplicate assignment rejection, ticket tracking and handover.'),('Isolated pilot','Separate accounts, operator review, session expiry and GPS cleanup.'),('Still to verify','Browser installation, field GPS, camera accuracy, live traffic and physical wiring.')]),
 ('10  /  LIVE EXERCISE','Run the demonstration','Open the rehearsal hub on port 3010. Leave GPS off for a predictable model route.',[
 ('01   Start','Submit a citizen ticket. Select the first free unit in Hospital queue.'),('02   Disrupt','Accept as driver. Add a roadblock and observe the route change.'),('03   Complete','Mark arrival, submit handover, confirm receipt and rate the exercise.')]),
 ('11  /  CONCLUSION','Coordination can be tested locally','The exercise makes conflicting requests, route decisions and model limitations visible.',[
 ('Evidence','The graph checks and synthetic benchmark can be repeated locally.'),('Boundary','No clinical outcomes, real dispatches or public signal changes were measured.'),('Next study','Evaluate independent traffic counts and measure actual board response times.')])]
slides[1]=("01 / RAJASTHAN 108","How often does help get called?","Rajasthan Economic Review 2024-25, 108 Ambulance Service, April to December 2024.",[["3,11,338 cases","Medical emergencies handled statewide over 275 days."],["1,132 per day","Approximate daily average. The data do not identify traffic delays."],["Training question","Can a new dispatcher handle a road closure and keep the hospital informed?"]])
slides[3]=("03 / CUSTOMER","Who runs the drill?","A Jaipur hospital training lead needs a repeatable exercise for new dispatchers before supervised shifts.",[["Trainee","Assign a free unit, explain the route and confirm the handover."],["Instructor","Close a junction mid-exercise. Observe where the trainee needs help."],["Our advantage","Six roles on a local server plus a repeatable comparison with visible assumptions."]])
slides[9]=("09 / PAIRED SIMULATION","What changes with priority?","Default lab run with zero density. Both journeys cover 7.29 km. Only the waiting rules change.",[["Standard: 663 s","488 s driving plus seven lights at 25 s each."],["Priority: 488 s","A goes first. B arrives 5 s later and waits 15 s. A avoids 175 s of assumed waits."],["Try the reverse","Set normal waits to zero and give B priority. A now loses 25 s. No field benefit is established."]])
slides[11]=("11 / PILOT PROPOSAL","Would a training team use it?","Propose a supervised classroom trial. Ask a training lead to observe six volunteers using fictional cases.",[["Cost assumption","Existing laptop. Allow INR 2,000 to 4,400 for optional model parts. Excludes labour and deployment."],["Revenue hypothesis","Offer annual site licences and optional instructor training. Interview buyers before pricing."],["Decision rule","Target five of six independent completions and mean ease of 4/5. Review each missed handover."]])
A='http://schemas.openxmlformats.org/drawingml/2006/main'
P='http://schemas.openxmlformats.org/presentationml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ns=f'xmlns:a="{A}" xmlns:p="{P}" xmlns:r="{R}"'
parts={}
types=[]
def write(path,data,kind=None):
    parts[path]='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+data
    if kind:types.append(f'<Override PartName="/{path}" ContentType="application/vnd.openxmlformats-officedocument.{kind}+xml"/>')
def rel(path,rows):
    data=''.join(f'<Relationship Id="rId{i}" Type="{R}/{t}" Target="{p}"/>' for i,(t,p) in enumerate(rows,1))
    write(path,'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+data+'</Relationships>')
rel('_rels/.rels',[('officeDocument','ppt/presentation.xml')])
group='<p:nvGrpSpPr><p:cNvPr id="1" name="Shapes"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'
def shape(x,y,w,h,text='',size=16,col='123F35',bold=False,bg=None):
    n=len(items)+2
    fill='<a:solidFill><a:srgbClr val="'+bg+'"/></a:solidFill>' if bg else '<a:noFill/>'
    lines=''.join(f'<a:p><a:r><a:rPr lang="en-US" sz="{size*100}" b="{int(bold)}"><a:solidFill><a:srgbClr val="{col}"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>{escape(line)}</a:t></a:r></a:p>' for line in text.splitlines()) or '<a:p/>'
    items.append(f'<p:sp><p:nvSpPr><p:cNvPr id="{n}" name="Item {n}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="{x*12700}" y="{y*12700}"/><a:ext cx="{w*12700}" cy="{h*12700}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>{fill}<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0" wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>{lines}</p:txBody></p:sp>')
for i,(k,title,desc,cards) in enumerate(slides,1):
    items=[]
    shape(0,0,960,540,bg='103C35')
    shape(48,38,740,24,k,13,'F2CB86',True)
    shape(858,38,80,24,f'{i:02} / 12',12,'D4EBDF',True)
    shape(45,82,876,70,title,42 if i>1 else 54,'FFFFFF',True)
    shape(48,163,845,74,desc,21,'D4EBDF')
    for j,(h,s) in enumerate(cards):
        x=48+j*292
        shape(x,255,278,201,bg='E6F1E7' if j!=1 else 'F4F4E9')
        shape(x,255,278,6,bg='F2CB86' if j==1 else '64B493')
        shape(x+18,280,244,36,h,20,'143E35',True)
        shape(x+18,327,242,117,s,16,'294F46')
    shape(48,491,850,22,'GREEN CORRIDOR AI     /     FINAL-YEAR PROJECT                                     TRAINING ONLY',12,'B8DDCB',True)
    write(f'ppt/slides/slide{i}.xml',f'<p:sld {ns}><p:cSld><p:spTree>{group}{"".join(items)}</p:spTree></p:cSld></p:sld>','presentationml.slide')
    rel(f'ppt/slides/_rels/slide{i}.xml.rels',[('slideLayout','../slideLayouts/slideLayout1.xml')])
ids=''.join(f'<p:sldId id="{255+i}" r:id="rId{i+1}"/>' for i in range(1,len(slides)+1))
write('ppt/presentation.xml',f'<p:presentation {ns}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>{ids}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>','presentationml.presentation.main')
rel('ppt/_rels/presentation.xml.rels',[('slideMaster','slideMasters/slideMaster1.xml')]+[('slide',f'slides/slide{i}.xml') for i in range(1,len(slides)+1)])
palette='bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" '+' '.join(f'{c}="{c}"' for c in 'accent1 accent2 accent3 accent4 accent5 accent6 hlink folHlink'.split())
write('ppt/slideMasters/slideMaster1.xml',f'<p:sldMaster {ns}><p:cSld><p:spTree>{group}</p:spTree></p:cSld><p:clrMap {palette}/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>','presentationml.slideMaster')
rel('ppt/slideMasters/_rels/slideMaster1.xml.rels',[('slideLayout','../slideLayouts/slideLayout1.xml'),('theme','../theme/theme1.xml')])
write('ppt/slideLayouts/slideLayout1.xml',f'<p:sldLayout {ns} type="blank"><p:cSld name="Blank"><p:spTree>{group}</p:spTree></p:cSld></p:sldLayout>','presentationml.slideLayout')
rel('ppt/slideLayouts/_rels/slideLayout1.xml.rels',[('slideMaster','../slideMasters/slideMaster1.xml')])
colors=''.join(f'<a:{n}><a:srgbClr val="{v}"/></a:{n}>' for n,v in zip('dk1 lt1 dk2 lt2 accent1 accent2 accent3 accent4 accent5 accent6 hlink folHlink'.split(),'123F35 FFFFFF 193E36 E6F1E7 20775F F2CB86 B8DDCB 64B493 256399 102B28 244C93 803755'.split()))
font='<a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/>'
fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
ln='<a:ln w="12700">'+fill+'</a:ln>'
effect='<a:effectStyle><a:effectLst/></a:effectStyle>'
write('ppt/theme/theme1.xml',f'<a:theme xmlns:a="{A}" name="Jaipur"><a:themeElements><a:clrScheme name="Jaipur">{colors}</a:clrScheme><a:fontScheme name="Arial"><a:majorFont>{font}</a:majorFont><a:minorFont>{font}</a:minorFont></a:fontScheme><a:fmtScheme name="Default"><a:fillStyleLst>{fill*3}</a:fillStyleLst><a:lnStyleLst>{ln*3}</a:lnStyleLst><a:effectStyleLst>{effect*3}</a:effectStyleLst><a:bgFillStyleLst>{fill*3}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>','theme')
write('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+''.join(types)+'</Types>')
with ZipFile(D/'GreenCorridor.pptx','w',ZIP_DEFLATED) as z:
    for file,content in parts.items():z.writestr(file,content)
print('Presentation generated',len(slides),'slides')
