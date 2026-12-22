import {all} from './database.mjs'

// Fit a local linear trend and cap extrapolation at 20 percentage points.
export function predict(id,now){
 const samples=all('SELECT stamp,density FROM observations WHERE junction=? AND stamp>=? ORDER BY id DESC LIMIT 30',id,now-3600000)
 if(samples.length<3||samples[0].stamp-samples.at(-1).stamp<60000||now-samples[0].stamp>900000)return null
 const x0=samples.reduce((n,s)=>n+s.stamp,0)/samples.length
 const y0=samples.reduce((n,s)=>n+s.density,0)/samples.length
 let xy=0,xx=0,yy=0
 for(const s of samples){
  xy+=(s.stamp-x0)*(s.density-y0)
  xx+=(s.stamp-x0)**2
  yy+=(s.density-y0)**2
 }
 // Keep the latest reading when a line explains little of the recent variation.
 if(!xx||!yy||xy*xy/(xx*yy)<.85)return samples[0].density
 const trend=xy/xx*(now+300000-x0)
 return Math.round(Math.min(100,Math.max(0,y0+Math.min(20,Math.max(-20,trend)))))
}
