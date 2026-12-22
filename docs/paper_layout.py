from build import PDF,D,author,green,ink,gray,mint,wrap
import re
p=PDF()
def page():
    p.page()
    p.label(42,30,'GREEN CORRIDOR AI   /   TECHNICAL PAPER',8,gray,True)
    p.label(525,30,'%02d'%len(p.pages),9,green,True)
    p.box(42,48,510,1,green)
    p.box(42,796,510,1,green)
    p.label(42,805,'Student project    /    Simulation study    /    Synthetic data',8,gray)
page()
p.label(42,66,'Coordinating simulated ambulance dispatch',21,green,True)
p.label(42,95,'under changing junction conditions',21,green,True)
p.label(42,132,'  |  '.join(v for v in [author['students'],author['college']] if v) or 'GreenCorridor AI project team   /   Jaipur training network',10,gray)
p.box(42,158,510,114,mint)
text=(D/'paper.md').read_text(encoding='utf-8')
p.para(51,168,'Abstract - '+text.split('## Abstract')[1].split('##')[0].strip(),493,9.6)
p.label(42,280,'Keywords - dispatch simulation, shortest path, traffic forecasting, SQLite',9,green,True)
x,y=42,307
def space(n):
    global x,y
    if y+n>784:
        if x==42:
            x=307
            y=307 if len(p.pages)==1 else 66
        else:
            page()
            x,y=42,66
for line in text[text.index('## 1.'):].splitlines():
    if not line:continue
    if line.startswith('## 4.') and len(p.pages)==1:
        page()
        x,y=42,66
    if line.startswith('## 5.') and len(p.pages)==2:
        x,y=307,66
    if line.startswith('## '):
        space(79)
        p.label(x,y,line[3:],11.3,green,True);y+=21
    elif line.startswith('|'):
        if not line.startswith('| Sequence'):continue
        space(100)
        for i,row in enumerate([('Trace','Last','Linear','Final'),('Constant','0.00','0.00','0.00'),('Ramp','5.00','0.00','0.00'),('Oscillation','18.69','27.27','18.69')]):
            p.box(x,y,245,18,green if not i else mint)
            for off,cell in zip((4,94,148,202),row):p.label(x+off,y+3,cell,9,ink if i else 'FFFFFF',not i)
            y+=19
        y+=8
    else:
        line=re.sub(r'\[(.*?)\]\(.*?\)',r'\1',line)
        if line.startswith('- E. W.'):line+=' DOI 10.1007/BF01386390.'
        for row in wrap(line,243,9.7):
            space(13)
            p.label(x,y,row,9.7)
            y+=12.7
        y+=8
p.box(42,601,510,126,mint)
p.label(56,617,'Route test outcomes',12,green,True)
p.box(56,650,482,16,'E1BE7B')
p.box(56,650,442,16,green)
p.label(56,677,'154 paths avoiding the failed junction',10,green,True)
p.label(413,677,'14 disconnected',10,green,True)
p.label(56,700,'Eight starts multiplied by three destination gates and seven failures per pair.',10,gray)
p.save('Technical-Paper.pdf')

p=PDF();page()
p.ops[0]=p.ops[0].replace('TECHNICAL PAPER','HARDWARE APPENDIX')
p.label(42,71,'Tabletop hardware schematic',24,green,True)
p.para(42,113,'Signal-level connections for the expanded ESP32 exercise board. Use the supplied pin table with the actual module documentation. Only use isolated model indicators.',505)
p.box(208,202,176,386,green)
p.label(228,219,'ESP32 / EXPANDED',13,'FFFFFF',True)
for i,(a,b,c,d) in enumerate([
 ('RC522 RFID','SPI 18, 19, 23','GPIO 25','Green indicator'),
 ('RFID SS / RST','GPIO 5, 27','GPIO 26','Red indicator'),
 ('GNSS TX','UART RX 16','GPIO 32','Buzzer input'),
 ('Computer USB','Serial 115200','SDA 21, SCL 22','OLED display')]):
    y=274+i*82
    p.box(42,y,141,48,mint);p.box(409,y,144,48,mint)
    p.box(183,y+23,25,2,green);p.box(384,y+23,25,2,green)
    p.label(48,y+15,a,11,ink,True);p.label(416,y+15,d,11,ink,True)
    p.label(216,y+16,b,8.5,'FFFFFF');p.label(304,y+16,c,8.5,'FFFFFF')
p.para(42,612,'Use compatible prewired, current-limited indicators. The diagram omits supply wiring. Check the particular board, supply and common reference before assembly. The default simple firmware uses GPIO 18 and 19 instead, without SPI peripherals.',506)
p.para(42,701,'The independent USB camera feeds prototype/traffic.py on the host computer. Never connect this tabletop project to public signals. The diagram is a design drawing. Physical verification is pending.',506)
p.save('Hardware-Schematic.pdf')
