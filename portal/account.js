async function pkcePair(){
 const encode=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 const verifier=encode(crypto.getRandomValues(new Uint8Array(32)))
 const challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
 return {verifier,challenge}
}
byId('profile').onsubmit=e=>{
 e.preventDefault()
 const field=byId('displayName'),name=field.value.trim()
 const status=byId('profileStatus')
 if(!name||name.length>60){status.textContent='Enter a name of up to 60 characters.';return}
 status.textContent=''
 return perform(async turn=>{
  await post('/auth/v1/user',{data:{display_name:name}},token,'PUT')
  if(turn!==generation)return
  field.value=savedName=name
  if(activeRole)showAccountStatus(activeRole)
  status.textContent='Display name saved.'
  notice.textContent=''
 },false,'Saving display name...')
}
const recoveryKey='gc.recovery.pkce'
let recoveryToken=''
byId('forgot').onclick=()=>{
 const input=byId('auth').elements.email
 if(!input.reportValidity())return
 const email=input.value.trim()
 return perform(async()=>{
  const {verifier,challenge}=await pkcePair()
  const pending=JSON.stringify({verifier,expires:Date.now()+3600000})
  let previous
  try{
   previous=localStorage.getItem(recoveryKey)
   localStorage.setItem(recoveryKey,pending)
  }
  catch{notice.textContent='Allow site storage to request a reset link.';return}
  const redirect=encodeURIComponent(location.origin+'/?reset=1')
  try{
   await post('/auth/v1/recover?redirect_to='+redirect,{email,code_challenge:challenge,code_challenge_method:'s256'})
  }catch(error){
   if(error.status && localStorage.getItem(recoveryKey)===pending){
    if(previous)localStorage.setItem(recoveryKey,previous)
    else localStorage.removeItem(recoveryKey)
   }
   throw error
  }
  notice.textContent='If this email is registered, open the latest reset link in this browser. For Google accounts, use Continue with Google.'
 },false,'Requesting a reset link...')
}
function resetMode(access=''){
 recoveryToken=access
 byId('resetPassword').reset()
 byId('resetPassword').hidden=!access
 for(const id of ['auth','googleLogin','forgot','signupHelp'])byId(id).hidden=!!access
 byId('loginTitle').textContent=access?'Choose a new password':'Join your training group'
}
async function recoverCallback(code,failed){
 let saved
 try{saved=JSON.parse(localStorage.getItem(recoveryKey))}catch{}
 if(saved && !(saved.expires>Date.now()))localStorage.removeItem(recoveryKey)
 if(failed||!code||!saved?.verifier||!(saved.expires>Date.now())){
  notice.textContent='Request a fresh reset link and open it in the same browser.'
  return
 }
 await perform(async()=>{
  const result=await post('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:saved.verifier})
  if(!result?.access_token){notice.textContent='Request a new reset link.';return}
  if(localStorage.getItem(recoveryKey)===JSON.stringify(saved))localStorage.removeItem(recoveryKey)
  resetMode(result.access_token)
  notice.textContent='Use at least 10 characters.'
  byId('newPassword').focus()
 },false,'Checking reset link...')
}
function finishReset(message){
 const access=recoveryToken
 resetMode()
 if(access)post('/auth/v1/logout?scope=local',{},access).catch(()=>{})
 notice.textContent=message
}
byId('cancelReset').onclick=()=>{if(!busy)finishReset('Password reset cancelled.')}
byId('resetPassword').onsubmit=e=>{
 e.preventDefault()
 const password=byId('newPassword').value
 if(!recoveryToken)return
 if(password.length<10||password!==byId('repeatPassword').value){
  notice.textContent='Enter matching passwords of at least 10 characters.'
  return
 }
 return perform(async()=>{
  await post('/auth/v1/user',{password},recoveryToken,'PUT')
  finishReset('Password updated. Sign in with your new password.')
 },false,'Updating password...')
}
