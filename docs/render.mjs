import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const dir=mkdtempSync(join(tmpdir(),'corridor-demo-'))
const str=s=>Buffer.from(s,'ascii')
const words=(...values)=>{const b=Buffer.alloc(values.length*4);values.forEach((v,i)=>b.writeUInt32LE(v,i*4));return b}
const chunk=(id,...parts)=>{
 const data=Buffer.concat(parts)
 return Buffer.concat([str(id),words(data.length),data,Buffer.alloc(data.length%2)])
}
try{
 execFileSync('powershell.exe',['-NoProfile','-Command',readFileSync('docs/frames.ps1','utf8').replace('param([string]$Output)','$Output=$env:GC_FRAMES')],{env:{...process.env,GC_FRAMES:dir},windowsHide:true,stdio:'inherit'})
 const frames=Array.from({length:240},(_,i)=>chunk('00dc',readFileSync(join(dir,String(i).padStart(3,'0')+'.jpg'))))
 const max=Math.max(...frames.map(b=>b.length))
 const avih=chunk('avih',words(100000,max*10,0,16,240,0,1,max,960,540,0,0,0,0))
 const strh=chunk('strh',str('vidsMJPG'),words(0,0,0,1,10,0,240,max,0xffffffff,0,0,960+540*65536))
 const strf=chunk('strf',words(40,960,540,1+24*65536),str('MJPG'),words(960*540*3,0,0,0,0))
 const header=chunk('LIST',str('hdrl'),avih,chunk('LIST',str('strl'),strh,strf))
 let offset=4
 const index=frames.map(f=>{const record=Buffer.concat([str('00dc'),words(16,offset,f.readUInt32LE(4))]);offset+=f.length;return record})
 const avi=chunk('RIFF',str('AVI '),header,chunk('LIST',str('movi'),...frames),chunk('idx1',...index))
 writeFileSync('docs/walkthrough.avi',avi)
 console.log(avi.length,'bytes, 240 frames at 10 fps')
}finally{rmSync(dir,{recursive:true})}
