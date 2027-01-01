import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Closing,Points,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Planner,Example} from './Planner'

export default function HomePage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main">
 <HeroTool title={content.h1}>
   <p className="ss-head">{inline(content.heroText)}</p>
   <Planner w={w}/>
 </HeroTool>
 {content.sections.map((s,i)=>s.id==='closing'?<Closing id={s.id} key={s.id} title={s.title} action={<a className="ss-primary" href="#planner">{w.back}</a>}/>:<Section className="ss-reading" key={s.id} id={s.id} title={s.title} band={i%2===1}>
 {s.id!=='worked-example' && s.body && <p>{inline(s.body)}</p>}
 {s.id==='worked-example' && s.steps ? <details>
   <summary>{inline(s.body || '')}</summary>
   {renderRows(s.title,s.steps,true)}
 </details> : (s.steps||s.items) && renderRows(s.title,s.steps||s.items||[],!!s.steps)}
 {s.id==='worked-example' && <>
   <figure className="ss-figure"><img src="/images/gaps.png" width="600" height="140" alt="一条完整色带与分成一短一长的等量色带"/></figure><div className="ss-head"><Example w={w}/></div>
   <p><a href="/meeting-travel-time/">外出开会怎么安排往返时间？</a></p>
 </>}
 </Section>)}
 </main><SiteFooter config={config}/></>
}

function renderRows(title:string, rows:{title:string;body:string}[], numbered:boolean){
 return <div role="group" aria-label={title}><Points ordered={numbered} items={rows}/></div>
}
