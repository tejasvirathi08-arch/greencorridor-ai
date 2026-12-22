// Fixed Android WebView activity and origin-restricted location permission client.
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const base='Landroid/app/Activity;',app='Lin/greencorridor/exercise/MainActivity;',bundle='Landroid/os/Bundle;',intent='Landroid/content/Intent;',uri='Landroid/net/Uri;',str='Ljava/lang/String;'
const url='file:///android_asset/index.html',origin='https://greencorridor-ai.vercel.app'
const coarse='android.permission.ACCESS_COARSE_LOCATION',fine='android.permission.ACCESS_FINE_LOCATION'
const web='Landroid/webkit/WebView;',prefs='Landroid/webkit/WebSettings;',client='Landroid/webkit/WebViewClient;',chrome='Landroid/webkit/WebChromeClient;'
const geo='Lin/greencorridor/exercise/LocationClient;',callback='Landroid/webkit/GeolocationPermissions$Callback;'
const view='Landroid/view/View;',array='[Ljava/lang/String;'
const methods=[]
function method(owner,name,result,...args){
 const m={owner,name,result,args,short:[result,...args].map(t=>t[0]==='['?'L':t[0]).join('')}
 methods.push(m)
 return m
}
const ctor=method(app,'<init>','V'),superCtor=method(base,'<init>','V')
const create=method(app,'onCreate','V',bundle),parent=method(base,'onCreate','V',bundle)
const newWeb=method(web,'<init>','V','Landroid/content/Context;'),getPrefs=method(web,'getSettings',prefs)
const settings=['setJavaScriptEnabled','setDomStorageEnabled','setAllowContentAccess','setAllowFileAccess','setBlockNetworkLoads','setGeolocationEnabled'].map(n=>method(prefs,n,'V','Z'))
const newClient=method(client,'<init>','V'),setClient=method(web,'setWebViewClient','V',client)
const geoCtor=method(geo,'<init>','V',base),chromeCtor=method(chrome,'<init>','V'),setChrome=method(web,'setWebChromeClient','V',chrome)
const setId=method(view,'setId','V','I'),content=method(base,'setContentView','V',view),load=method(web,'loadUrl','V',str)
const back=method(app,'onBackPressed','V'),superBack=method(base,'onBackPressed','V'),find=method(base,'findViewById',view,'I')
const canBack=method(web,'canGoBack','Z'),goBack=method(web,'goBack','V')
const ask=method(geo,'onGeolocationPermissionsShowPrompt','V',str,callback)
const equals=method(str,'equals','Z','Ljava/lang/Object;'),check=method(base,'checkSelfPermission','I',str)
const request=method(base,'requestPermissions','V',array,'I'),reply=method(callback,'invoke','V',str,'Z','Z')
const types=[...new Set(methods.flatMap(m=>[m.owner,m.result,...m.args]))].sort()
const strings=[...new Set([...types,url,origin,coarse,fine,"owner",...methods.flatMap(m=>[m.name,m.short])])].sort()
const S=s=>strings.indexOf(s),T=t=>types.indexOf(t)
const key=m=>[m.result,...m.args].join(',')
const protos=[...new Map(methods.map(m=>[key(m),m])).values()].sort((a,b)=>key(a)<key(b)?-1:1)
const P=m=>protos.findIndex(p=>key(p)===key(m))
methods.sort((a,b)=>T(a.owner)-T(b.owner)||S(a.name)-S(b.name)||P(a)-P(b))
const M=m=>methods.indexOf(m)
const b=Buffer.alloc(8192),entries=[[0,1,0]]
let pos=112
function put(at,...nums){for(const n of nums){b.writeUInt32LE(n,at);at+=4}}
function words(...nums){for(const n of nums){b.writeUInt16LE(n,pos);pos+=2}}
function ints(...nums){put(pos,...nums);pos+=4*nums.length}
function leb(n){while(n>=128){b[pos++]=128|(n&127);n>>>=7}b[pos++]=n}
function align(){pos=(pos+3)&~3}
function section(kind,n,size=0){align();const off=pos;entries.push([kind,n,off]);pos+=size*n;return off}
const so=section(1,strings.length,4),to=section(2,types.length,4),po=section(3,protos.length,12),fo=section(4,1,8),mo=section(5,methods.length,8),co=section(6,2,32)
put(fo,T(geo)|(T(base)<<16),S("owner"))
const data=section(0x2002,strings.length)
strings.forEach((s,i)=>{put(so+4*i,pos);leb(s.length);pos+=b.write(s,pos,'ascii')+1})
types.forEach((t,i)=>put(to+4*i,S(t)))
const args=new Map(protos.filter(p=>p.args.length).map(p=>[p.args.join(),p.args]))
section(0x1001,args.size)
for(const [k,ts] of args){align();args.set(k,pos);ints(ts.length);words(...ts.map(T))}
protos.forEach((p,i)=>put(po+12*i,S(p.short),T(p.result),args.get(p.args.join())||0))
methods.forEach((m,i)=>put(mo+8*i,T(m.owner)|(P(m)<<16),S(m.name)))
function invoke(op,m,...regs){return [op|(regs.length<<12),M(m),regs.reduce((a,r,i)=>a|(r<<(4*i)),0)]}
function code(regs,ins,outs,w){align();const off=pos;words(regs,ins,outs,0);ints(0,w.length);words(...w);return off}
section(0x2001,5)
const initCode=code(1,1,1,[...invoke(0x70,superCtor,0),14])
const w=[...invoke(0x6f,parent,3,4),0x22,T(web),...invoke(0x70,newWeb,0,3),...invoke(0x6e,getPrefs,0),0x10c]
settings.forEach((m,i)=>w.push([1,1,0,0,0,1][i]?0x1212:0x212,...invoke(0x6e,m,1,2)))
w.push(0x122,T(client),...invoke(0x70,newClient,1),...invoke(0x6e,setClient,0,1),
 0x122,T(geo),...invoke(0x70,geoCtor,1,3),...invoke(0x6e,setChrome,0,1),0x1212,...invoke(0x6e,setId,0,2),
 ...invoke(0x6e,content,3,0),0x21a,S(url),...invoke(0x6e,load,0,2),14)
const onCreate=code(5,2,2,w)
const backCode=code(3,1,2,[0x1012,...invoke(0x6e,find,2,0),0xc,0x1f,T(web),...invoke(0x6e,canBack,0),0x10a,0x138,6,...invoke(0x6e,goBack,0),14,...invoke(0x6f,superBack,2),14])
const initGeo=code(2,2,1,[...invoke(0x70,chromeCtor,0),0x15b,0,14])
// v4 client, v5 origin, v6 callback. v2 allow, v3 retain (always false).
const g=[0x212,0x312,0x1a,S(origin),...invoke(0x6e,equals,0,5),0xa]
const untrusted=g.length
g.push(0x38,0,0x4054,0,0x11a,S(coarse),...invoke(0x6e,check,0,1),0x20a)
const granted=g.length
g.push(0x238,0,0x21a,S(fine),0x2024,T(array),0x21,0x10c,0x1212,...invoke(0x6e,request,0,1,2),0x212,0x0228)
g[granted+1]=g.length-granted
g.push(0x1212)
g[untrusted+1]=g.length-untrusted
g.push(...invoke(0x72,reply,6,5,2,3),14)
const geoCode=code(7,3,4,g)
const cls=section(0x2000,2)
;[0,0,1,2,M(ctor),0x10001,initCode,M(back),1,backCode,M(create)-M(back),4,onCreate].forEach(leb)
const geoData=pos
;[0,1,1,1,0,0x12,M(geoCtor),0x10001,initGeo,M(ask),1,geoCode].forEach(leb)
put(co,T(geo),1,T(chrome),0,0xffffffff,0,geoData,0)
put(co+32,T(app),1,T(base),0,0xffffffff,0,cls,0)
const map=section(0x1000,1)
ints(entries.length)
for(const e of entries)ints(...e)
b.write('dex\n035\0',0,'ascii')
put(32,pos,112,0x12345678,0,0,map,strings.length,so,types.length,to,protos.length,po,1,fo,methods.length,mo,2,co,pos-data,data)
createHash('sha1').update(b.subarray(32,pos)).digest().copy(b,12)
let a=1,c=0
for(const n of b.subarray(12,pos)){a=(a+n)%65521;c=(c+a)%65521}
put(8,c*65536+a)
writeFileSync(new URL('build/classes.dex',import.meta.url),b.subarray(0,pos))
