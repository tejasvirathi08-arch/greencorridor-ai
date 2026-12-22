import {nodes,ends,distance,plan} from './network.mjs'
import {junctions} from './catalog.mjs'

export const labels=[...junctions,'SMS gate','East 1','East 2','East 3']
export function exercise(closure, density, wait, gap, first){
 const roads=junctions.map((_,id)=>({density,mode:id===closure?'Roadblock':'Auto'}))
 const path=plan(0,8,roads)
 if(!path.length)return {blocked:true}
 const points=path.map(i=>nodes[i]).concat([ends[0]])
 const km=points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0)
 const signals=path.slice(1,-1)
 const drive=Math.round(km*67)
 const congestion=Math.round(signals.filter(i=>i<8).length*density*1.5)
 // One shared model junction. The second unit arrives gap seconds later.
 const conflict=signals.length>0 && gap<20
 const order=conflict?first:'A'
 const holdA=order==='B'?gap+20:0
 const holdB=conflict&&order==='A'?20-gap:0
 const normal=drive+congestion+signals.length*wait
 const priority=drive+congestion+holdA
 return {closure,density,wait,gap,order,conflict,holdA,holdB,drive,congestion,normal,priority,
  delta:normal-priority,km:+km.toFixed(2),signals:signals.map(i=>labels[i]),path:path.map(i=>labels[i])}
}
export function scenario(url){
 const p=new URL(url,'http://localhost').searchParams
 if(['closure','density','wait','gap'].some(k=>! /^-?\d+$/.test(p.get(k))))return null
 const [closure,density,wait,gap]=['closure','density','wait','gap'].map(k=>Number(p.get(k)))
 const first=p.get('first')
 if(![closure,density,wait,gap].every(Number.isInteger)||closure< -1||closure===0||closure>7||
 density<0||density>100||wait<0||wait>90||gap<0||gap>60||!['A','B'].includes(first))return null
 return exercise(closure,density,wait,gap,first)
}
