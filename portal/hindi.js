// Translate visible labels only. Identifiers, field values, emails and place names stay intact.
const labelsHi={
 'My journey':'मेरी यात्रा','Driver console':'चालक पैनल','Hospital dispatch':'अस्पताल डिस्पैच','Traffic control':'यातायात नियंत्रण','Command centre':'कमांड सेंटर','Control centre':'नियंत्रण केंद्र',
 'Home':'होम','Journey':'यात्रा','Route':'मार्ग','Roads':'सड़कें','Queue':'कतार','Capacity':'क्षमता','Junctions':'चौराहे','Trips':'यात्राएँ','Overview':'सारांश','Network':'नेटवर्क','Members':'सदस्य','History':'इतिहास','Account':'खाता','Activity':'सूचनाएँ',
 'New practice request':'नया अभ्यास अनुरोध','Send request':'अनुरोध भेजें','Cancel request':'अनुरोध रद्द करें','Pickup':'पिकअप स्थान','Exercise':'अभ्यास','Priority · 5 highest':'प्राथमिकता · 5 सबसे अधिक','Priority':'प्राथमिकता',
 'Cardiac':'हृदय संबंधी','Road trauma':'सड़क दुर्घटना','Stroke':'स्ट्रोक','Other':'अन्य',
 'Journey map':'यात्रा का नक्शा','Simulated · No GPS':'अभ्यास · GPS नहीं','Follow trip':'यात्रा चुनें','Show full route':'पूरा मार्ग दिखाएँ','Follow vehicle':'वाहन देखें','Model route':'अभ्यास मार्ग','No available path':'मार्ग उपलब्ध नहीं है','Waiting for driver':'चालक की प्रतीक्षा','km left':'किमी शेष','Route unavailable under current restrictions.':'मौजूदा प्रतिबंधों में मार्ग उपलब्ध नहीं है।',
 'Lowest weighted cost from pickup using distance, density and holds. Closed entries are excluded.':'मार्ग दूरी, यातायात घनत्व और रुकावटों पर आधारित है। बंद रास्ते शामिल नहीं हैं।',
 'Active trips':'सक्रिय यात्राएँ','Free drivers':'उपलब्ध चालक','Pending approval':'मंज़ूरी बाकी','Received in view':'प्राप्त मामले','In corridor':'कॉरिडोर में','On hold':'रुके हुए','Closed entries':'बंद रास्ते','Exercise mix':'अभ्यास का वितरण',
 'Waiting':'प्रतीक्षा','Handover':'हस्तांतरण','No active trips in this view.':'कोई सक्रिय यात्रा नहीं है।','Waiting for an assignment':'यात्रा मिलने की प्रतीक्षा','No available approved driver in this view.':'कोई स्वीकृत चालक उपलब्ध नहीं है।',
 'Driver':'चालक','Destination':'गंतव्य','Assign ambulance':'एम्बुलेंस सौंपें','Accept trip':'यात्रा स्वीकारें','Request corridor':'कॉरिडोर माँगें','Mark arrival':'आगमन दर्ज करें','Hand over':'सौंपें','Confirm preparation':'तैयारी की पुष्टि करें','Confirm receipt':'प्राप्ति की पुष्टि करें','Hospital prepared':'अस्पताल तैयार','Rate handover':'रेटिंग दें','Rating out of five':'पाँच में से अंक',
 'Update capacity':'क्षमता बदलें','Update beds':'बेड अपडेट करें','Available beds':'उपलब्ध बेड','Hospital':'अस्पताल','Hospital capacity':'अस्पताल की क्षमता','Road conditions':'सड़क की स्थिति','No active changes':'कोई सक्रिय बदलाव नहीं','No capacity reports':'क्षमता की जानकारी नहीं','Changes expire after 15 minutes':'बदलाव 15 मिनट तक मान्य हैं',
 'Apply change':'बदलाव लागू करें','Condition':'स्थिति','Junction controls':'चौराहा नियंत्रण','Junction':'चौराहा','Density 0–100':'घनत्व 0–100','Auto':'स्वचालित','Roadblock':'रास्ता बंद','Hold':'रोकें','Accident':'दुर्घटना','Failure':'खराबी',
 'Roll call':'उपस्थिति','Check-ins within 15 minutes':'पिछले 15 मिनट की उपस्थिति','Team drill':'टीम अभ्यास','Check in as':'उपस्थिति दर्ज करें ·','Choose role':'भूमिका चुनें','Approve or change':'स्वीकृत करें या बदलें','Apply role':'भूमिका लागू करें','Group access':'समूह प्रवेश','Latest actions':'हाल की गतिविधियाँ','Recent history':'हाल का इतिहास','No completed trips':'कोई पूर्ण यात्रा नहीं',
 'Waiting for approval':'स्वीकृति की प्रतीक्षा','Ask your group administrator to approve your email. This page checks automatically.':'अपने व्यवस्थापक से ईमेल स्वीकृत कराएँ। यह पेज अपने आप अपडेट होता है।','Access disabled':'प्रवेश बंद है','Contact your instructor.':'अपने प्रशिक्षक से संपर्क करें।',
 'Sign out':'साइन आउट','Sign in':'साइन इन','Email':'ईमेल','Password':'पासवर्ड','Refresh':'रीफ़्रेश','Sound off':'ध्वनि बंद','Sound on':'ध्वनि चालू','Live updates':'लाइव अपडेट','Checking every 5 seconds':'हर 5 सेकंड में जाँच','Updates will appear here.':'सूचनाएँ यहाँ दिखेंगी।','Saved to the shared workspace.':'बदलाव सहेजा गया।','Connecting…':'कनेक्ट हो रहा है…',
 'admin':'व्यवस्थापक','citizen':'नागरिक','driver':'चालक','hospital':'अस्पताल','traffic':'यातायात','command':'कमांड','pending':'लंबित','disabled':'निष्क्रिय',
 'waiting':'प्रतीक्षा','assigned':'सौंपा गया','accepted':'स्वीकृत','corridor':'कॉरिडोर','arrived':'पहुँच गए','handover':'हस्तांतरण','received':'प्राप्त','cancelled':'रद्द'
}
function translateLabel(text){
 const parts=text.split(' · ')
 if(parts.some(part=>part.includes('@')))return text
 if(!text.trim())return text
 if(Object.hasOwn(labelsHi,text.trim()))return text.replace(text.trim(),labelsHi[text.trim()])
 return parts.map(part=>{
  const key=part.trim()
  if(!key)return part
  if(Object.hasOwn(labelsHi,key))return part.replace(key,labelsHi[key])
  if(key.startsWith('Check in as '))return labelsHi['Check in as']+' '+(labelsHi[key.slice(12)]||key.slice(12))
  return part.replace(/(\d+) km left/,'$1 किमी शेष').replace('/6 roles','/6 भूमिकाएँ')
 }).join(' · ')
}
function installLanguage(){
 const originals=new WeakMap()
 let hindi=preference('gcLanguage')==='hi'
 const button=byId('language')
 const observer=new MutationObserver(records=>{
  if(!hindi)return
  for(const change of records)for(const node of change.addedNodes)translate(node)
 })
 function translate(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest('script,style,svg,#language,.identity'))return
   if(!originals.has(node))originals.set(node,node.data)
   const original=originals.get(node)
   node.data=hindi?translateLabel(original):original
  }else for(const child of node.childNodes)translate(child)
 }
 function apply(){
  observer.disconnect()
  document.documentElement.lang=hindi?'hi':'en'
  button.textContent=hindi?'English':'हिन्दी'
  translate(document.body)
  observer.observe(document.body,{childList:true,subtree:true})
 }
 button.onclick=()=>{hindi=!hindi;preference('gcLanguage',hindi?'hi':'en');apply()}
 apply()
}
