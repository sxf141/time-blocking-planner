"use client"
import {useState,useEffect,useLayoutEffect,useRef} from 'react'
import {ToolFrame,Field,Fields,PrimaryAction} from '@/components/Layout'
import {empty,plan,issue,span,suffix,type Day,type Schedule} from '@/lib/day'
import {dateKey,deliver,type Format} from '@/lib/day-export'
import {track} from '@/lib/shipsite-events'
import type {UiStrings} from '@/lib/ui-strings'

const storage='day-on-this-device'
type Desk={day:Day,current?:Schedule,preview?:Schedule,previous?:Schedule}
const initial:Desk={day:empty}
function demo(w:UiStrings){
 const day:Day={...empty,start:'13:00',tasks:[{id:'a',name:w.sampleName,minutes:'60'},{id:'b',name:w.dataCheck,minutes:'50'},{id:'c',name:w.mail,minutes:'20'}],fixed:[{id:'d',name:w.meetingName,start:'14:00',end:'14:30'},{id:'e',name:w.handoff,start:'15:30',end:'16:00'}]}
 const next={...day,fixed:[{...day.fixed[0],start:'13:30',end:'14:50'},day.fixed[1]]}
 return {day:next,current:plan(day),preview:plan(next)}
}
function Timeline({s,old,w,toggle}:{s:Schedule;old?:Schedule;w:UiStrings;toggle?:(id:string)=>void}){
 const items=[...s.blocks,...s.missed]
 return <div className="timeline">
 <div className="row"><strong>{w.planned} {s.used} {w.min}</strong><span>{w.free} {s.free} {w.min}</span></div>
 <div className="strip" aria-hidden="true">{s.blocks.map(b=><i key={b.id} className={b.fixed?'fixed':''} style={{left:`${100*(b.start-s.start)/(s.end-s.start)}%`,width:`${100*(b.end-b.start)/(s.end-s.start)}%`}}/>)}</div>
 {s.blocks.map(b=>{const prev=old?.blocks.find(v=>v.id===b.id); const change=prev&&span(prev)!==span(b)
 return <div key={b.id} className={'slot '+(b.fixed?'fixed':'')}>
 <div className="row"><strong>{span(b)}</strong><b>{b.name}</b></div>
 <div className="row"><span>{b.fixed?w.fixed:b.done?w.done:w.task}　{b.end-b.start} {w.min}</span>
 {toggle&&!b.fixed&&<button type="button" className="quiet" onClick={()=>toggle(b.id)}>{b.done?w.unlock:w.finish}</button>}</div>
 {old&&<div>{prev?change?<><mark>{w.moved}</mark>　{w.before} {span(prev)}</>:w.keep:b.fixed?w.newFixed:w.added}</div>}
 </div>})}
 {s.missed.map(t=>{const prev=old?.blocks.find(b=>b.id===t.id);return <div key={t.id} className="slot miss"><b>{w.short}：{t.name}（{t.minutes} {w.min}）</b>{prev&&<div>{w.before} {span(prev)}</div>}<p>{w.largest} {t.largest} {w.min}。{w.why}</p></div>})}
 {old?.blocks.filter(b=>!items.some(v=>v.id===b.id)).map(b=><div key={b.id}>{w.dropped}：{b.name} {span(b)}</div>)}
 </div>
}
export function Planner({w}:{w:UiStrings}){
 const [desk,set]=useState<Desk>(()=>({day:{...empty,tasks:[{...empty.tasks[0],name:w.sampleName}]}})),[backup,save]=useState<Desk>(),[remember,tick]=useState(false),[warning,warn]=useState(false)
 const [error,show]=useState(''),[status,say]=useState(''),[busy,wait]=useState(''),[sent,done]=useState(false)
 const [stamp,date]=useState(''),attempt=useRef(false)
 const {current,preview,day,previous}=desk
 useEffect(()=>{date(dateKey());try{const data=localStorage.getItem(storage);if(data){const saved=JSON.parse(data);if(saved.date===dateKey()&&!issue(saved.day)){set({day:saved.day,current:plan(saved.day)});tick(true)}else localStorage.removeItem(storage)}}catch{warn(true)}},[])
 useEffect(()=>{if(!remember||backup||!current)return;try{localStorage.setItem(storage,JSON.stringify({day:current.day,date:stamp}));warn(false)}catch{warn(true)}},[remember,backup,current,stamp])
 function forget(){tick(false);try{localStorage.removeItem(storage);warn(false)}catch{warn(true)}}
 function update(next:Desk){set(next);show('');say('');done(false)}
 function edit(p:Partial<Day>){update({...desk,day:{...day,...p},preview:undefined})}
 const focusAfterEdit=useRef<string | null>(null)
 useLayoutEffect(()=>{
  const id=focusAfterEdit.current
  focusAfterEdit.current=null
  if(id)document.getElementById(id)?.focus()
 })
 function focus(id:string){
  focusAfterEdit.current=id
 }
 const problem=issue(day)
 function run(){
  const tags={tool:'planner',retry:attempt.current};attempt.current=true
  if(!backup)track('task_start',tags)
  if(problem){show(problem[0]);document.getElementById(problem[0])?.focus();if(!backup)track('task_error',{...tags,reason:problem[1]});return}
  const next=plan(day)
  update(current?{...desk,preview:next}:{day,current:next})
  if(!backup)track('task_complete',tags)
  requestAnimationFrame(()=>{const el=document.getElementById('answer');if(el&&el.getBoundingClientRect().top>innerHeight-230)el.scrollIntoView({block:'start'})})
 }
 function toggle(id:string){if(!current)return
 const b=current.blocks.find(x=>x.id===id)!
 const tasks=current.day.tasks.map(t=>t.id===id?{...t,done:t.done==null?b.start:undefined}:t)
 const next={...current.day,tasks}
 update({day:next,previous:current,current:{...current,day:next,blocks:current.blocks.map(v=>v===b?{...v,done:!v.done}:v)}})
 }
 async function send(kind:Format){if(!current||busy)return;wait(kind);say('');done(false)
 try{const text=await deliver(kind,current.blocks,current.missed,stamp,w);say(text);if(!backup&&text){done(true);track('export',{tool:'planner',format:kind})}}
 catch{say(w.failed)}finally{wait('')}}
 function field(id:string,label:string,value:string,on:(s:string)=>void,type='text',placeholder='',disabled=false){
 const bad=error===id&&problem?.[0]===id
 return <Field label={label} htmlFor={id}><input data-tool-input={id} name={id} id={id} type={type} placeholder={placeholder} disabled={disabled} value={value} onChange={e=>on(e.target.value)} aria-invalid={!!bad} aria-describedby={bad?id+'-err':undefined}/>{bad&&<span className="fault" id={id+'-err'} role="alert">{w[problem[1] as keyof UiStrings]}</span>}</Field>
 }
 function move(i:number,n:number){const tasks=[...day.tasks];tasks.splice(i+n,0,...tasks.splice(i,1));edit({tasks});focus('task'+suffix(i+n))}
 useEffect(()=>{function start(){if(!backup)save(desk);update(demo(w))}window.addEventListener('try-day',start);return ()=>window.removeEventListener('try-day',start)},[desk,backup,w])
 const dirty=current&&day!==current.day
 const label=problem?problem[1]==='needName'?w.needName:problem[1]==='needFixed'?w.needFixed:problem[1]==='badLength'?w.missingMinutes:w[problem[1] as keyof UiStrings]:current?w.preview:w.create
 const addFixed=<button type="button" className="quiet" onClick={()=>{edit({fixed:[...day.fixed,{id:crypto.randomUUID(),name:'',start:'',end:''}]});focus('fixed-name'+suffix(day.fixed.length))}}>{w.addFixed}</button>
 const input=<form className="day-form" onSubmit={e=>{e.preventDefault();run()}} noValidate>
 {backup&&<div className="row"><strong data-shipsite-example-credit="">{w.exampleCredit}</strong><button type="button" onClick={()=>{update(backup);save(undefined)}}>{w.restore}</button></div>}
 <div className="edit-list">
 <Fields columns={2}>{field('start',w.start,day.start,start=>edit({start}),'time')}{field('end',w.end,day.end,end=>edit({end}),'time')}</Fields>
 {current?<div className="row"><b>{w.fixed}</b>{addFixed}</div>:day.fixed.length>0&&<b>{w.fixed}</b>}
 {day.fixed.map((f,i)=>{const change=(k:string,v:string)=>edit({fixed:day.fixed.map(x=>x===f?{...x,[k]:v}:x)})
 return <div key={f.id} className="appointment"><Fields columns={3}>{field('fixed-name'+suffix(i),w.fixedName,f.name,s=>change('name',s))}{field('fixed-start'+suffix(i),w.from,f.start,s=>change('start',s),'time')}{field('fixed-end'+suffix(i),w.end,f.end,s=>change('end',s),'time')}</Fields><button type="button" className="quiet" onClick={()=>edit({fixed:day.fixed.filter(x=>x!==f)})}>{w.remove}</button></div>})}
 {day.tasks.map((t,i)=>{const change=(k:string,v:string)=>edit({tasks:day.tasks.map(x=>x===t?{...x,[k]:v}:x)})
 return <div key={t.id}><Fields columns={2}>{field('task'+suffix(i),w.task,t.name,s=>change('name',s),'text',w.placeholder,t.done!=null)}{field('minutes'+suffix(i),w.minutes,t.minutes,s=>change('minutes',s),'number','',t.done!=null)}</Fields>
 <div className="row minor">{t.done!=null?<button type="button" className="quiet" onClick={()=>edit({tasks:day.tasks.map(x=>x===t?{...x,done:undefined}:x)})}>{w.unlock}</button>:day.tasks.length>1&&<><button type="button" className="quiet" disabled={!i} onClick={()=>move(i,-1)}>{w.up}</button><button type="button" className="quiet" disabled={i===day.tasks.length-1} onClick={()=>move(i,1)}>{w.down}</button><button type="button" className="quiet" onClick={()=>edit({tasks:day.tasks.filter(x=>x!==t)})}>{w.remove}</button></>}</div></div>})}
 </div>
 {!preview?<PrimaryAction className="w-full" type="submit" aria-disabled={!!problem} data-tool-primary="planner" data-jtbd-action="planner">{label}</PrimaryAction>:<div className="row"><PrimaryAction data-tool-primary="planner" data-jtbd-action="planner" onClick={()=>update({previous:current,current:preview,day})}>{w.confirm}</PrimaryAction><button type="button" className="quiet" onClick={()=>update({current,day:current!.day,previous})}>{w.discard}</button></div>}
 <details className="ss-tool-more"><summary>{w.more}</summary>
 <div className="row">{!current&&addFixed}
 <button className="quiet" type="button" onClick={()=>{edit({tasks:[...day.tasks,{id:crypto.randomUUID(),name:'',minutes:'60'}]});focus('task'+suffix(day.tasks.length))}}>{w.addTask}</button>
 </div>
 <Fields columns={2}>{field('base',w.base,day.base,base=>edit({base}),'time')}{field('gap',w.gap,day.gap,gap=>edit({gap}),'number')}</Fields>
 {day!==empty&&<button type="button" className="quiet" onClick={()=>{update(initial);if(!backup)forget()}}>{w.clear}</button>}
 {!backup&&<div className="row" data-shipsite-sample=""><button type="button" className="quiet" data-shipsite-example="" onClick={()=>{window.dispatchEvent(new Event('try-day'));document.getElementById('planner')?.scrollIntoView()}}>{w.sample}</button><small data-shipsite-example-credit="">{w.exampleCredit}</small></div>}
 </details>
 </form>
 const result=current?<div id="answer" className="answer" data-tool-output="planner" aria-live="polite">
 <div className="row"><h2>{preview?w.draft:w.result}</h2><span>{stamp}</span></div>
 {dirty&&!preview&&<p>{w.pending}</p>}
 <div className="list-view"><Timeline s={preview||current} w={w} old={preview?current:undefined} toggle={dirty?undefined:toggle}/></div>
 {preview&&<div className="paper"><Timeline s={current} w={w}/></div>}
 <div className="export"><div className="row"><b>{w.export}</b>{previous&&!dirty&&<button type="button" className="quiet" onClick={()=>update({day:previous.day,current:previous})}>{w.undo}</button>}</div>
 <div className="formats">{(['copy','csv','ics','print'] as Format[]).map(k=><button key={k} disabled={!!busy} onClick={()=>send(k)}>{busy===k?w.loading:w[k]}</button>)}</div>
 {status&&<p role="status">{status} {sent&&<a href="/contact/">{w.feedback}</a>}</p>}
 {!backup&&<label><input type="checkbox" checked={remember} onChange={e=>e.target.checked?tick(true):forget()}/> {w.remember}</label>}</div></div>:null
 const state=error?"error":preview?"result":current?"success":"idle"
 return <div data-state={state} data-error={error?problem?.[1]:undefined} data-shipsite-manual-tasks="" data-tool="planner" data-tool-id="planner" data-capability="planner" data-operation="planner" data-shipsite-sample={backup?'':undefined}>
 <ToolFrame id="planner" label={w.heading} className="desk" input={input} result={result} state={state} error={problem?.[1]}>{warning&&<p role="alert">{w.storageError}</p>}</ToolFrame>
 </div>
}
export function Example({w}:{w:UiStrings}){
 const sample=demo(w)
 return <div className="example" data-shipsite-sample=""><strong data-shipsite-example-credit="">{w.exampleCredit}</strong><p>{sample.current.day.start}–{sample.current.day.end}</p><p>{sample.current.day.tasks.map(t=>`${t.name} ${t.minutes} ${w.min}`).join('，')}</p><p>{w.reschedule}</p><Timeline s={sample.preview} old={sample.current} w={w}/></div>
}
