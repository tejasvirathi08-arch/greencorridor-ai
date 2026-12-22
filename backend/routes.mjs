import {capacity,signal,milestone,manage,recover} from './operations.mjs'
import {assign,track,requestHelp} from './citizen.mjs'
import {appendSeals,verify} from './integrity.mjs'
import {db} from './database.mjs'
import {check} from './validation.mjs'
import {demos,register,login,authenticate,logout} from './auth.mjs'
import {settings,markRead,review} from './accounts.mjs'
import {dispatch} from './dispatch.mjs'
import {updateTrip} from './trips.mjs'
import {simulate} from './simulation.mjs'
import {dashboard} from './dashboard.mjs'

function route(path,body,token){
 const now=Date.now()
 switch(path){
  case '/request': return requestHelp(body,now)
  case '/track': return track(body,now)
  case '/recover': return recover(body,now)
  case '/demo': return demos()
  case '/register': return register(body)
  case '/login': return login(body,now)
 }

 const context=authenticate(token,now)
 switch(path){
  case '/assign': return assign(body,context)
  case '/audit': context.allow('admin');return verify()
  case '/capacity': return capacity(body,context)
  case '/density': return signal({...body,mode:'Auto'},context,true)
  case '/signal': return signal(body,context)
  case '/milestone': return milestone(body,context)
  case '/manage': return manage(body,context)
  case '/logout': return logout(token)
  case '/settings': return settings(body,context)
  case '/read': return markRead(context)
  case '/review': return review(body,context)
  case '/dispatch': return dispatch(body,context)
  case '/trip': return updateTrip(body,context)
  case '/lab': return simulate(body)
  case '/state': return dashboard(context)
  default: check(false,'Unknown route',404)
 }
}

export function api(path,body,token=''){
 db.exec('BEGIN IMMEDIATE')
 try{
  appendSeals()
  const result=route(path,body,token)
  appendSeals()
  db.exec('COMMIT')
  return result
 }catch(error){
  if(db.isTransaction)db.exec('ROLLBACK')
  throw error
 }
}
