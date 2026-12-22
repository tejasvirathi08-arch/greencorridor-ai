import assert from 'node:assert/strict'
process.env.DB=':memory:'
const {plan}=await import('../backend/network.mjs')
const {run,db}=await import('../backend/database.mjs')
const {predict}=await import('../backend/forecast.mjs')
let reachable=0,unreachable=0
for(let start=0;start<8;start++){
 for(const goal of [8,1,5]){
  for(let blocked=0;blocked<8;blocked++){
   if(blocked===start)continue
   const roads=Array.from({length:8},(_,id)=>({mode:id===blocked?'Failure':'Auto',density:0}))
   const path=plan(start,goal,roads)
   if(!path.length){unreachable++;continue}
   assert.equal(path[0],start);assert.equal(path.at(-1),goal)
   assert(!path.includes(blocked))
   reachable++
  }
 }
}
console.log({reachable,unreachable})
for(const [label,fn] of Object.entries({constant:i=>45,ramp:i=>20+i,oscillation:i=>Math.round(55+25*Math.sin(i/4))})){
 run('DELETE FROM observations')
 let model=0,baseline=0
 for(let i=0;i<60;i++){
  run('INSERT INTO observations(junction,stamp,density) VALUES(?,?,?)',0,i*60000,fn(i))
  if(i<9)continue
  const actual=fn(i+5)
  baseline+=Math.abs(fn(i)-actual)
  model+=Math.abs(predict(0,i*60000)-actual)
 }
 console.log(label,model/51,baseline/51)
}
db.close()
