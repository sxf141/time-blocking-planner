import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import Message from './Message'
export default function ContactPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main"><Section level={1} title={content.h1} lead={content.heroText} aside={<Message w={w}/>}>{content.sections.map(s=><div id={s.id} key={s.id}><h2>{s.title}</h2><p>{inline(s.body)}</p>{s.items?.map(item=><p key={item.title}><strong>{item.title}：</strong>{inline(item.body)}</p>)}</div>)}<a href="/#planner">{w.back}</a></Section></main><SiteFooter config={config}/></>
}
