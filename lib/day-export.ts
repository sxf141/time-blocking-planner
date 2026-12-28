import {span,type Block,type Task} from './day'
import type {UiStrings} from './ui-strings'
export type Format='csv'|'ics'|'copy'|'print'
const pad=(n:number)=>String(n).padStart(2,'0')
export const dateKey=(date=new Date())=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`
const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z')
function utc(min:number,date:string){
  const d=new Date(`${date}T${pad(Math.floor(min/60))}:${pad(min%60)}:00`)
  if(d.getHours()*60+d.getMinutes()!==min) throw Error('invalid local time')
  return stamp(d)
}
const escapeCal=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')
function fold(line:string){
  let length=0,text=''
  const encoder=new TextEncoder()
  for(const char of line){
    const n=encoder.encode(char).length
    if(length+n>75){text+='\r\n ';length=1}
    text+=char;length+=n
  }
  return text
}
const quote=(v:string)=>'"'+(/^[\s]*[=+@-]|^[\t\r\n]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
export async function deliver(format:Format,blocks:Block[],waiting:Task[],date:string,w:UiStrings){
  if(format==='print'){window.print();return ''}
  const rows=[...blocks.map(b=>[span(b),b.name,String(b.end-b.start),b.fixed?w.fixed:b.done?w.done:w.task]),...waiting.map(t=>['',t.name,t.minutes,w.short])]
  if(format==='copy'){
    await navigator.clipboard.writeText([w.result+' '+date,...rows.map(([range,name,n,k])=>`${range} ${name} ${n} ${w.min}（${k}）`)].join('\n'))
    return w.copied
  }
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Time Blocking Planner//Day//ZH','CALSCALE:GREGORIAN']
  if(format==='ics'){
    for(const b of blocks)lines.push('BEGIN:VEVENT',`UID:${crypto.randomUUID()}@${location.hostname}`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${utc(b.start,date)}`,`DTEND:${utc(b.end,date)}`,`SUMMARY:${escapeCal(b.name)}`,'END:VEVENT')
    for(const t of waiting)lines.push('BEGIN:VTODO',`UID:${crypto.randomUUID()}@${location.hostname}`,`DTSTAMP:${stamp(new Date())}`,`SUMMARY:${escapeCal(t.name)} (${t.minutes} ${w.min})`,'STATUS:NEEDS-ACTION','END:VTODO')
    lines.push('END:VCALENDAR')
  }
  const body=format==='ics'?lines.map(fold).join('\r\n')+'\r\n':'\ufeff'+[[w.time,w.name,w.minutes,w.kind],...rows].map(r=>r.map(quote).join(',')).join('\r\n')
  const blob=new Blob([body],{type:format==='ics'?'text/calendar;charset=utf-8':'text/csv;charset=utf-8'})
  const link=document.createElement('a'); link.href=URL.createObjectURL(blob); link.download=`${date}.${format}`
  try{document.body.appendChild(link); link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
  return w.sent
}
