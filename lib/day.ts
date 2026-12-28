export type Task={id:string,name:string,minutes:string,done?:number}
export type Fixed={id:string,name:string,start:string,end:string}
export type Day={start:string,end:string,tasks:Task[],fixed:Fixed[],gap:string,base:string}
export type Block={id:string,name:string,start:number,end:number,fixed:boolean,done?:boolean}
export const empty:Day={start:'09:00',end:'17:00',tasks:[{id:'first',name:'',minutes:'60'}],fixed:[],gap:'0',base:''}
export function time(s:string){const match=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s.trim().replace('：',':'));return match?Number(match[1])*60+Number(match[2]):NaN}
export const clock=(m:number)=>[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':')
export const span=(b:Block)=>clock(b.start)+'–'+clock(b.end)
export const suffix=(i:number)=>i?`-${i+1}`:''
const valid=(v:string,min:number)=>/^\d+$/.test(v)&&Number(v)>=min&&Number.isSafeInteger(Number(v))
export function issue(d:Day):[string,string]|undefined{
  const a=time(d.start),z=time(d.end)
  if(!Number.isFinite(a))return ['start','badTime']
  if(!Number.isFinite(z))return ['end','badTime']
  if(z<=a)return ['end','order']
  if(d.base&&!(time(d.base)>=a&&time(d.base)<=z))return ['base','bounds']
  const locked=d.tasks.filter(t=>t.done!=null)
  for(const t of locked)if(!(t.done!>=a&&t.done!+Number(t.minutes)<=z))return ['end','locked']
  for(const [i,f] of d.fixed.entries()){
    const s=time(f.start),e=time(f.end),key=(field:string)=>`fixed-${field}${suffix(i)}`
    if(!f.name.trim())return [key('name'),'needFixed']
    if(!Number.isFinite(s))return [key('start'),'badTime']
    if(!Number.isFinite(e))return [key('end'),'badTime']
    if(e<=s)return [key('end'),'order']
    if(s<a||e>z)return [key(s<a?'start':'end'),'bounds']
    if(locked.some(t=>t.done!<e&&t.done!+Number(t.minutes)>s))return [key('start'),'locked']
    if(d.fixed.slice(0,i).some(b=>time(b.start)<e&&time(b.end)>s))return [key('start'),'overlap']
  }
  for(const [i,t] of d.tasks.entries()){
    if(!t.name.trim())return ['task'+suffix(i),'needName']
    if(!valid(t.minutes,1))return ['minutes'+suffix(i),'badLength']
  }
  if(!valid(d.gap,0)||Number(d.gap)>1440)return ['gap','badGap']
}
// Derive open windows only from immutable fixed appointments. After placing a task,
// keep the unused windows available for a shorter task later in the queue.
export function plan(day:Day){
 const start=time(day.start),end=time(day.end),gap=Number(day.gap)
 const blocks:Block[]=day.fixed.map(f=>({...f,fixed:true,start:time(f.start),end:time(f.end)})).sort((a,b)=>a.start-b.start)
 for(const t of day.tasks)if(t.done!=null)blocks.push({id:t.id,name:t.name,start:t.done,end:t.done+Number(t.minutes),fixed:false,done:true})
 blocks.sort((a,b)=>a.start-b.start)
 let cursor=start
 const slots=blocks.map(b=>{const w={from:cursor,to:b.start};cursor=b.end;return w})
 slots.push({from:cursor,to:end})
 const missed:(Task&{largest:number})[]=[]
 const earliest=day.base?time(day.base):start
 for(const t of day.tasks){
   if(t.done!=null)continue
   const len=Number(t.minutes)
   const w=slots.find(s=>Math.max(s.from,earliest)+len+gap<=s.to)
   if(!w){missed.push({...t,largest:Math.max(0,...slots.map(s=>s.to-gap-Math.max(earliest,s.from)))});continue}
   const at=Math.max(w.from,earliest)
   blocks.push({name:t.name,id:t.id,start:at,end:at+len,fixed:false})
   w.from=at+len+gap
 }
 blocks.sort((a,b)=>a.start-b.start)
 const used=blocks.reduce((n,b)=>n+b.end-b.start,0)
 return {day,start,end,blocks,missed,used,free:end-start-used}
}
export type Schedule=ReturnType<typeof plan>
