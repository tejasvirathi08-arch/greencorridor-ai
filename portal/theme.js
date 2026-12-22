(()=>{
 const html=document.documentElement
 const words={
 'Citizen':'नागरिक','Citizen assistance':'नागरिक सहायता','Command centre':'नियंत्रण केंद्र','Central command centre':'केंद्रीय नियंत्रण केंद्र','Team access':'टीम लॉगिन','Street tiles':'सड़क मानचित्र','Fullscreen':'पूर्ण स्क्रीन','Verify audit':'रिकॉर्ड जाँचें','Manage operations':'संचालन प्रबंधन','Administrator access':'प्रशासक लॉगिन','Enter command demo':'नियंत्रण डेमो खोलें','Request a practice ambulance':'अभ्यास एम्बुलेंस बुलाएँ','This simulator cannot dispatch emergency services.':'यह सिम्युलेटर वास्तविक आपातकालीन सेवा नहीं भेज सकता।','Pickup junction':'पिकअप चौराहा','Scenario':'परिदृश्य','Exercise priority · 5 highest':'अभ्यास प्राथमिकता · 5 सर्वोच्च','Attach GPS':'जीपीएस जोड़ें','Save draft':'ड्राफ़्ट सहेजें','Send practice request':'अभ्यास अनुरोध भेजें','Practice only · No emergency call will be placed.':'केवल अभ्यास · कोई आपातकालीन कॉल नहीं की जाएगी।','New request':'नया अनुरोध','Cancel request':'अनुरोध रद्द करें','Locate vehicle':'वाहन खोजें','Waiting':'प्रतीक्षा','Dispatch queue':'अनुरोध सूची','Requests waiting':'प्रतीक्षारत अनुरोध','Active trips':'सक्रिय यात्राएँ','Arrivals today':'आज पहुँचे','Drivers offline':'ऑफ़लाइन चालक','Signal failures':'सिग्नल खराबी','Feedback':'प्रतिक्रिया','Vehicles':'वाहन','Hospital capacity':'अस्पताल क्षमता','Fleet presence':'वाहन स्थिति','Activity':'गतिविधि','Assign ambulance':'एम्बुलेंस चुनें','Receiving site':'गंतव्य अस्पताल','Dispatch team':'प्रेषण टीम','Available unit':'उपलब्ध वाहन','Sign in':'लॉग इन','Register':'पंजीकरण','Create account':'खाता बनाएँ','Sign in or try a role':'लॉग इन या डेमो','Try a demo role':'डेमो भूमिका चुनें','Role':'भूमिका','Full name or hospital':'नाम या अस्पताल','Vehicle number or organisation ID':'वाहन नंबर या संस्था आईडी','Login ID (username, number or email)':'लॉगिन आईडी (नाम, नंबर या ईमेल)','Password · 10+ characters':'पासवर्ड · कम से कम 10 अक्षर','Hospital dispatch':'अस्पताल प्रेषण','Ambulance driver':'एम्बुलेंस चालक','Traffic control':'यातायात नियंत्रण','Administrator':'प्रशासक','Dashboard':'डैशबोर्ड','Simulation':'सिमुलेशन','Settings':'सेटिंग्स','Log out':'लॉग आउट','New dispatch':'नया प्रेषण','Pickup location':'पिकअप स्थान','Destination':'गंतव्य','Available ambulance':'उपलब्ध एम्बुलेंस','Category':'श्रेणी','Severity · 5 highest':'गंभीरता · 5 सर्वोच्च','Request green corridor':'ग्रीन कॉरिडोर अनुरोध','Accept journey':'यात्रा स्वीकारें','Mark arrival':'आगमन दर्ज करें','Share GPS':'जीपीएस साझा करें','Stop sharing':'साझा करना बंद करें','Cancel trip':'यात्रा रद्द करें','Update availability':'उपलब्धता बदलें','Hospital':'अस्पताल','Free beds':'खाली बेड','Free ICU beds':'खाली आईसीयू बेड','Emergency services':'आपातकालीन सेवाएँ','Publish availability':'उपलब्धता प्रकाशित करें','Junction control':'चौराहा नियंत्रण','Junction':'चौराहा','Simulated condition':'सिम्युलेटेड स्थिति','Congestion (%)':'भीड़ (%)','Apply for 15 min':'15 मिनट के लिए लागू करें','Trip history':'यात्रा इतिहास','Fleet':'वाहन','Latest updates':'नए अपडेट','Receiving hospitals':'गंतव्य अस्पताल','Fit vehicles':'सभी वाहन दिखाएँ','Export CSV':'सीएसवी सहेजें','Print / PDF':'प्रिंट / पीडीएफ','Prepare':'तैयारी','Handover':'हस्तांतरण','Received':'प्राप्त','Breakdown':'वाहन खराबी','Corridor request':'कॉरिडोर अनुरोध','Offline practice below':'नीचे ऑफलाइन अभ्यास','Live dispatch · Sign in':'लाइव प्रेषण · लॉग इन','Join shared driver demo':'साझा चालक डेमो','Ready for practice':'अभ्यास के लिए तैयार','JAIPUR / TRAINING ONLY':'जयपुर / केवल प्रशिक्षण','Street preview':'सड़क मार्ग देखें','Hospital queue':'अस्पताल अनुरोध','Clearer roads for every ambulance.':'हर एम्बुलेंस के लिए सुगम मार्ग।'
 }
 Object.assign(words,{
 'Training only':'केवल प्रशिक्षण','Activate':'सक्रिय करें','Suspend':'निलंबित करें','Recovery code':'रिकवरी कोड','Out of service':'सेवा से बाहर','Return to fleet':'बेड़े में लौटाएँ','Approve':'स्वीकार','Decline':'अस्वीकार','Save preferences':'सेटिंग्स सहेजें','Settings':'सेटिंग्स','Text size':'अक्षर आकार','Navigation labels and voice':'नेविगेशन और आवाज़','Only show priority alerts':'सिर्फ प्राथमिकता अलर्ट','Restore normal traffic':'सामान्य यातायात बहाल करें','Resume simulation':'सिमुलेशन जारी रखें','Traffic control':'यातायात नियंत्रण','Total beds (for occupancy)':'कुल बेड','Fit vehicles':'सभी वाहन दिखाएँ','Assign selected ambulance':'चयनित एम्बुलेंस भेजें','Arrival performance':'आगमन प्रदर्शन','Notifications':'सूचनाएँ','Mark all read':'सभी पढ़े गए','Audit log':'गतिविधि रिकॉर्ड','Available':'उपलब्ध','Assigned':'नियुक्त','Start simulation':'सिमुलेशन शुरू करें','Reset':'रीसेट','Normal':'सामान्य','Heavy traffic':'भारी यातायात','Failure':'विफलता','Hold':'रोकें','Green':'हरा','Auto':'स्वचालित','Roadblock':'मार्ग अवरुद्ध','Accident':'दुर्घटना','Other':'अन्य','Cardiac':'हृदय','Road trauma':'सड़क दुर्घटना','Stroke':'स्ट्रोक','REQUESTED':'अनुरोध भेजा गया','WAITING':'प्रतीक्षा','ARRIVED':'पहुँच गई','CANCELLED':'रद्द','EN ROUTE':'रास्ते में','Change password':'पासवर्ड बदलें','Login ID':'लॉगिन आईडी','New password':'नया पासवर्ड','Reset password with an administrator code':'व्यवस्थापक कोड से पासवर्ड रीसेट करें','Feedback':'प्रतिक्रिया','Rate this exercise':'अभ्यास का मूल्यांकन','Optional GPS is shared with local dispatchers and the assigned driver.':'वैकल्पिक जीपीएस स्थानीय डिस्पैचर और नियुक्त चालक के साथ साझा होगा।','Congestion · 5 min forecast':'भीड़ · पाँच मिनट का पूर्वानुमान','Sign in to monitor':'निगरानी के लिए लॉग इन करें','Standing by':'प्रतीक्षारत','Incoming requests will appear here.':'नए अनुरोध यहाँ दिखाई देंगे।','Priority × 10 + waiting minutes (up to 9). Training scenarios only.':'प्राथमिकता × 10 + प्रतीक्षा के मिनट (अधिकतम 9)। केवल प्रशिक्षण।','Online':'ऑनलाइन','Offline':'ऑफ़लाइन','Free':'खाली','Learning':'सीख रहा है','Save draft':'ड्राफ़्ट सहेजें','Remove GPS':'जीपीएस हटाएँ'
 })
 Object.assign(words,{'All roles':'सभी भूमिकाएँ','Choose a role':'भूमिका चुनें','Staff sign in':'स्टाफ़ लॉगिन','Run the exercise':'अभ्यास चलाएँ','Install app':'ऐप इंस्टॉल करें','Offline driver practice':'ऑफ़लाइन चालक अभ्यास'})
 const bar=document.createElement('div')
 bar.id='preferences'
 bar.innerHTML='<a href="/hub/" class="gc-home"><b aria-hidden="true">✚</b> GreenCorridor AI</a><a href="/hub/">All roles</a><div class="gc-options"><button id="locale"></button><button id="night"></button><button id="sound"></button></div>'
 if(location.hash==='#android')sessionStorage.gcAndroid='1'
 if(sessionStorage.gcAndroid)html.dataset.phone='true'
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 document.body.prepend(bar)
 const warning=document.createElement('div')
 warning.id='connection';warning.hidden=true;bar.after(warning)
 const hi=localStorage.gcLang==='hi'
 html.lang=hi?'hi':'en'
 const locale=bar.querySelector('#locale'),night=bar.querySelector('#night'),sound=bar.querySelector('#sound')
 locale.textContent=hi?'English':'हिन्दी'
 locale.onclick=()=>{localStorage.gcLang=hi?'en':'hi';location.reload()}
 function apply(){
  html.toggleAttribute('data-night',localStorage.gcNight==='1')
  night.textContent=html.hasAttribute('data-night')?(hi?'उजाला':'Light'):(hi?'अँधेरा':'Dark')
 }
 apply()
 night.onclick=()=>{localStorage.gcNight=localStorage.gcNight==='1'?'0':'1';apply()}
 let audio
 sound.textContent=hi?'ध्वनि चालू करें':'Enable sound'
 window.gcChime=()=>{
  if(!audio)return
  const osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.value=680;gain.gain.value=.06;osc.connect(gain);gain.connect(audio.destination)
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.35)
  osc.start();osc.stop(audio.currentTime+.4)
 }
 sound.onclick=()=>{
  if(audio){audio.close();audio=null}
  else{audio=new AudioContext();window.gcChime()}
  sound.textContent=audio?(hi?'ध्वनि बंद करें':'Mute'):(hi?'ध्वनि चालू करें':'Enable sound')
 }
 function translate(root){
  if(root.nodeType===3){
   const key=root.data.trim()
   if(root.parentElement?.closest('script,style,.leaflet-container'))return
   const choice=root.parentElement?.closest('option')
   if(choice&&!choice.hasAttribute('value'))choice.value=key
   if(Object.hasOwn(words,key))root.data=root.data.replace(key,words[key])
   else if(key.includes(' · '))root.data=root.data.split(' · ').map(piece=>Object.hasOwn(words,piece.trim())?piece.replace(piece.trim(),words[piece.trim()]):piece).join(' · ')
  }else for(const node of root.childNodes)translate(node)
 }
 if(hi){
  translate(document.body)
  new MutationObserver(list=>list.forEach(m=>m.addedNodes.forEach(translate))).observe(document.body,{subtree:true,childList:true})
 }
 window.gcOffline=lost=>{
  warning.hidden=!lost
  warning.textContent=hi?'ऑफ़लाइन · पुराना डेटा · अनुरोध नहीं भेजे गए':'Offline · displayed data may be stale. Unsent requests stay on this device.'
 }
 window.addEventListener('offline',()=>window.gcOffline(true))
 window.addEventListener('online',()=>window.gcOffline(false))
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
})()
