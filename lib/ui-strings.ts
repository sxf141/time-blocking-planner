// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  plansPaused:'目前仅开放免费计划，订阅价格与权益仅供参考。',perMonth:'月付',perYear:'年付',firstMonth:'首月',monthRate:'每月',saleOff:'暂未开放订阅',
  reply:'回复邮箱',messageBody:'留言内容',sending:'发送中…',sendMessage:'发送留言',messageSent:'留言已保存，站主可通过邮箱回复你。',notSent:'未能确认保存。请检查内容和网络后重试。',contactOwner:'联系站主',ask:'常见问题',
  start:'今天开始',end:'结束',fixed:'固定时段',fixedName:'固定事项',addFixed:'添加固定时段',task:'可移动任务',placeholder:'例如：写方案',minutes:'时长（分钟）',min:'分钟',addTask:'添加可移动任务',needName:'请先填写任务名称',needFixed:'请填写固定事项名称',more:'更多设置',gap:'任务间隔（分钟）',base:'重排起点（选填）',create:'生成并确认计划',preview:'预览调整',confirm:'确认调整',discard:'放弃预览',undo:'撤销上次确认',result:'已确认计划',draft:'调整预览',export:'导出已确认计划',copy:'复制文本',csv:'表格 CSV',ics:'日历 ICS',print:'打印或另存 PDF',copied:'已复制已确认计划。',sent:'已请求下载，请在浏览器中查看。',failed:'导出未完成，请检查浏览器权限后重试。',remember:'仅在此设备记住今天的计划',storageError:'无法读写本机记录，请检查浏览器存储权限。',clear:'清空计划',done:'已完成',finish:'标为完成',unlock:'取消完成',up:'上移',down:'下移',remove:'删除',keep:'保留',moved:'移动',newFixed:'新增固定',newTask:'新增任务',dropped:'移除',planned:'计划',free:'空档',short:'未安排',why:'连续空档不足。可上移优先任务、核实时长，或明天再排。',largest:'当时最长可用',badTime:'请使用 24 小时制，例如 09:00。',order:'结束时间须晚于开始时间。',bounds:'请填写工作窗口内的时间。',locked:'请保留已完成时段，或先取消完成。',overlap:'时段重叠，请调整冲突的起止时间。',badLength:'请填写大于零的整数分钟。',badGap:'请填写 0 到 1440 之间的整数分钟。',skip:'跳到主要内容',menu:'菜单',sample:'试排算例',restore:'恢复原计划',sampleName:'写方案',meeting:'临时会议',heading:'时间分块计划表',mainNav:'主导航',feedback:'反馈问题',time:'时间',name:'事项',kind:'类型',retry:'重试',back:'生成当天计划',faq:'常见问题',from:'开始',loading:'正在导出',credit:'由 ShipSite 构建',contact:'联系站主',example:'算例',before:'原时段',
  meetingName:'会议',handoff:'交接',dataCheck:'核对数据',mail:'回邮件',reschedule:'会议改到 13:30–14:50',pending:'输入已修改，请预览调整。',working:'正在安排时段…',noTime:'请填写起止时间',missingMinutes:'请填写任务时长',added:'新排入',exampleCredit:'本站原创算例：会议改期',exampleLabel:'改会算例',
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
