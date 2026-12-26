import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'

export default async function scores(req,res){
 res.setHeader('Cache-Control','no-store')
 const fail=(status,error)=>res.status(status).json({error})
 const env=process.env
 const key=env.SUPABASE_SECRET_KEY?.trim()
 const project=env.SUPABASE_PROJECT_ID?.trim()
 const url=[env.SUPABASE_APP_URL,env.SUPABASE_URL,project&&'https://'+project+'.supabase.co']
  .map(value=>value?.trim()).find(value=>/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(value))
 if(!url||!key)return fail(503,'Missing Supabase project URL or server secret')
 const endpoint=url.replace(/\/$/,'')+'/rest/v1/wilsonsfire_scores'
 const headers={apikey:key,'Content-Type':'application/json'}
 if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key
 const sign=value=>createHmac('sha256',key).update('wilsonsfire/run/v1/'+value).digest('hex')
 try{
  if(req.method==='GET'){
   const result=await fetch(endpoint+'?select=player_name,score&order=score.desc,created_at.asc,run_id.asc&limit=100',{headers})
   if(!result.ok)return fail(502,'Could not read scores. Check the project URL and server secret.')
   return res.status(200).json(await result.json())
  }
  if(req.method!=='POST')return fail(405,'Unsupported method')
  if(!req.headers['content-type']?.startsWith('application/json'))return fail(415,'JSON required')
  const {action,token,name,points}=req.body||{}
  if(action==='start'){
   const value=randomUUID()+'.'+Date.now()
   return res.status(200).json({token:value+'.'+sign(value)})
  }
  if(action!=='submit'||typeof token!=='string'||!/^[-a-f0-9]{36}\.\d{13}\.[a-f0-9]{64}$/.test(token))return fail(400,'Invalid run')
  const [id,stamp,mac]=token.split('.')
  const elapsed=(Date.now()-Number(stamp))/1000
  if(!timingSafeEqual(Buffer.from(mac),Buffer.from(sign(id+'.'+stamp)))||elapsed<0||elapsed>86400)return fail(400,'Invalid or expired run')
  if(typeof name!=='string'||!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._’'-]{0,17}$/u.test(name.trim()))return fail(400,'Use 1–18 letters or numbers, spaces or simple punctuation')
  // Allow for network delay, initial enemies and timed reinforcements.
  const seconds=Math.min(405,Math.ceil(elapsed)+5)
  const stages=Math.min(9,1+Math.floor(seconds/45))
  // Cap possible kills by stage population and the fastest weapon cadence.
  const extraKills=Math.min(104*stages,1+Math.floor(seconds/.105))
  const ceiling=10*extraKills+100*(3*stages+Math.floor(seconds/7)+Math.floor(seconds/5)+Math.max(0,stages-3))
  if(!Number.isInteger(points)||points<0||points%10||points>ceiling)return fail(400,'Invalid score')
  const result=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({run_id:id,player_name:name.trim(),score:points})})
  if(result.status===409)return fail(409,'This run has already been submitted')
  if(!result.ok)throw Error()
  return res.status(201).json({saved:true})
 }catch{return fail(502,'Leaderboard unavailable. Please try again.')}
}
