const id=prefix=>prefix+crypto.randomUUID().replaceAll('-','').slice(0,16)
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export async function site(request,env){
 const {pathname,origin}=new URL(request.url)
 if(pathname==='/api/pay/status')return json({mode:'setup',keysBound:false,ready:false,project:env.SHIPSITE_PROJECT_ID,products:[]})
 if(pathname==='/api/pay/plan')return json({plan:'free',active:false,ready:false,plans:[]})
 if(pathname.startsWith('/api/pay/'))return pathname.endsWith('/webhook')?json({error:'unavailable'},503):Response.redirect(origin+'/pricing/',303)
 if(!['/api/_site/contact','/api/_site/events'].includes(pathname))return json({error:'not_found'},404)
 if(request.method!=='POST')return json({error:'method'},405)
 if(request.headers.get('origin')&&request.headers.get('origin')!==origin)return json({error:'origin'},403)
 const invalid=()=>json({error:'invalid'},400)
 const text=await request.text();if(text.length>20000)return invalid()
 let data;try{data=JSON.parse(text)}catch{return invalid()}
 if(!data||typeof data!=='object')return invalid()
 const path=typeof data.path==='string'&&data.path.startsWith('/')?data.path.split(/[?#]/)[0].slice(0,200):'/'
 const now=new Date().toISOString()
 try{
 if(pathname.endsWith('/contact')){
 const {email,message,name=''}=data
 if(typeof email!=='string'||email.length>254||!/^\S+@[^@\s]+\.\S+$/.test(email)||typeof message!=='string'||!message.trim()||message.length>5000)return invalid()
 const key=id('msg_')
 await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(key,path,JSON.stringify({email,message,name:String(name).slice(0,120)}),now).run()
 return json({ok:true,id:key})
 }
 const {name,props={}}=data
 if(typeof name!=='string'||!/^[a-z][a-z_0-9]{0,60}$/.test(name)||['purchase','refund','paid_task','checkout_started','checkout_completed','checkout_expired','payment_failed'].includes(name))return invalid()
 const clean={}
 if(name==="page_view"&&props?.entrance===true)clean.entrance=true
 for(const [k,v] of Object.entries(props||{}))if(/^(site_version_id|retry|probe|utm_source|utm_medium|utm_campaign|utm_content|tool|operation|capability|reason|error|format|duration|duration_ms|where|step|source|variant|product|moment|offer|experiment|plan|action|tool_id|tier)$/.test(k)&&['string','boolean','number'].includes(typeof v)) clean[k]=typeof v==='string'?v.slice(0,100):v
 if(request.headers.get('x-shipsite-probe')==='1'||request.headers.has('x-shipsite-qa-visit'))clean.probe=1
 await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id('evt_'),name,path,JSON.stringify(clean),now,'').run()
 return json({ok:true})
 }catch{return json({error:'storage'},503)}
}
