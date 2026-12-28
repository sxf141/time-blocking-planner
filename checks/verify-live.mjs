async function settle(p){
 await p.waitForLoadState('networkidle')
 // networkidle may have fired before the most recent interaction.
 const until=Date.now()+12000
 do {
   await p.waitForTimeout(500)
   if(!p.pendingRequests?.size)return
 } while(Date.now()<until)
 throw new Error('requests still pending: '+[...p.pendingRequests].map(r=>r.url()).join(', '))
}
import {chromium,webkit} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const origin=new URL(process.env.SHIPSITE_URL).origin
const engine=process.env.SHIPSITE_BROWSER
const browser=await ({chromium,webkit})[engine].launch()
const report={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[]}
const passed=(name,detail)=>report.controls.push({name,ok:true,detail})
async function run(phone){
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,acceptDownloads:true})
 p.setDefaultTimeout(9000)
 if(engine==="chromium")await p.context().grantPermissions(["clipboard-read","clipboard-write"],{origin})
 if(phone)await p.addInitScript(()=>{delete Navigator.prototype.gpu})
 p.on('pageerror',e=>report.consoleErrors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))report.consoleErrors.push(m.text())})
 p.pendingRequests=new Set();p.on('request',r=>p.pendingRequests.add(r));p.on('requestfinished',r=>p.pendingRequests.delete(r));p.on('requestfailed',r=>p.pendingRequests.delete(r));p.on('requestfailed',r=>{if(r.url().startsWith(origin))report.failedRequests.push(r.url()+' '+r.failure()?.errorText)})
 p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)report.failedRequests.push(r.url()+' '+r.status())})
 const checkWidth=async()=>{const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(extra>0)report.overflow.push(p.url()+':'+extra)}
 const visit=async path=>{await settle(p);const r=await p.goto(origin+path,{waitUntil:'load'});assert.equal(r.status(),200);await p.waitForTimeout(450);await checkWidth()}
 const btn=name=>p.getByRole('button',{name,exact:true}),press=name=>btn(name).first().click(),set=(id,v)=>p.fill('#'+id,v),submit=()=>p.click('[data-tool-primary]')
 const answer=async text=>{await p.locator('#answer .list-view').getByText(text,{exact:false}).first().waitFor()}
 await visit('/')
 const start=p.locator('[data-tool-primary]');assert.equal(await start.getAttribute('aria-disabled'),'true');await start.press('Enter');await p.locator('.fault').first().waitFor();await p.waitForSelector('#task:focus');passed('validation','Enter on empty form focuses task');await set('task','整理季度预算');await set('minutes','85');await submit();await answer('09:00–10:25');await answer('整理季度预算');await checkWidth()
 if(!phone){
 const outside=await p.locator('#planner input:visible,[data-tool-primary],#answer,#answer button').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().bottom>innerHeight||e.getBoundingClientRect().top<0).map(e=>e.id||e.innerText));assert.deepEqual(outside,[])
 passed('desktop loop','Inputs, run, timeline and exports visible')
 for(const ext of ['csv','ics']){
 const [f]=await Promise.all([p.waitForEvent('download'),press(ext==='csv'?'表格 CSV':'日历 ICS')]);const b=await readFile(await f.path());const t=b.toString('utf8');assert.ok(t.includes('整理季度预算'));assert.ok(f.suggestedFilename().endsWith('.'+ext));if(ext==='csv'){assert.ok(t.startsWith('\ufeff'));assert.match(t,/09:00.*10:25/)}else{assert.ok(t.startsWith('BEGIN:VCALENDAR'));assert.match(t,/T090000/);assert.match(t,/T102500/);assert.match(t,/END:VCALENDAR/)}report.downloads.push({name:ext,ok:true,type:ext==='csv'?'UTF-8 CSV':'VCALENDAR',bytes:b.length})
 }
 await press('复制文本');await p.getByText('已复制已确认计划。',{exact:false}).first().waitFor();passed('copy','Confirmed schedule copied')
 await p.emulateMedia({media:'print'});const sheet=await p.locator('body').innerText();assert.match(sheet,/整理季度预算/);assert.doesNotMatch(sheet,/添加固定时段|复制文本/);await p.emulateMedia({media:'screen'});await press('打印或另存 PDF');passed('print','Confirmed schedule only')
 await press('标为完成');assert.ok(await p.isDisabled('#task'));await p.locator('#answer').getByText('取消完成').click();assert.ok(await p.isEnabled('#task'));passed('lock','Locked and unlocked')
 const box=p.locator('#answer input[type=checkbox]');await box.check();await p.waitForTimeout(250);await settle(p);await p.reload();await answer('整理季度预算');await box.uncheck();passed('local persistence','Restored then opted out')
 }
 await press('添加固定时段');await set('fixed-name','预算会');await set('fixed-start','09:30');await set('fixed-end','10:15');await submit();await answer('10:15–11:40');await press('放弃预览');await answer('09:00–10:25');assert.equal(await p.locator('#fixed-name').count(),0)
 await press('添加可移动任务');await set('task-2','回访客户');await set('minutes-2','30');await press('下移');assert.equal(await p.inputValue('#task'),'回访客户');await btn('上移').last().click();assert.equal(await p.inputValue('#task'),'整理季度预算');await set('start','08:30');await set('end','12:00');await p.locator('.ss-tool-more summary').click();await set('base','09:30');await set('gap','10');await submit();await answer('09:30–10:55');await answer('11:05–11:35');await press('确认调整');await checkWidth();await press('撤销上次确认');await answer('09:00–10:25');passed(phone?'phone':'reschedule','Fixed conflict, priority, gap, confirm, undo')
 await press('试排算例');await answer('写方案');await press('恢复原计划');await answer('整理季度预算');await press('添加固定时段');await press('删除');assert.equal(await p.locator('#fixed-name').count(),0);await press('添加可移动任务');await btn('删除').last().click();assert.equal(await p.locator('#task-2').count(),0);await press('清空计划');assert.equal(await p.locator('#answer').count(),0);assert.equal(await p.inputValue('#task'),'');passed('sample and reset','Preserved work, removed both types and cleared')
 for(const route of ['pricing','terms','privacy','refund','cookies','contact']){
 await visit('/'+route+'/');if(route==='pricing'){assert.equal(await p.locator('[data-shipsite-checkout]').count(),0);for(const name of ['年付','月付']){const b=btn(name);if(await b.count()){await b.click();await checkWidth();assert.equal(await b.getAttribute('aria-pressed'),'true')}}}
 }
 if(!phone){await p.fill('input[name=email]','verification@example.com');await p.fill('textarea[name=message]','浏览器自动验证：请忽略此条预算排程测试留言。');await press('发送留言');await p.locator('[data-shipsite-status]').filter({hasText:'留言已保存'}).waitFor();passed('contact','Storage confirmed by Worker')}
 await settle(p);await p.close()
}
try{await run(false);if(engine==='chromium')await run(true)}catch(e){report.controls.push({name:'flow',ok:false,detail:e.stack.slice(0,750)})}finally{await browser.close()}
console.log('VERIFY_LIVE '+JSON.stringify(report));if(report.controls.some(x=>!x.ok)||report.overflow.length||report.consoleErrors.length||report.failedRequests.length)process.exitCode=1
