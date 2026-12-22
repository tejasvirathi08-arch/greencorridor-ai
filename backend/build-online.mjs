import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createInterface} from 'node:readline/promises'
import {pathToFileURL} from 'node:url'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r\n','\n')
export function build(url,key){
 url=url?.trim().replace(/\/$/,'')
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))throw Error('Check SUPABASE_URL in .env.local.')
 if(!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))throw Error('Use only an sb_publishable_ key from Settings > API Keys.')
 const graph=read('network.mjs')
 const shared=[read('catalog.mjs'),graph.slice(graph.indexOf('export const nodes'),graph.indexOf('export function conditions')),graph.slice(graph.indexOf('export function plan'),graph.indexOf('export function guidance'))].join('\n').replaceAll('export ','')
 const js=["'use strict'",'const project='+JSON.stringify(url)+', publicKey='+JSON.stringify(key),shared,read('../portal/interface.js'),read('../portal/hindi.js'),read('../portal/streets.js'),read('../portal/tracking.js'),read('../portal/alerts.js'),read('../portal/online.js'),read('../portal/resilience.js'),read('../portal/account.js'),read('../portal/features.js'),read('../portal/osm.js'),read('../portal/reports.js'),'installModelSearch();setupGoogle()'].join('\n')
 const hash=createHash('sha256').update(js).digest('base64')
 return read('../portal/online.html').replace('PROJECT_URL',url).replace('SOCKET_URL',url.replace('https:','wss:')).replace('ONLINE_THEME',read('../portal/online.css')+'\n'+read('../portal/adaptive.css')+'\n'+read('../portal/desktop.css')+'\n'+read('../portal/android.css')+'\n'+read('../portal/stitch.css')+'\n'+read('../portal/osm.css')).replace('SCRIPT_HASH',hash).replace('APP_SCRIPT',()=>js)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const rl=createInterface({input:process.stdin,output:process.stdout})
 try{
  const key=process.env.SUPABASE_PUBLISHABLE_KEY||(await rl.question('Paste the sb_publishable_ key only, then press Enter: ')).trim()
  const html=build(process.env.SUPABASE_URL,key)
  const dir=new URL('../dist/online/',import.meta.url)
  mkdirSync(dir,{recursive:true})
  writeFileSync(new URL('index.html',dir),html)
  writeFileSync(new URL('push.js',dir),read('../portal/push.js'))
  writeFileSync(new URL('map.html',dir),read('../portal/map.html'))
  console.log('Ready: dist/online/. Host only the online folder on HTTPS.')
 }catch(e){console.error(e.message);process.exitCode=1}finally{rl.close()}
}
