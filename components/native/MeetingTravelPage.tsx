import type { NativeRouteProps } from './registry'
import { SiteHeader, SiteFooter } from '../site/SiteChrome'
import { Section, inline } from '../Layout'
import { plan, span } from '@/lib/day'

function afternoon(start: string, end: string) {
  return plan({ start: '13:00', end: '17:00', gap: '0', base: '',
    fixed: [{ id: 'meeting', name: '外出开会', start, end }],
    tasks: [{ id: 'report', name: '写报告', minutes: '90' }] })
}

export default function MeetingTravelPage({ config, content }: NativeRouteProps) {
  const [travel, report, steps] = content.sections
  const meetingOnly = afternoon('14:00', '15:00')
  const trip = afternoon('13:20', '15:40')
  return <>
    <SiteHeader config={config}/>
    <main id="main" tabIndex={-1} className="policy ss-reading">
      <Section level={1} title={content.h1}><p>{inline(content.heroText)}</p></Section>
      <Section id={travel.id} title={travel.title} band>
        <p>{inline(travel.body)}</p>
        <div className="ss-scroll"><table aria-label="外出开会时间表"><tbody>
          <tr><th scope="row">去程</th><td>13:20–13:50</td><td>从签到时间往前推 30 分钟</td></tr>
          <tr><th scope="row">签到</th><td>13:50–14:00</td><td>提前 10 分钟到场</td></tr>
          <tr><th scope="row">会议</th><td>14:00–15:00</td><td>开会 60 分钟</td></tr>
          <tr><th scope="row">返程</th><td>15:00–15:40</td><td>散会后再留 40 分钟</td></tr>
        </tbody></table></div>
      </Section>
      <Section id={report.id} title={report.title}>
        <p>{inline(report.body)}</p>
        <p><strong>只记会议：</strong>报告可排在 {span(meetingOnly.blocks.find(b => b.id === 'report')!)}。但按这个安排，开始写报告时你还在回程路上。</p>
        <p><strong>算上往返：</strong>出发前有 20 分钟，15:40 回来到 17:00 只剩 80 分钟。合计空闲 {trip.free} 分钟，最长连续空档却只有 {trip.missed[0].largest} 分钟，排不下连续 90 分钟的报告。</p>
        <p>任务间隔为 0 分钟时，从 17:00 往前倒推 90 分钟，最晚得在 15:30 回来，才能一口气写完报告。</p>
        <p>如果只能在 15:40 回来，而报告可以拆开写，就在 13:00 至 13:20 列提纲，15:40 至 16:50 写正文。两段分别是 20 分钟和 70 分钟，正好 90 分钟。如果报告不能拆开，就得另找一段连续 90 分钟的空档。</p>
        <p>可以按下面的步骤回首页试排，先看整项报告为什么排不下；如果能拆，再把「列提纲」和「写正文」手动填成两项任务。</p>
      </Section>
      <Section id={steps.id} title={steps.title} band>
        <ol>
          <li>打开首页的<a href="/#planner">时间分块计划表</a>，把工作时间设为 13:00 至 17:00。</li>
          <li>展开「更多设置」，将任务间隔设为 0 分钟，点击「添加固定时段」，填入「外出开会」和 13:20 至 15:40。会议已包含在内，不用重复添加。</li>
          <li>填入任务「写报告」，时长选用 90 分钟。点击「生成并确认计划」，检查「未安排」中是否列出了写报告。</li>
        </ol>
      </Section>
    </main>
    <SiteFooter config={config}/>
  </>
}
