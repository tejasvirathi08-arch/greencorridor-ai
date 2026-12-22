import {predict} from './forecast.mjs'
import {all} from './database.mjs'

import {junctions} from './catalog.mjs'
export function pickupIndex(pickup){
 return Math.max(0,junctions.findIndex(name=>pickup.toLowerCase().startsWith(name.toLowerCase())))
}

// Approximate training coordinates
export const nodes=[[26.850,75.797],[26.858,75.798],[26.867,75.799],[26.876,75.800],[26.885,75.801],[26.894,75.803],[26.900,75.808],[26.906,75.810],[26.912,75.813],[26.868,75.817],[26.888,75.819],[26.905,75.822]]
export const ends=[[26.913,75.813],[26.856,75.806],[26.895,75.795]]
export const distance=(a,b)=>Math.hypot((a[0]-b[0])*111,(a[1]-b[1])*99)
export function conditions(now){
 const rows=all('SELECT * FROM junctions')
 return nodes.slice(0,8).map((_,id)=>{
  const r=rows.find(x=>x.id===id)
  return {...(r&&now-r.updated<900000?r:{id,mode:'Auto',density:0}),forecast:predict(id,now)}
 })
}

export function plan(start,goal,roads,impactWeight=0){
 const cost=nodes.map(()=>Infinity),prev=[],open=new Set(nodes.keys())
 cost[start]=0
 const edges=[[0,9],[1,9],[2,9],[9,10],[10,11],[11,8],[10,5],[11,7],[9,3],[10,6]]
 for(let i=0;i<8;i++)edges.push([i,i+1])
 while(open.size){
  const u=[...open].reduce((a,b)=>cost[a]<=cost[b]?a:b)
  if(!isFinite(cost[u])||u===goal)break
  open.delete(u)
  for(const [a,b] of edges){
   const v=a===u?b:b===u?a:-1
   if(!open.has(v))continue
   const road=roads[v]
   if(['Accident','Roadblock','Failure'].includes(road?.mode))continue
   const d=cost[u]+distance(nodes[u],nodes[v])*67+Math.max(road?.density||0,road?.forecast||0)*1.5+(road?.mode==='Hold'?180:0)+impactWeight*(road?.density||0)
   if(d<cost[v]){cost[v]=d;prev[v]=u}
  }
 }
 if(!isFinite(cost[goal]))return []
 const path=[goal]
 while(path[0]!==start)path.unshift(prev[path[0]])
 return path
}

export function guidance(t,roads,dest,scale){
 const path=plan(pickupIndex(t.pickup),[8,1,5][dest],roads)
 const step=Math.min(path.length-1,Math.floor(t.progress*path.length))
 const points=path.map(i=>nodes[i]).concat([ends[dest]])
 const origin=points[step],target=points[step+1]
 const ratio=t.progress===1?1:t.progress*path.length-step
 const position=origin?.map((x,i)=>x+(target[i]-x)*ratio)
 const fix=t.fix&&!t.stale?[t.lat,t.lon]:null
 const remaining=position?[position,...points.slice(step+1)]:[]
 const km=remaining.slice(1).reduce((s,p,i)=>s+distance(p,remaining[i]),0)
 const delays=path.slice(step).reduce((s,i)=>s+(roads[i]?.density||0),0)
 const eta=Math.ceil(km*scale+delays*.4)
 const source=fix||position
 const near=source?nodes.slice(0,8).map((p,i)=>({i,d:distance(source,p)})).filter(x=>x.d<=.5).sort((a,b)=>a.d-b.d)[0]?.i??-1:-1
 const direction=position?['North','Northeast','East','Southeast','South','Southwest','West','Northwest'][(Math.round(Math.atan2(target[1]-position[1],target[0]-position[0])*4/Math.PI)+8)%8]:''
 const directions=path.slice(step).map((id,j)=>{
  const i=step+j
  const from=points[i],to=points[i+1],before=points[i-1]
  const bearing=(a,b)=>Math.atan2((b[1]-a[1])*99,(b[0]-a[0])*111)*180/Math.PI
  const delta=before?(bearing(from,to)-bearing(before,from)+540)%360-180:0
  const turn=Math.abs(delta)<25?'Continue':delta<0?'Turn left':'Turn right'
  return {id,turn,km:distance(from,to).toFixed(1)}
 })
 const closed=roads.flatMap((r,i)=>['Accident','Roadblock','Failure'].includes(r?.mode)?[junctions[i]]:[])
 const reason=!path.length?'No route available with current restrictions.':'Lowest weighted cost from pickup using distance, traffic forecasts and holds.'+(closed.length?' Closed to entry: '+closed.join(', ')+'.':'')
 return {reason,directions,points,position,near,km,eta,saved:Math.round(delays*.6+Math.max(0,path.length-step-1)*23),direction,via:path[step+1],at:path[step],blocked:!path.length}
}
