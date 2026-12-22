export function check(ok,message='Invalid request',status=400){
 if(!ok) throw Object.assign(new Error(message),{status})
}
export function field(v,min=1,max=90){
 check(typeof v==='string' && v.trim().length>=min && v.trim().length<=max && !/[\x00-\x1f]/.test(v),'Check the required fields and their lengths.')
 return v.trim()
}
export function choice(v,list){check(list.includes(v));return v}
