"""Binary XML and a single launcher drawable for the SDK-free build."""
from struct import pack
from xml.etree import ElementTree
PKG='in.greencorridor.exercise'
URI='http://schemas.android.com/apk/res/android'
NONE=0xffffffff
def words(*n):return pack('<'+'I'*len(n),*n)
def chunk(kind,extension=b'',body=b''):
    return pack('<HHI',kind,8+len(extension),8+len(extension)+len(body))+extension+body
def pool(strings):
    data=b''
    offsets=[]
    for s in strings:
        offsets.append(len(data))
        data+=pack('<H',len(s))+s.encode('utf-16le')+bytes(2)
    return chunk(1,words(len(strings),0,0,28+4*len(strings),0),words(*offsets)+data+bytes(-len(data)%4))
def value(t,n):return pack('<HBBI',8,0,t,n)
def manifest(path,network=False):
    root=ElementTree.parse(path).getroot()
    attrs={'theme':0x01010000,'label':0x01010001,'icon':0x01010002,'name':0x01010003,
           'exported':0x01010010,'minSdkVersion':0x0101020c,'versionCode':0x0101021b,
           'versionName':0x0101021c,'targetSdkVersion':0x01010270,'allowBackup':0x01010280,'networkSecurityConfig':0x01010527}
    if network:attrs={}
    strings=list(attrs)
    def idx(s):
        if s not in strings:strings.append(s)
        return strings.index(s)
    def node(t,payload):return chunk(t,words(1,NONE),payload)
    ns=words(idx('android'),idx(URI))
    def encode(e):
        tag=words(NONE,idx(e.tag))
        items=[]
        text=(e.text or '').strip()
        content=node(0x104,words(idx(text))+value(3,idx(text))) if text else b''
        for k,v in e.attrib.items():
            key=k.split('}')[-1]
            namespace=idx(URI) if k.startswith('{') else NONE
            if key in ('versionCode','minSdkVersion','targetSdkVersion'):typed=value(16,int(v))
            elif key in ('allowBackup','exported'):typed=value(18,NONE if v=='true' else 0)
            elif key=='theme':typed=value(1,0x01030241)
            elif key=='icon':typed=value(1,0x7f010000)
            elif key=='networkSecurityConfig':typed=value(1,0x7f020000)
            else:typed=value(3,idx(v))
            items.append((attrs.get(key,0),words(namespace,idx(key),idx(v) if typed[3]==3 else NONE)+typed))
        start=tag+pack('<6H',20,20,len(items),0,0,0)+b''.join(b for _,b in sorted(items))
        return node(0x102,start)+content+b''.join(encode(child) for child in e)+node(0x103,tag)
    xml=encode(root) if network else node(0x100,ns)+encode(root)+node(0x101,ns)
    return chunk(3,body=pool(strings)+(b'' if network else chunk(0x180,body=words(*attrs.values())))+xml)
def resources():
    types=pool(['drawable','xml'])
    keys=pool(['launcher','network_security_config'])
    package=words(127)+PKG.encode('utf-16le').ljust(256,b'\0')+words(288,2,288+len(types),2,0)
    spec=chunk(0x202,words(1,1),words(0))
    config=words(64)+bytes(60)
    entry=pack('<HHI',8,0,0)+value(3,0)
    drawable=chunk(0x201,words(1,1,88)+config,words(0)+entry)
    xmlspec=chunk(0x202,words(2,1),words(0))
    xmlentry=pack('<HHI',8,0,1)+value(3,1)
    xml=chunk(0x201,words(2,1,88)+config,words(0)+xmlentry)
    paths=pool(['res/drawable/launcher.png','res/xml/network_security_config.xml'])
    return chunk(2,words(1),paths+chunk(0x200,package,types+keys+spec+drawable+xmlspec+xml))
