import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,Plans,PlanCard,Faq,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
export default function PricingPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="rates">
 {content.sections.map(s=>{
 const t=s.table
 if(s.id==='plans')return <Section level={1} title={content.h1} lead={content.heroText} id={s.id} key={s.id}>
 <h2>{s.title}</h2><p>{w.plansPaused}</p>
 <Plans periods={{month:w.perMonth,year:w.perYear}}>{s.items?.map((item,i)=>{
 const [price,...rest]=item.body.split('。')
 const first=price.split(/[，/（ ](?=[^$])/u)[0].replace('约 ','')
 const amount=price.match(/\$[\d.]+/)?.[0]||first
 return <PlanCard key={i} name={item.title} featured={i===0} price={amount} period={i===1?w.firstMonth:i?w.monthRate:undefined} terms={inline(price.slice(price.indexOf(amount)+amount.length).replace(/^(首月|\/月|，| )+/u,''))} billing={i===0?undefined:i%2?'month':'year'} features={rest.filter(Boolean)} action={i===0?<a className="ss-primary" href="/#planner">{w.back}</a>:<span>{w.saleOff}</span>}/>
 })}</Plans><p>{s.body}</p></Section>
 return <Section id={s.id} key={s.id} title={s.title} lead={s.body} band={!!t}>
 {t&&<div className="ss-scroll"><table><caption>{t.caption}</caption><thead><tr>{t.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{t.rows.map((r,i)=><tr key={i}>{r.cells.map((c,j)=>j?<td key={j}>{c}</td>:<th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table></div>}
 {s.id==='faq'&&<Faq items={(content.faq||[]).map(f=>({...f,answer:inline(f.answer)}))}/>}
 </Section>})}</main><SiteFooter config={config}/></>
}
