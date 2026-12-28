"use client"
import {usePathname} from "next/navigation"
import {Header, Footer, Brand} from '@/components/Layout'
import type {SiteConfig} from '@/lib/site-config'
import {uiStringsFor} from '@/lib/ui-strings'

type Props={config:SiteConfig; currentPath?:string}
export function SiteHeader({config}:Props){
 const currentPath=usePathname()
 const w=uiStringsFor(config.language)
 return <><a href="#main" className="skip">{w.skip}</a>
 <Header menuLabel={w.menu} brand={<Brand name={config.brandName} logo={config.brandLogo}/>}
 links={config.nav.map(n=><a key={n.href} href={n.href} aria-current={currentPath===n.href?'page':undefined}>{n.label}</a>)} /></>
}
export function SiteFooter({config}:Props){
 const w=uiStringsFor(config.language)
 return <Footer smallprint={<><span>© {new Date().getFullYear()} {config.brandName}　{config.footerNote}</span><a href="https://shipsite.ai">{w.credit}</a></>}>
 {config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(n=><a key={n.href} href={n.href}>{n.label}</a>)}</div>)}
 </Footer>
}
