import {choice} from './validation.mjs'

export function simulate(b){
 const speed=choice(b.speed,[30,40,50,56,60,70])
 const wait=choice(b.density,[200,400,600])
 const scenario=choice(b.scenario,['Normal','Heavy traffic','Multi-ambulance','GPS failure','Diversion'])
 const base=Math.round(8200*3.6/speed)+23
 const normal=base+(scenario==='Heavy traffic'?600:wait)
 const corridor=base+({'GPS failure':Math.round((normal-base)/2),'Diversion':120,'Multi-ambulance':18}[scenario]||0)
 return {scenario,speed,normal,corridor,saved:normal-corridor}
}
