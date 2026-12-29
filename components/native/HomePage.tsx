import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Points,Closing,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Planner,Example} from './Planner'

export default function HomePage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main">
 <HeroTool title={content.h1}>
   <p>{inline(content.heroText)}</p>
   <Planner w={w}/>
 </HeroTool>
 {content.sections.map((s,i)=>s.id==='closing'?<Closing id={s.id} key={s.id} title={s.title} action={<a className="ss-primary" href="#planner">{w.back}</a>}/>:<Section key={s.id} id={s.id} title={s.title} lead={s.body} band={i%2===1} aside={s.id==='worked-example'?<Example w={w}/>:undefined}>
 {(s.steps||s.items)&&<Points items={(s.steps||s.items||[]).map(t=>({title:t.title,text:inline(t.body)}))} ordered={!!s.steps}/>}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
