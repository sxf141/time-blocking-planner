import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,Plans,PlanCard,Faq,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
export default function PricingPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="rates">
 {content.sections.map(s=>{
 const t=s.table
 if(s.id==='plans'){
 const items=s.items||[]
 const savings=items[2]?.body.split('。')[1]
 return <Section className="[&_h1]:text-display [&_h1]:lg:text-5" level={1} title={content.h1} lead={content.heroText} id={s.id} key={s.id}>
 <h2>{s.title}</h2><p>{w.plansPaused}</p>
 <Plans periods={{month:w.perMonth,year:<>{w.perYear}（{savings}）</>,label:`${w.perMonth} / ${w.perYear}`}}>{items.map((item,i)=>{
 if(i && i%2===0)return null
 const annual=i?items[i+1]?.body.split('。')[0]:undefined
 const [price,...rest]=item.body.split('。')

 const amount=price.match(/\$[\d.]+/)?.[0]||price
 return <PlanCard key={i} name={item.title} featured={i===0} price={annual?<><span className="monthly">{amount} {i===1?w.firstMonth:w.monthRate}</span><span className="annual">{annual.split('，')[0]}</span></>:amount}
 terms={annual?<><span className="monthly">{inline(price.slice(amount.length).replace(/^(首月|\/月|，| )+/u,''))}</span><span className="annual">{annual.slice(annual.indexOf('，')+1)}</span></>:undefined}
 features={rest.filter(Boolean).map((feature,j)=>i===1&&j===0?<span className="monthly">{feature}</span>:feature)} action={i===0?<a className="ss-primary" href="/#planner">{w.back}</a>:undefined}/>
 })}</Plans><p>{s.body}</p></Section>
 }
 return <Section id={s.id} key={s.id} title={s.title} lead={s.body} band={!!t}>
 {t&&<div className="ss-scroll"><table><caption>{t.caption}</caption><thead><tr>{t.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{t.rows.map((r,i)=><tr key={i}>{r.cells.map((c,j)=>j?<td key={j}>{c}</td>:<th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table></div>}
 {s.id==='faq'&&<Faq items={(content.faq||[]).map(f=>({...f,answer:inline(f.answer)}))}/>}
 </Section>})}</main><SiteFooter config={config}/></>
}
