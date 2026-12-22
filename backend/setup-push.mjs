import {generateKeyPairSync,randomBytes} from 'node:crypto'
import {mkdirSync,writeFileSync} from 'node:fs'
const contact=process.argv[2]
if(!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))throw Error('Provide a mailto address for the push service operator.')
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const {x,y,d}=privateKey.export({format:'jwk'})
const publicKey=Buffer.concat([Buffer.of(4),Buffer.from(x,'base64url'),Buffer.from(y,'base64url')]).toString('base64url')
const secret=randomBytes(32).toString('hex')
mkdirSync('private-backups',{recursive:true})
writeFileSync('private-backups/.env.push',[
 'VAPID_PUBLIC_KEY='+publicKey,'VAPID_PRIVATE_KEY='+d,'VAPID_CONTACT='+contact,
 'TRAINING_WEBHOOK_SECRET='+secret,''
].join('\n'),{flag:'wx',mode:0o600})
console.log('Private settings saved locally. Run this public-key statement in Supabase SQL Editor.')
console.log("insert into public.gc_push_config(singleton,public_key) values(true,'"+publicKey+"') on conflict(singleton) do update set public_key=excluded.public_key;")
