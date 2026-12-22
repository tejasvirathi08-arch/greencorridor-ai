"""Emit the small, fixed Android Activity defined in MainActivity.java.
The web application is stored in assets. No platform build tools needed."""
from struct import pack, pack_into
from hashlib import sha1
from zlib import adler32

def uleb(n):
    b=bytearray()
    while n>=128:
        b.append((n&127)|128)
        n>>=7
    b.append(n)
    return b

def dex():
    activity='Landroid/app/Activity;'
    this='Lin/greencorridor/exercise/MainActivity;'
    view='Landroid/webkit/WebView;'
    prefs='Landroid/webkit/WebSettings;'
    bundle='Landroid/os/Bundle;'
    url='file:///android_asset/index.html'
    ctor=(this,'<init>','V',())
    superctor=(activity,'<init>','V',())
    create=(this,'onCreate','V',(bundle,))
    parent=(activity,'onCreate','V',(bundle,))
    content=(activity,'setContentView','V',('Landroid/view/View;',))
    newview=(view,'<init>','V',('Landroid/content/Context;',))
    settings=(view,'getSettings',prefs,())
    load=(view,'loadUrl','V',('Ljava/lang/String;',))
    toggles=[(prefs,name,'V',('Z',)) for name in ['setJavaScriptEnabled','setDomStorageEnabled','setAllowContentAccess','setAllowFileAccess','setBlockNetworkLoads']]
    methods=[ctor,superctor,create,parent,content,newview,settings,load]+toggles
    clients=['Landroid/webkit/WebViewClient;','Landroid/webkit/WebChromeClient;']
    constructors=[(c,'<init>','V',()) for c in clients]
    setters=[(view,n,'V',(c,)) for n,c in zip(['setWebViewClient','setWebChromeClient'],clients)]
    widget='Landroid/view/View;'
    setid=(widget,'setId','V',('I',))
    find=(activity,'findViewById',widget,('I',))
    back=(this,'onBackPressed','V',())
    exitback=(activity,'onBackPressed','V',())
    canback=(view,'canGoBack','Z',())
    goback=(view,'goBack','V',())
    methods+=constructors+setters+[setid,find,back,exitback,canback,goback]
    def short(p):
        return ''.join(t[0] for t in (p[0],)+p[1])
    types=sorted({t for c,n,r,args in methods for t in (c,r)+args})
    strings=sorted(set(types+[url]+[n for c,n,r,args in methods]+[short(m[2:]) for m in methods]))
    S=strings.index
    T=types.index
    protos=sorted({m[2:] for m in methods})
    methods.sort(key=lambda m:(T(m[0]),S(m[1]),protos.index(m[2:])))
    M=methods.index
    buf=bytearray(112)
    entries=[(0,1,0)]
    def align():
        while len(buf)%4:buf.append(0)
    def section(code,size,stride=0):
        align()
        off=len(buf)
        entries.append((code,size,off))
        buf.extend(bytes(size*stride))
        return off
    so=section(1,len(strings),4)
    to=section(2,len(types),4)
    po=section(3,len(protos),12)
    mo=section(5,len(methods),8)
    co=section(6,1,32)
    data_start=section(0x2002,len(strings))
    for i,s in enumerate(strings):
        pack_into('<I',buf,so+i*4,len(buf))
        buf.extend(uleb(len(s))+s.encode('ascii')+bytes(1))
    for i,t in enumerate(types):pack_into('<I',buf,to+i*4,S(t))
    arglists=sorted({p[1] for p in protos if p[1]})
    section(0x1001,len(arglists))
    offsets={():0}
    for args in arglists:
        align()
        offsets[args]=len(buf)
        buf.extend(pack('<I',len(args))+b''.join(pack('<H',T(a)) for a in args))
    for i,p in enumerate(protos):
        pack_into('<III',buf,po+i*12,S(short(p)),T(p[0]),offsets[p[1]])
    for i,m in enumerate(methods):
        pack_into('<HHI',buf,mo+i*8,T(m[0]),protos.index(m[2:]),S(m[1]))
    def invoke(op,m,*regs):
        return [op|(len(regs)<<12),M(m),sum(r<<(i*4) for i,r in enumerate(regs))]
    def code(regs,ins,outs,words):
        align()
        off=len(buf)
        buf.extend(pack('<HHHHII',regs,ins,outs,0,0,len(words)))
        buf.extend(pack('<'+'H'*len(words),*words))
        return off
    section(0x2001,3)
    initcode=code(1,1,1,invoke(0x70,superctor,0)+[0x0e])
    # v0 WebView, v1 settings, v2 flag/string, v3 this, v4 saved instance state
    w=invoke(0x6f,parent,3,4)+[0x22,T(view)]+invoke(0x70,newview,0,3)
    w+=invoke(0x6e,settings,0)+[0x010c]
    for m,on in zip(toggles,[1,1,0,0,0]):
        w+=[0x0212|(on<<12)]+invoke(0x6e,m,1,2)
    for client,init,setter in zip(clients,constructors,setters):
        w+=[0x0122,T(client)]+invoke(0x70,init,1)+invoke(0x6e,setter,0,1)
    w+=[0x1212]+invoke(0x6e,setid,0,2)
    w+=invoke(0x6e,content,3,0)+[0x021a,S(url)]+invoke(0x6e,load,0,2)+[0x0e]
    oncreatecode=code(5,2,2,w)
    # v2 is this. Branch past goBack() and return-void if there is no history.
    bw=[0x1012]+invoke(0x6e,find,2,0)+[0x000c,0x001f,T(view)]
    bw+=invoke(0x6e,canback,0)+[0x010a,0x0138,6]
    bw+=invoke(0x6e,goback,0)+[0x0e]+invoke(0x6f,exitback,2)+[0x0e]
    backcode=code(3,1,2,bw)
    assert M(back)<M(create)
    classdata=section(0x2000,1)
    for value in [0,0,1,2,M(ctor),0x10001,initcode,M(back),1,backcode,M(create)-M(back),4,oncreatecode]:buf.extend(uleb(value))
    pack_into('<8I',buf,co,T(this),1,T(activity),0,0xffffffff,0,classdata,0)
    mapoff=section(0x1000,1)
    buf.extend(pack('<I',len(entries)))
    for kind,count,off in entries:buf.extend(pack('<HHII',kind,0,count,off))
    buf[:8]=b'dex\\n035\\0'.decode('unicode_escape').encode()
    pack_into('<20I',buf,32,len(buf),112,0x12345678,0,0,mapoff,len(strings),so,len(types),to,len(protos),po,0,0,len(methods),mo,1,co,len(buf)-data_start,data_start)
    buf[12:32]=sha1(buf[32:]).digest()
    pack_into('<I',buf,8,adler32(buf[12:]))
    return bytes(buf)
