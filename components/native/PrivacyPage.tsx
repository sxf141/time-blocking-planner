import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
const topics: Record<string, string[]> = {
 processors: ['排程','留言','当前服务','未来订阅','银行卡'],
 retention: ['默认','本机保存','手动清除','联系留言','未来账户'],
 'your-files': ['保存位置','文件隐私','共享设备'],
}
export default function PrivacyPage({config,content}:NativeRouteProps){
 const w=uiStringsFor(config.language)
 return <><SiteHeader config={config}/><main tabIndex={-1} id="main" className="policy ss-reading"><Section level={1} title={content.h1}><p>{inline(content.heroText)}</p><nav>{content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav></Section>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i%2===0}>
 {topics[s.id] ? <div className="ss-scroll">
   <table aria-label={s.title}><tbody>
     {(s.body ?? '').split(/(?<=。)/).map((sentence,index)=><tr key={sentence}><th scope="row">{topics[s.id][index]}</th><td>{inline(sentence)}</td></tr>)}
   </tbody></table>
 </div> : <div className="ss-flow"><p>{inline(s.body)}</p></div>}{s.id==='rights-contact'&&<a href="/contact/">{w.contactOwner}</a>}{s.id==='your-files'&&<a href="/#planner">{w.back}</a>}</Section>)}</main><SiteFooter config={config}/></>
}
