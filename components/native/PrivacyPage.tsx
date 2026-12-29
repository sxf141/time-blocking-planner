import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
export default function PrivacyPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="policy ss-reading"><Section level={1} title={content.h1} lead={content.heroText}><nav>{content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav></Section>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i%2===0}><p>{inline(s.body)}</p>{s.id==='rights-contact'&&<a href="/contact/">{w.contactOwner}</a>}{s.id==='your-files'&&<a href="/#planner">{w.back}</a>}</Section>)}</main><SiteFooter config={config}/></>
}
