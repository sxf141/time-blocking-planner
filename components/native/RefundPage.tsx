import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
export default function RefundPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="policy"><Section level={1} title={content.h1} lead={content.heroText}/>{content.sections.map(s=><Section key={s.id} id={s.id} band={s.id==='refund'} title={s.title===content.h1?undefined:s.title}><p>{inline(s.body)}</p>{s.id==='refund'?<a className="ss-primary" href="/contact/">{w.contactOwner}</a>:<a href="/#planner">{w.back}</a>}</Section>)}</main><SiteFooter config={config}/></>
}
