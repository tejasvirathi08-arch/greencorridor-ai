// Run the HTTP handler in an isolated process on hosts without loopback access.
import {handleRequest} from '../backend/http.mjs'
process.on('message',async ({id,url,method,headers,body})=>{
 const req={url,method,headers,setEncoding(){},async *[Symbol.asyncIterator](){yield body}}
 await handleRequest(req,{statusCode:200,setHeader(){},end(value){
  process.send({id,status:this.statusCode,value:String(value)})
 }})
})
console.log('Ready')
