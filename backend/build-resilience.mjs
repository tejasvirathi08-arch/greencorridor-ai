import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const graph=read('network.mjs')
const model=[read('catalog.mjs'),graph.slice(graph.indexOf('export const nodes'),graph.indexOf('export function conditions')),graph.slice(graph.indexOf('export function plan'),graph.indexOf('export function guidance'))].join('\n').replaceAll('export ','')
const demo=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GreenCorridor AI | Jaipur resilience lab</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eef4f2;color:#123439;font:16px/1.5 system-ui,sans-serif}
main,header{max-width:880px;margin:auto;padding:0 5%}header{padding-top:2rem;color:#086653;font-weight:700}
h1{font-size:clamp(1.8rem,5vw,3rem);letter-spacing:-.04em;line-height:1.1}label,select{display:block;width:100%}
select{padding:.7rem;border:1px solid #b1ccc4;background:white;border-radius:.6rem;font:inherit;color:inherit;margin:.4rem 0 1rem}
label,small{font-size:.85rem;font-weight:600}small{color:#456365}
.waits{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:.75rem}
article,details,[aria-live]{background:white;padding:1.1rem;border-radius:1rem;margin:1rem 0}
article{border-left:5px solid #57e4bf}article:nth-of-type(2){border-color:#f7c873}article:nth-of-type(3){border-color:#9dbbff}
article h3{margin:.4rem 0;color:#086653}p{margin:.35rem 0 1rem}summary{cursor:pointer;font-weight:700}svg{display:block}
${read('../portal/stitch.css')}
</style><body class="labPage"><header>GreenCorridor AI &nbsp; / &nbsp; Offline exercise</header><main id="board"></main>
<script>
'use strict'
${model}
const byId=id=>document.getElementById(id),board=byId('board'),lastState=''
const roadNames=[...junctions,'SMS gate','East 1','East 2','East 3']
const panel=(title,body)=>'<h1>'+title+'</h1>'+body
${read('../portal/resilience.js')}
board.innerHTML=labPanel(null)
</script></html>`
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Jaipur-Resilience-Lab.html',demo)
