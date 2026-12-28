'use client'
import {useState} from 'react'
import {Field,PrimaryAction} from '../Layout'
import type {uiStringsFor} from '@/lib/ui-strings'
export default function Message({w}:{w:ReturnType<typeof uiStringsFor>}){
 const [status,set]=useState(''),[busy,wait]=useState(false)
 return <form className="message" data-shipsite-contact onSubmit={async e=>{e.preventDefault();if(busy)return;const form=e.currentTarget;set('');wait(true);try{
 const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),path:location.pathname}),signal:AbortSignal.timeout(15000)})
 if(!r.ok||!(await r.json()).ok)throw Error();form.reset();set(w.messageSent)
 }catch{set(w.notSent)}finally{wait(false)}}}>
 <Field label={w.reply} htmlFor="email"><input id="email" name="email" autoComplete="email" type="email" required maxLength={254}/></Field>
 <Field label={w.messageBody} htmlFor="message"><textarea id="message" name="message" required rows={6} maxLength={5000}/></Field>
 <PrimaryAction type="submit" aria-busy={busy} disabled={busy}>{busy?w.sending:w.sendMessage}</PrimaryAction>
 <p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
}
