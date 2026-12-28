import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
export default function TermsPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="policy"><Section level={1} title={content.h1} lead={content.heroText} band/><Section>{content.sections.map(s=><article key={s.id} id={s.id}><h2>{s.title}</h2><p>{inline(s.body)}</p></article>)}<a href="/#planner">{w.back}</a></Section></main><SiteFooter config={config}/></>
}
