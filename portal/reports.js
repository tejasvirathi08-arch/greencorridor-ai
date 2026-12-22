// Aggregate action names only. No account identifiers or location records.
function reportRows(events){
 const counts=new Map()
 for(const {event} of events)counts.set(event,(counts.get(event)||0)+1)
 return [...counts].sort((a,b)=>b[1]-a[1])
}
function activityPDF(events){
 const ascii=s=>String(s).replace(/[^a-zA-Z0-9 _.:+/-]/g,'?').slice(0,64)
 const line=(x,y,size,s)=>'BT /F '+size+' Tf '+x+' '+y+' Td ('+ascii(s)+') Tj ET\n'
 let body='0.02 0.32 0.28 rg\n'+line(44,784,21,'GreenCorridor AI / Activity report')+
  line(44,755,11,new Date().toISOString()+'   UTC    Latest '+events.length+' training actions')+
  line(44,722,12,'Action')+line(490,722,12,'Count')+'0.1 0.17 0.2 rg\n'
 reportRows(events).forEach(([name,count],i)=>{
  body+=line(44,701-i*13,10,name)+line(490,701-i*13,10,count)
 })
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+body.length+' >>\nstream\n'+body+'endstream']
 let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n'
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 return new Blob([pdf,xref,'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+pdf.length+'\n%%EOF\n'],{type:'application/pdf'})
}
// Small uncompressed ZIP for the five OOXML parts.
function workbookZip(parts){
 const encode=s=>new TextEncoder().encode(s)
 const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 const files=[],directory=[]
 for(const [path,xml] of Object.entries(parts)){
  const name=encode(path),data=encode(xml),offset=files.length
  let crc=-1
  for(const b of data){
   crc^=b
   for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  const header=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0]
  files.push(80,75,3,4,...header,...name,...data)
  directory.push(80,75,1,2,20,0,...header,...Array(10).fill(0),...u32(offset),...name)
 }
 const n=Object.keys(parts).length
 return new Blob([new Uint8Array([...files,...directory,80,75,5,6,0,0,0,0,...u16(n),...u16(n),...u32(directory.length),...u32(files.length),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function activityExcel(events){
 const base='http://schemas.openxmlformats.org/',ns=base+'spreadsheetml/2006/main',rel=base+'officeDocument/2006/relationships'
 const link=(type,path)=>'<Relationships xmlns="'+base+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+path+'"/></Relationships>'
 const rows=[['Training action','Count'],...reportRows(events),['Total',events.length]]
 const data=rows.map(row=>'<row>'+row.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+esc(v)+'</t></is></c>').join('')+'</row>').join('')
 return workbookZip({
  '[Content_Types].xml':'<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  '_rels/.rels':link('officeDocument','xl/workbook.xml'),
  'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Activity" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':link('worksheet','worksheets/sheet1.xml'),
  'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'"><cols><col min="1" max="1" width="38" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>'
 })
}
board.oninput=e=>{
 if(e.target.id!=='opsSearch')return
 const term=e.target.value.trim().toLowerCase()
 let count=0
 for(const item of board.querySelectorAll('.opsTrips article')){
  item.hidden=!item.textContent.toLowerCase().includes(term)
  if(!item.hidden)count++
 }
 byId('opsEmpty').hidden=count>0
}
board.onclick=e=>{
 if(e.target.dataset?.track){
  byId('follow').value=e.target.dataset.track
  drawMap()
  byId('tracker').scrollIntoView({block:'start'})
  return
 }
 const type=e.target.dataset?.report
 if(!type||!lastState)return
 const state=JSON.parse(lastState)
 if(state.role!=='admin')return
 const events=state.events.slice(0,50)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(type==='pdf'?activityPDF(events):activityExcel(events))
 link.download='GreenCorridor-activity-'+new Date().toISOString().slice(0,10)+'.'+type
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
