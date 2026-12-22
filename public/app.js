const icons={"activity":"<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>","ambulance":"<path d=\"M10 10H6\"/><path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14\"/><path d=\"M8 8v4\"/><path d=\"M9 18h6\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","arrow-up-right":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","badge-check":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","bell-ring":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M22 8c0-2.3-.8-4.3-2-6\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/><path d=\"M4 2C2.8 3.7 2 5.7 2 8\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","calendar-days":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","circle-dot":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","clock-3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","construction":"<rect x=\"2\" y=\"6\" width=\"20\" height=\"8\" rx=\"1\"/><path d=\"M17 14v7\"/><path d=\"M7 14v7\"/><path d=\"M17 3v3\"/><path d=\"M7 3v3\"/><path d=\"M10 14 2.3 6.3\"/><path d=\"m14 6 7.7 7.7\"/><path d=\"m8 6 8 8\"/>","corner-up-left":"<path d=\"M20 20v-7a4 4 0 0 0-4-4H4\"/><path d=\"M9 14 4 9l5-5\"/>","corner-up-right":"<path d=\"m15 14 5-5-5-5\"/><path d=\"M4 20v-7a4 4 0 0 1 4-4h12\"/>","cross":"<path d=\"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z\"/>","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","gauge":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","headset":"<path d=\"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z\"/><path d=\"M21 16v2a4 4 0 0 1-4 4h-5\"/>","hospital":"<path d=\"M12 7v4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M14 9h-4\"/><path d=\"M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2\"/><path d=\"M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","languages":"<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>","list-filter":"<path d=\"M2 5h20\"/><path d=\"M6 12h12\"/><path d=\"M9 19h6\"/>","locate-fixed":"<line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\"/><line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/><circle cx=\"12\" cy=\"12\" r=\"7\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","locate-off":"<path d=\"M12 19v3\"/><path d=\"M12 2v3\"/><path d=\"M18.89 13.24a7 7 0 0 0-8.13-8.13\"/><path d=\"M19 12h3\"/><path d=\"M2 12h3\"/><path d=\"m2 2 20 20\"/><path d=\"M7.05 7.05a7 7 0 0 0 9.9 9.9\"/>","lock-keyhole":"<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"/>","log-out":"<path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","menu":"<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>","minus":"<path d=\"M5 12h14\"/>","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","move-up":"<path d=\"m8 6 4-4 4 4\"/><path d=\"M12 2v20\"/>","navigation":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/>","phone":"<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","radio":"<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\"/><path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\"/><path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\"/><path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","route":"<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/><path d=\"M20.7 3.3 9.34 14.66\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","signal":"<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/><path d=\"M17 20V8\"/><path d=\"M22 4v16\"/>","siren":"<path d=\"M7 18v-6a5 5 0 1 1 10 0v6\"/><path d=\"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z\"/><path d=\"M21 12h1\"/><path d=\"M18.5 4.5 18 5\"/><path d=\"M2 12h1\"/><path d=\"M12 2v1\"/><path d=\"m4.929 4.929.707.707\"/><path d=\"M12 12v6\"/>","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","tower-control":"<path d=\"M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z\"/><path d=\"M8 13v9\"/><path d=\"M16 22v-9\"/><path d=\"m9 6 1 7\"/><path d=\"m15 6-1 7\"/><path d=\"M12 6V2\"/><path d=\"M13 2h-2\"/>","traffic-cone":"<path d=\"M16.05 10.966a5 2.5 0 0 1-8.1 0\"/><path d=\"m16.923 14.049 4.48 2.04a1 1 0 0 1 .001 1.831l-8.574 3.9a2 2 0 0 1-1.66 0l-8.574-3.91a1 1 0 0 1 0-1.83l4.484-2.04\"/><path d=\"M16.949 14.14a5 2.5 0 1 1-9.9 0L10.063 3.5a2 2 0 0 1 3.874 0z\"/><path d=\"M9.194 6.57a5 2.5 0 0 0 5.61 0\"/>","triangle-exclamation-point":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","user-round":"<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","volume-2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","volume-x":"<path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\"/><path d=\"m16.5 14.5 5-5\"/><path d=\"m16.5 9.5 5 5\"/>","waypoints":"<path d=\"m10.586 5.414-5.172 5.172\"/><path d=\"m18.586 13.414-5.172 5.172\"/><path d=\"M6 12h12\"/><circle cx=\"12\" cy=\"20\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"20\" cy=\"12\" r=\"2\"/><circle cx=\"4\" cy=\"12\" r=\"2\"/>","wifi-off":"<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/><path d=\"m2 2 20 20\"/>","wifi":"<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>"};

const main=document.querySelector('main'),dialog=document.querySelector('dialog')
const i=(name,size=21)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
const btn=(action,label,icon='',cls='',title='')=>'<button class="'+cls+'" data-a="'+action+'" '+(title?'aria-label="'+title+'"':'')+'>'+(icon?i(icon):'')+label+'</button>'
const icon=(a,n,t)=>btn(a,'',n,'icon',t)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const row=(n,title,sub='',end='')=>'<div class="row">'+i(n)+'<div class="grow"><b>'+title+'</b><small>'+sub+'</small></div>'+end+'</div>'
const link=(a,n,title,sub='')=>btn(a,row(n,title,sub,i('chevron-right')),'','link')
const now=()=>Date.now(),day=86400000
const time=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})
const date=t=>new Date(t- new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)
const dest='SMS Hospital Trauma Centre'
const seed={name:'Rajesh Sharma',unit:'RJ-14-PA-4821',hospital:'SMS Hospital',online:true,alerts:true,voice:false,size:16,
trips:['Malviya Nagar','Bajaj Nagar','Tonk Phatak','Gopalpura'].map((from,j)=>({from,to:dest,t:now()-[32,96,1530,2890][j]*60000,km:[6.4,5.2,4,7][j],min:12+j,saved:6+j,count:5,cancel:j===2})),
notes:[['siren','New dispatch · Durgapura','Cardiac emergency • Level 4',now()],['hospital','SMS Hospital','Trauma bay 2 is ready.',now()-120000],['route','Corridor activated','Malviya Nagar journey',now()-2500000],['construction','Traffic alert','Slow traffic near Gopalpura',now()-3600000],['badge-check','Driver verified','Licence and vehicle approved',now()-day]]}
let s=JSON.parse(localStorage.driverV2||'null')||structuredClone(seed)
let page='splash',filter='All',fromDate='',toDate='',fromTime='',toTime='',detail,zoom=1,dx=0,dy=0,issue='',timer,toastTimer
function save(){
 localStorage.driverV2=JSON.stringify(s)
 if(s.account)localStorage['profile'+s.account]=localStorage.driverV2
}
const tr=(a,b)=>s.hindi?b:a
const name=()=>esc(s.name), unit=()=>esc(s.unit)
const brand=()=>'<div class="brand"><em>'+i('ambulance',27)+'</em>Green Corridor</div>'
const sim='<span class="sim">Simulated · Jaipur</span>'
const back=(title,a='home')=>'<header>'+icon(a,'arrow-left','Back')+'<h2>'+title+'</h2></header>'
const stats=(list)=>'<div class="stats">'+list.map(([v,l])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')+'</div>'
const empty=t=>'<p class="empty">'+i('circle-check',32)+'<br>'+t+'</p>'
function toast(t){const el=document.querySelector('#toast');el.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',3300)}
function modal(title,body){dialog.innerHTML='<header><h2>'+title+'</h2>'+icon('close','x','Close')+'</header>'+body;dialog.showModal()}
function note(n,title,msg){s.notes.unshift([n,title,msg,now()]);s.read=false;save()
 if(s.alerts&&s.push&&window.Notification?.permission==='granted')try{new Notification('Simulation · '+title,{body:msg})}catch{}}
const signals=['Durgapura Circle','Mahaveer Nagar','Gopalpura Flyover','Tonk Phatak','Gandhi Nagar','Rambagh Circle','Narain Singh Circle','SMS Hospital Gate']
const points=[[113,470],[122,424],[168,392],[179,344],[214,310],[205,254],[265,208],[267,157],[310,116]]
function point(p){
 let points=routePoints(),a=Math.min(7,Math.floor(p)),[x,y]=points[a],[u,v]=points[a+1]
 return [x+(u-x)*(p-a),y+(v-y)*(p-a)]
}
function city(){
 let roads='',blocks='',r=52
 const rand=()=> (r=r*16807%2147483647)/2147483647
 for(let x=-600;x<1100;x+=94)for(let y=-600;y<1200;y+=120){
 let w=26+rand()*42,h=35+rand()*50
 roads+='<path d="M'+x+' '+y+'h94v120M'+(x+w)+' '+y+'v120M'+x+' '+(y+h)+'h94"/>'
 blocks+='<rect x="'+(x+4)+'" y="'+(y+4)+'" width="'+(w-8)+'" height="'+(h-8)+'" rx="4" fill="'+(rand()<.16?'#ccdabe':'#e8decd')+'"/>'
 }
 return '<g transform="rotate(17 200 300)">'+blocks+'<g stroke="#fcf9f0" stroke-width="3" fill="none">'+roads+'</g></g>'
}
function routePoints(){return s.alt?alternative.split(' ').map(pair=>pair.split(',').map(Number)):points}
const grid=city()
const route=points.map(p=>p.join(',')).join(' ')
const alternative='113,470 122,424 168,392 255,399 307,322 300,246 265,208 267,157 310,116'
function map(){
 const [x,y]=point(s.p||0)
 const path=s.alt?alternative:route
 return `<section class="map"><svg id="city" viewBox="0 0 420 590" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated route through Jaipur"><g id="pan">
 ${grid}
 <path fill="#c6d9b7" d="M36 157l88 24 -18 65 -79 -22ZM305 426l115 23 -12 59 -124 -12Z"/>
 <path d="M-50 40Q80 110 92 291T-5 634" stroke="#b7b1a1" stroke-width="4" fill="none" stroke-dasharray="6 3"/>
 <g fill="none" stroke="#fffdf6" stroke-width="11"><path d="M-80 363L168 392 255 399 530 475M-60 248L205 254 300 246 540 307M-80 90L267 157 510 162M-70 560L122 424 179 344 307 322 540 362M50 700L113 470M265 208L210 -70M307 322L431 -90"/><polyline points="${route}" stroke-width="17"/><polyline points="${alternative}"/></g>
 <g fill="#797365" font-size="11" text-anchor="middle" font-weight="600">
 <text x="123" y="101" font-size="18" letter-spacing="3">JAIPUR</text><text x="66" y="204">Central Park</text><text x="131" y="278">Rambagh</text><text x="340" y="289">Gandhi Nagar</text><text x="83" y="334">Tonk Phatak</text><text x="319" y="374">Bajaj Nagar</text><text x="65" y="414">Gopalpura</text><text x="330" y="480">Malviya Nagar</text><text x="178" y="530">Durgapura</text><text x="244" y="347" transform="rotate(-74 244 347)">Tonk Rd</text></g>
 <g fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="${s.alt?route:alternative}" stroke="#aaa99d" stroke-width="5"/><path d="M276 368L307 322 303 280" stroke="#d99a32" stroke-width="5"/><polyline points="${path}" stroke="white" stroke-width="12"/><polyline points="${path}" stroke="#435b46" stroke-width="8"/><polyline points="${path}" pathLength="8" stroke="#26834a" stroke-width="8" stroke-dasharray="${s.corridor&&!issue?5:0} 10"/></g>
 ${routePoints().slice(0,8).map(([a,b],j)=>'<circle cx="'+a+'" cy="'+b+'" r="6" fill="'+(s.corridor&&!issue&&j<5?'#26834a':'#d99a32')+'" stroke="white" stroke-width="2"/>').join('')}
 <g transform="translate(310 116)"><path fill="#c94c4c" d="M0 0Q-32 -32 0 -37Q32 -32 0 0"/><path stroke="white" stroke-width="4" d="M0 -30v14M-7 -23h14"/></g>
 <g font-size="12" font-weight="700" fill="#292925"><rect x="169" y="94" width="117" height="28" rx="9" fill="white"/><text x="181" y="112">SMS Hospital</text><rect x="147" y="456" width="99" height="27" rx="9" fill="white"/><text x="161" y="474">Durgapura</text></g>
 <circle cx="113" cy="470" r="8" fill="white" stroke="#435b46" stroke-width="4"/>
 <g id="car" style="transform:translate(${x}px,${y}px)"><circle r="33" fill="#26834a33"/><circle r="21" fill="#435b46" stroke="white" stroke-width="3"/><g transform="translate(-12 -12)" fill="none" stroke="white" stroke-width="2">${icons.ambulance}</g></g></g></svg>
 <div class="maptop">${sim}${page==='home'?'<span class="pill">'+i('locate-fixed',16)+' GPS connected</span>':''}</div>
 <div class="controls">${icon('plus','plus','Zoom in')+icon('minus','minus','Zoom out')+icon('center','locate-fixed','Recenter')}</div></section>`
}


const primary=(a,t,n)=>btn(a,t,n,'primary')
const places=(a='Durgapura',b=dest)=>'<div class="places">'+row('map-pin',a,'Tonk Road, Jaipur')+row('hospital',b,'JLN Marg, Jaipur')+'</div>'
const nav=()=>'<nav>'+[['home','house',tr('Home','होम')],['trips','route',tr('Trips','यात्राएँ')],['notes','bell',tr('Notifications','सूचनाएँ')],['profile','user-round',tr('Profile','प्रोफ़ाइल')]].map(([a,n,t])=>btn(a,t,n,(page===a?'selected ':'')+(a==='notes'&&!s.read?'unread':''))).join('')+'</nav>'
const dispatch=()=>'<div class="row spread"><span class="danger">'+i('siren',17)+' Level 4 / 5</span><small>GC-4821 · Just now</small></div><h2>'+tr('Cardiac emergency','हृदय संबंधी आपात स्थिति')+'</h2>'+places()
const metrics=()=>stats([[s.alt?'9.1 km':'8.2 km','Distance'],[s.alt?'17 min':'14 min','Est. journey'],['8','Signals']])
function home(){
 const today=s.trips.filter(t=>date(t.t)===date(now())&&!t.cancel)
 return `<header>${brand()}${btn('online',s.online?tr('Online','ऑनलाइन'):tr('Offline','ऑफ़लाइन'),'','availability '+(s.online?'on':''))}</header>
 <div class="identity">${btn('profile',name().split(' ').map(x=>x[0]).slice(0,2).join(''),'','avatar')}<div class="grow"><h2>${name()}</h2><small>${unit()} · ${esc(s.hospital)}</small></div>${icon('notes','bell','Notifications')}</div>
 ${map()}
 <article>${s.online?s.active?row('navigation','Journey in progress','Durgapura → SMS Hospital')+primary('live','Resume navigation','navigation'):s.accepted?places()+primary('preview','Start emergency journey','navigation'):s.declined?empty('Waiting for dispatch')+primary('again','Simulate new request','siren'):dispatch()+'<div class="spread row"><b>8.2 km &nbsp; · &nbsp; 14 min</b>'+primary('request',tr('View request','अनुरोध देखें'),'arrow-right')+'</div>':empty('Offline · Dispatch paused')+primary('online','Go online','radio')}</article>
 <h3>${tr('Today','आज')}</h3><article>${stats([[today.length,'Completed trips'],[today.reduce((v,t)=>v+t.saved,0)+' min','Est. time saved']])}</article>
 <h3>Recent activity</h3><article>${s.trips.slice(0,2).map(tripRow).join('')||empty('No journeys yet')}</article>`
}
const tripRow=(t,j)=>link('trip'+j,t.cancel?'x':'circle-check',t.from+' → SMS Hospital',(t.cancel?'Cancelled':'Completed')+' · '+date(t.t)+' · '+time(t.t))
const request=()=>back('New emergency request')+sim+'<article>'+dispatch()+metrics()+'</article>'+link('dispatcher','phone','Contact dispatcher','Jaipur emergency desk')+primary('accept',tr('Accept request','स्वीकार करें'),'check')+btn('decline','Decline request','x','red')
const preview=()=>back('Route preview')+map()+'<article><h2>Durgapura → SMS Hospital</h2>'+metrics()+link('route0','route','Tonk Road · 14 min','Recommended · Moderate traffic '+(!s.alt?'✓':''))+link('route1','waypoints','JLN Marg · 17 min','Heavy traffic '+(s.alt?'✓':''))+row('timer',(s.alt?'4':'7')+' min estimated savings','Amber signals pending · Advisory only')+(s.corridor?row('radio','Corridor requested','5 coordinated · 3 pending'):btn('corridor','Request green corridor','radio','soft'))+primary('start',tr('Start navigation','नेविगेशन शुरू करें'),'navigation')+'</article>'
const issues={
 gps:['GPS connection lost','Position frozen. Directions paused.'],
 net:['Poor internet connectivity','Offline route only. Updates paused.'],
 signal:['Traffic signal unavailable','No coordination data.'],
 diversion:['Route diversion','Recalculating via JLN Marg…'],
 block:['Road obstruction','Obstruction reported. Recalculating…'],
 conflict:['Ambulance priority conflict','Signal priority pending.'],
 down:['Corridor unavailable','Standard route only.'],
 retry:['Reconnecting…','Waiting for simulated updates.']
}
const paused=()=>['gps','retry','block','diversion'].includes(issue)
const turns=['Continue on Tonk Road','Keep right','Continue straight','Bear right','Keep left','Turn right','Continue straight','Turn right','At destination']
const hindiTurns=['टोंक रोड पर चलते रहें','दाएँ रहें','सीधे चलें','दाएँ रहें','बाएँ रहें','दाएँ मुड़ें','सीधे चलें','दाएँ मुड़ें','गंतव्य आ गया']
function guide(){
 const j=Math.floor(s.p), left=Math.ceil((8-s.p)*(s.alt?17:14)/8)
 return '<div class="turn">'+i(j===4?'corner-up-left':[1,3,5,7].includes(j)?'corner-up-right':'move-up',42)+'<div><strong>'+ (paused()?'Guidance paused':tr(turns[j],hindiTurns[j]))+'</strong><small>'+(paused()?'Location unconfirmed':j===8?dest:Math.round((j+1-s.p)*(s.alt?1138:1025))+' m · '+signals[j])+'</small></div></div><div class="speed"><b>'+(paused()?'—':j===8?0:36+j%4*3)+'</b>km/h</div><div class="eta">'+stats([[paused()?'—':left+' min','Remaining'],[paused()?'—':((8-s.p)*(s.alt?9.1:8.2)/8).toFixed(1)+' km','Distance'],[paused()?'—':time(now()+left*60000),'ETA']])+'</div>'
}
function live(){
 return map()+'<div id="guide">'+guide()+'</div><div class="drive"><div class="row spread"><b>'+ (issue?issues[issue][0]:s.corridor?'Corridor active · 5 of 8 coordinated':'Standard route · Signals pending')+'</b>'+icon('voice',s.voice?'volume-2':'volume-x','Voice guidance')+'</div>'+
 (issue?'<div class="warn">'+issues[issue][1]+btn('recover','Reconnect','refresh-cw')+'</div>':'')+
 '<small>'+ (issue==='gps'?'GPS lost':'GPS connected')+' · '+(issue?'Updates unconfirmed':'Hospital notified')+' · Auto rerouting</small><b class="advice">Advisory only · Obey actual traffic lights</b><div class="actions">'+btn('hospital','Hospital','phone')+btn('control','Control','headset')+btn('block','Report','construction')+btn('scenarios','Simulate','settings')+'</div>'+primary('arrival',tr('Mark arrival','पहुँच की पुष्टि करें'),'flag')+'</div>'
}
function tripInfo(t){return '<article><h2>'+(t.cancel?'Journey cancelled':'Journey completed')+'</h2><small>'+date(t.t)+' · '+time(t.t)+'</small>'+places(t.from,t.to)+(t.cancel?'':stats([[t.min+' min','Duration'],[t.km+' km','Distance'],[t.saved+' min','Est. saved']])+row('radio',t.count+' intersections coordinated',t.handover?'Handover confirmed':'Simulated journey'))+'</article>'}
function historyPage(){
 let completed=s.trips.filter(t=>!t.cancel)
 return '<h1>'+tr('Trips','यात्राएँ')+'</h1>'+sim+'<article>'+stats([[completed.length,'Completed'],[s.trips.length-completed.length,'Cancelled'],[completed.reduce((v,t)=>v+t.saved,0)+' min','Est. saved']])+'</article><div class="actions">'+['All','Completed','Cancelled'].map(f=>btn('filter'+f,f,'',filter===f?'soft':'')).join('')+icon('dates','calendar-days','Date and time filters')+'</div><article>'+ (s.trips.map((t,j)=>{
 let d=date(t.t),tm=new Date(t.t).toTimeString().slice(0,5)
 return (filter==='All'||filter===(t.cancel?'Cancelled':'Completed'))&&(!fromDate||d>=fromDate)&&(!toDate||d<=toDate)&&(!fromTime||tm>=fromTime)&&(!toTime||tm<=toTime)?tripRow(t,j):''
 }).join('')||empty('No matching journeys'))+'</article>'+btn('clear','Clear filters')
}
const notes=()=>'<h1>'+tr('Notifications','सूचनाएँ')+'</h1>'+sim+btn('read',s.read?'All caught up':'Mark all as read','check')+'<article class="'+(s.read?'':'fresh')+'">'+(s.notes.map(([n,t,m,d],j)=>j===0&&n==='siren'&&!s.accepted&&s.online&&!s.active&&!s.declined?link('request',n,t,m):row(n,t,m+' · '+time(d))).join('')||empty('No notifications'))+'</article>'
const toggle=(a,n,t,v)=>btn(a,row(n,t,'','<span class="switch '+(v?'on':'')+'">'+(v?'On':'Off')+'</span>'),'','link')
function profile(){return '<h1>'+tr('Profile','प्रोफ़ाइल')+'</h1>'+sim+'<article>'+row('user-round',name(),'Ambulance driver · Jaipur')+row('ambulance',unit(),esc(s.hospital))+row('badge-check','Verified driver','Simulated licence & vehicle approval')+'</article><article>'+link('lang','languages','Language',s.hindi?'हिन्दी':'English')+toggle('voice','volume-2','Voice guidance',s.voice)+toggle('alerts','bell','Notifications',s.alerts)+toggle('dark','moon','Dark mode',s.dark)+link('size','settings','Text size',s.size+' px')+link('privacy','lock-keyhole','Privacy & permissions')+link('contacts','phone','Emergency contacts')+link('help','headset','Help & support')+link('intro','map','Driver onboarding')+'</article>'+btn('logout','Log out','log-out','red')}


const input=(n,l,t='text',extra='')=>'<label>'+l+'<input required name="'+n+'" type="'+t+'" '+extra+'></label>'
const form=(a,body,title)=>'<form id="'+a+'">'+body+'<p role="alert"></p><button class="primary">'+title+'</button></form>'
const idField=input('email','Login ID, email or mobile number')
const password=input('password','Password','password','minlength="10" maxlength="128"')
const demo=()=>btn('demo','Continue as Rajesh · Demo','ambulance','soft')
const permissions=()=>row('locate-fixed','Location',s.gps||'Optional · Coordinates are never stored',btn('gpsPerm','Allow'))+row('bell','Device notifications',s.push?'Enabled':'Optional',btn('pushPerm','Allow'))
const pages={
 home,request,preview,live,trips:historyPage,profile,notes,
 splash:()=>'<div class="splash">'+brand()+'<p>Every Second Matters</p><progress></progress></div>',
 intro:()=>brand()+'<h1>Every Second Matters</h1>'+btn('lang',s.hindi?'Switch to English':'हिन्दी चुनें','languages','soft')+'<article>'+row('navigation',tr('Emergency navigation','आपातकालीन नेविगेशन'),tr('Follow the simulated Jaipur route.','जयपुर के सिम्युलेटेड मार्ग को देखें।'))+row('radio',tr('Automatic traffic coordination','स्वचालित यातायात समन्वय'),tr('Signal updates are advisory only.','सिग्नल अपडेट केवल सलाह हैं।'))+row('hospital',tr('Live hospital communication','अस्पताल से सीधा संपर्क'),tr('Simulate arrival updates.','आगमन की सूचना का अभ्यास करें।'))+'</article>'+permissions()+primary('login',tr('Continue','जारी रखें'),'arrow-right')+demo(),
 login:()=>back('Team sign in','intro')+brand()+form('signin',idField+password,'Sign in')+btn('forgot','Forgot password?')+btn('register','Register as a driver','user-round')+demo(),
 register:()=>back('Driver registration','login')+'<p>Training only. Use fictional details and a unique demo password.</p>'+form('signup',input('name','Driver name')+input('mobile','10-digit mobile','tel','pattern="[6-9][0-9]{9}"')+input('email','Choose a login ID (username, number or email)','text','maxlength="90" autocomplete="username"')+password+input('unit','Ambulance registration','text','minlength="6"')+input('licence','Driving licence · simulated format check','text','pattern="[A-Za-z]{2}[0-9 -]{12,18}" placeholder="RJ1420201234567"')+input('hospital','Associated hospital'),'Create account'),
 forgot:()=>back('Forgot password','login')+form('reset',idField,'Request reset instructions'),
 arrival:()=>back('Hospital arrival','live')+sim+'<article>'+row('hospital',dest,'Trauma bay 2 · Jaipur')+'<h2>Confirm arrival?</h2><p>Only confirm once parked at the destination. This ends the simulation.</p>'+primary('finish','Confirm arrival','flag')+'</article>'+btn('live','Return to navigation'),
 done:()=>sim+tripInfo(s.trips[0])+(s.trips[0].handover?primary('available','Return to available','radio'):primary('handover','Confirm hospital handover','check')),
 detail:()=>back('Trip details','trips')+sim+tripInfo(detail),
 contacts:()=>back('Emergency contacts','profile')+sim+link('hospital','hospital','Hospital')+link('control','headset','Traffic control')+link('dispatcher','phone','Dispatcher'),
 privacy:()=>back('Privacy','profile')+'<p>The map uses simulated positions. Permissions are optional. Preferences and simulated history stay on this browser. Registration uses the local server.</p>'+permissions()+btn('disable','Disable app permissions')+btn('erase','Clear local trips and messages','x','red'),
 help:()=>back('Help & support','profile')+'<article><h2>Training mode</h2><p>Go online, open a request, accept and choose a route. Select Simulate during navigation to practise failures or advance to arrival.</p><p>No real dispatch, calls, road guidance or signal control. Always follow actual signals. Use device settings to revoke permissions.</p></article>'+link('dispatcher','headset','Training support')
}
function render(){
 const tabs=['home','trips','profile','notes'].includes(page)
 document.body.className=s.dark?'dark':''
 document.documentElement.style.fontSize=s.size+'px'
 main.className=page+(tabs?' tabs':'')
 main.innerHTML='<div class="panel">'+(page==='home'||page==='intro'?'<a class="shared" href="/console/#login">Live dispatch · Sign in</a><a class="shared" href="/console/#driver">Join shared driver demo</a><small>Offline practice below</small>':'')+pages[page]()+'</div>'+(tabs?nav():'')
 if(page==='live')moveEta()
 position()
}
function moveEta(){
 const eta=document.querySelector('.eta')
 document.querySelector('.drive>.stats')?.remove()
 document.querySelector('.drive').prepend(eta.firstElementChild)
 eta.remove()
}
function go(p){
 dialog.close();page=p;zoom=1;dx=dy=0;render();window.scrollTo(0,0)
 if(p==='live')speak()
}
function position(){
 const pan=document.querySelector('#pan')
 if(!pan)return
 const box=document.querySelector('#city')
 const fit=page==='live'?1:Math.min(1,box.clientHeight/450/Math.max(box.clientWidth/420,box.clientHeight/590))
 const [x,y]=page==='live'?point(s.p):[210,295]
 pan.setAttribute('transform','translate('+(210+dx)+' '+(295+dy)+') scale('+(zoom*fit)+') translate('+(-x)+' '+(-y)+')')
}
window.onresize=position
let drag
main.onpointerdown=e=>{const el=e.target.closest('#city');if(el){drag=[e.clientX,e.clientY,dx,dy];el.setPointerCapture(e.pointerId)}}
main.onpointermove=e=>{if(drag){const k=document.querySelector('#city')?.getScreenCTM()?.a||1;dx=Math.max(-250,Math.min(250,drag[2]+(e.clientX-drag[0])/k));dy=Math.max(-350,Math.min(350,drag[3]+(e.clientY-drag[1])/k));position()}}
main.onpointerup=main.onpointercancel=()=>drag=null
function speak(){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 if(s.voice&&page==='live'&&!paused()){
 const u=new SpeechSynthesisUtterance('Demo. '+tr(turns[Math.floor(s.p)],hindiTurns[Math.floor(s.p)]))
 u.lang=s.hindi?'hi-IN':'en-IN';speechSynthesis.speak(u)
 }
}
function failure(k){
 clearTimeout(timer);issue=k;dialog.close()
 note(k==='gps'?'locate-off':'triangle-exclamation-point',issues[k][0],issues[k][1]);render();speak()
 if(['retry','block','diversion'].includes(k))timer=setTimeout(()=>{
 if(k!=='retry'){s.alt=true;s.corridor=false}
 issue='';save();render();toast(k==='retry'?'Reconnected':'Route updated · JLN Marg');speak()
 },3000)
}
function record(cancel){
 s.trips.unshift({from:'Durgapura',to:dest,t:now(),km:s.alt?9.1:8.2,min:s.alt?17:14,saved:s.alt?4:7,count:s.corridor&&!issue?5:0,cancel})
 clearTimeout(timer);issue=''
 Object.assign(s,{active:false,accepted:false,declined:true,p:0,alt:false,corridor:false,online:cancel,done:!cancel})
 note('flag',cancel?'Dispatch declined':'Arrived at SMS Hospital','Durgapura journey')
 go(cancel?'home':'done')
}
const actions={
 close:()=>dialog.close(),
 online(){if(s.accepted)return toast('Complete the current journey first');s.online=!s.online},
 again(){s.declined=false;note('siren','New dispatch · Durgapura','Cardiac emergency • Level 4')},
 accept(){s.accepted=true;s.declined=false;s.read=true;go('preview')},
 decline:()=>modal('Decline dispatch?',primary('reject','Confirm decline','x')),
 reject:()=>record(true),
 route0(){if(s.alt)s.corridor=false;s.alt=false},
 route1(){if(!s.alt)s.corridor=false;s.alt=true},
 corridor(){s.corridor=true;note('radio','Corridor activated','5 coordinated · 3 pending');toast('Simulated coordination active')},
 start(){s.active=true;s.p=0;note('hospital','Hospital notified','Simulated ETA shared');go('live')},
 plus(){zoom=Math.min(3,zoom+.25);position()},
 minus(){zoom=Math.max(.8,zoom-.25);position()},
 center(){zoom=1;dx=dy=0;position()},
 scenarios:()=>modal('Simulation controls',btn('skip','Advance to hospital','flag','soft')+Object.entries(issues).filter(([k])=>k!=='retry').map(([k,v])=>link('fail-'+k,'activity',v[0])).join('')),
 skip(){clearTimeout(timer);issue='';s.p=8;go('live')},
 block:()=>modal('Report road obstruction?',primary('fail-block','Report & reroute','construction')),
 recover:()=>failure('retry'),
 finish:()=>record(false),
 handover(){s.trips[0].handover=true},
 available(){s.done=false;s.online=true;go('home')},
 read(){s.read=true},lang(){s.hindi=!s.hindi},size(){s.size=s.size===20?16:s.size+2},
 voice(){s.voice=!s.voice;speak();toast(s.voice?'Voice on':'Voice off')},
 alerts(){s.alerts=!s.alerts},dark(){s.dark=!s.dark},
 dates:()=>modal('Filter journeys',form('range',[['date','From',fromDate],['date','Until',toDate],['time','Earliest',fromTime],['time','Latest',toTime]].map(([t,l,v])=>'<label>'+l+'<input type="'+t+'" name="'+l+'" value="'+v+'"></label>').join(''),'Apply filters')),
 clear(){filter='All';fromDate=toDate=fromTime=toTime=''},
 gpsPerm(){if(!navigator.geolocation)return toast('GPS unavailable');navigator.geolocation.getCurrentPosition(()=>{s.gps='Permission allowed';save();render()},()=>toast('Location unavailable · Simulation continues'),{timeout:5000})},
 async pushPerm(){if(!window.Notification)return toast('Notifications unavailable');s.push=await Notification.requestPermission()==='granted';if(!s.push)toast('Permission unavailable');save();render()},
 disable(){s.gps='Disabled';s.push=false;toast('Revoke browser permissions in device settings')},
 erase:()=>modal('Clear local history?',primary('wipe','Clear trips and messages','x')),
 wipe(){s.trips=[];s.notes=[];dialog.close()},
 logout(){if(s.accepted)return toast('Finish the active journey first');s.loggedOut=true;go('login')},
 demo(){switchDriver(seed)},
 endcall(){dialog.close();toast('Simulated call ended')}
}
document.onclick=e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(!a)return
 if(a.startsWith('fail-'))return failure(a.slice(5))
 if(['hospital','dispatcher','control'].includes(a))return modal({hospital:'Hospital',dispatcher:'Dispatcher',control:'Traffic control'}[a],row('phone','Simulated call','No real connection')+btn('endcall','End call','phone','red'))
 if(a.startsWith('filter'))filter=a.slice(6)
 else if(/^trip\d/.test(a)){detail=s.trips[+a.slice(4)];return go('detail')}
 else if(actions[a])actions[a]()
 else if(pages[a])return go(a)
 save()
 if(!dialog.open&&!['plus','minus','center','close','endcall'].includes(a))render()
}


function switchDriver(driver){
 if(driver===seed&&s.account)s=JSON.parse(localStorage.demoProfile)
 else if(driver!==seed){
 if(!s.account)localStorage.demoProfile=JSON.stringify(s)
 s=JSON.parse(localStorage['profile'+driver.id]||'null')||{...seed,...driver,hospital:driver.hospital||"SMS Hospital",account:driver.id,trips:[],notes:[],accepted:false,active:false,done:false,p:0,declined:false,online:true}
 }
 s.loggedOut=false;save();go(s.done?'done':s.active?'live':'home')
}
async function api(path,data,token=''){
 const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data)})
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
document.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,b=Object.fromEntries(new FormData(f)),submit=f.querySelector('button')
 submit.disabled=true;const label=submit.textContent;submit.textContent='Please wait…'
 try{
 if(f.id==='range'){fromDate=b.From;toDate=b.Until;fromTime=b.Earliest;toTime=b.Latest;return go('trips')}
 if(f.id==='signup'){const result=await api('register',{...b,role:'driver'});go('login');document.querySelector('#signin input[name=email]').value=b.email.trim();return toast(result.message)}
 if(f.id==='signin'){
 const {token}=await api('login',b)
 sessionStorage.gc=token
 location.assign('/console/')
 }
 if(f.id==='reset')location.assign('/console/#login')
 }catch(err){f.querySelector('p[role]').textContent=err.message}
 finally{submit.disabled=false;submit.textContent=label}
}
setInterval(()=>{
 if(page!=='live'||paused()||s.p>=8||dialog.open)return
 const prev=Math.floor(s.p)
 s.p=Math.min(8,Math.round((s.p+.05)*100)/100)
 if(Math.floor(s.p)!==prev)speak()
 const [x,y]=point(s.p)
 document.querySelector('#car').style.transform='translate('+x+'px,'+y+'px)'
 document.querySelector('#guide').innerHTML=guide();moveEta()
 position();save()
},1000)
render()
setTimeout(()=>go(s.loggedOut?'intro':s.done?'done':s.active?'live':'home'),1150)

