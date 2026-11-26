import { t } from '@/types/resume'
import type { ResumeData, ResumeStyle, Education, Internship, Project, Skill, Certificate } from '@/types/resume'
import { MODULE_KEYS, MODULE_LABELS } from '@/types/resume'
import { customTemplates } from '@/lib/storage'
import CustomTemplatePreview from './CustomTemplatePreview'

const spacingMap = {
  compact: { section: 'mt-3', item: 'mb-2', line: 'leading-tight' },
  normal: { section: 'mt-5', item: 'mb-3', line: 'leading-relaxed' },
  loose: { section: 'mt-7', item: 'mb-4', line: 'leading-loose' },
}
const fontSizeMap = { small: '11px', medium: '12.5px', large: '14px' }

const Title = ({ label, color, variant, dark = false }: { label: string; color: string; variant: ResumeStyle['template']; dark?: boolean }) => {
  const c = dark ? '#ffffff' : color
  if (variant === 'magazine') return <div className="flex items-baseline gap-2 mb-2 border-b border-slate-200 pb-1"><span className="text-[9px] font-bold text-slate-300">■</span><h3 className="text-[14px] font-bold uppercase tracking-[0.15em]" style={{ color: c }}>{label}</h3></div>
  if (variant === 'timeline') return <div className="mb-2 flex items-center gap-2"><span className="w-2 h-2 rounded-full border-2" style={{ borderColor: c }} /><h3 className="text-[13px] font-bold tracking-wide" style={{ color: c }}>{label}</h3><span className="flex-1 h-px" style={{ backgroundColor: `${c}25` }} /></div>
  if (variant === 'card') return <div className="mb-2.5"><h3 className="text-[13px] font-bold inline-block px-2.5 py-1 rounded" style={{ color: '#fff', backgroundColor: color }}>{label}</h3></div>
  if (variant === 'creative') return <div className="flex items-center gap-2 mb-2"><span className="w-1.5 h-4 rounded-full" style={{ backgroundColor: c }} /><h3 className="text-[13px] font-bold tracking-wide" style={{ color: c }}>{label}</h3><span className="flex-1 h-px" style={{ backgroundColor: `${c}30` }} /></div>
  if (variant === 'professional' || variant === 'sidebar') return <div className="mb-2 pb-1 border-b-2" style={{ borderColor: c }}><h3 className="text-[13px] font-bold tracking-widest" style={{ color: c }}>{label}</h3></div>
  if (variant === 'portfolio') return <div className="mb-3 flex items-center gap-2"><h3 className="text-[15px] font-black tracking-tight uppercase" style={{ color: c }}>{label}</h3><span className="flex-1 h-1 rounded" style={{ backgroundColor: `${c}20` }} /></div>
  return <div className="mb-2"><h3 className="text-[13px] font-semibold tracking-widest" style={{ color: c }}><span className="inline-block w-5 h-0.5 align-middle mr-2" style={{ backgroundColor: c }} />{label}</h3></div>
}

const Contact = ({ data, color, dark = false }: { data: ResumeData; color: string; dark?: boolean }) => {
  const items = [
    data.basicInfo.phone, data.basicInfo.email, t(data.basicInfo.city),
    data.basicInfo.gender, data.basicInfo.birthday, data.basicInfo.political, data.basicInfo.website,
  ].filter(Boolean)
  if (!items.length) return null
  return (
    <div className={`flex flex-wrap ${dark ? 'text-white/80' : 'text-slate-600'} text-[10.5px] gap-x-3 gap-y-1`}>
      {items.map((v, i) => <span key={i} className="whitespace-nowrap">{i > 0 && <span style={{ color: dark ? '#ffffff55' : `${color}99` }}> · </span>}{v}</span>)}
    </div>
  )
}

type Opts = { color: string; variant: ResumeStyle['template']; sp: (typeof spacingMap)[keyof typeof spacingMap]; dark?: boolean; sectionClass?: string }

const EduBlock = ({ items, o }: { items: Education[]; o: Opts }) => items.length ? (
  <section className={o.sectionClass || o.sp.section} key="edu">
    <Title label="教育经历" {...o} />
    {items.map((i) => (
      <div key={i.id} className={o.sp.item}>
        <div className="flex justify-between items-baseline gap-2"><span className={`font-semibold ${o.dark ? 'text-white' : 'text-slate-900'}`}>{t(i.school)}</span><span className={`text-[10px] shrink-0 ${o.dark ? 'text-white/60' : 'text-slate-500'}`}>{i.startDate} — {i.endDate}</span></div>
        <div className="flex justify-between items-baseline gap-2 mt-0.5"><span className={o.dark ? 'text-white/85' : 'text-slate-700'}>{t(i.major)} · {i.degree}</span>{i.gpa && <span className={`text-[10px] ${o.dark ? 'text-white/60' : 'text-slate-500'}`}>GPA {i.gpa}</span>}</div>
        {t(i.description) && <p className={`mt-1 ${o.dark ? 'text-white/75' : 'text-slate-600'} ${o.sp.line}`}>{t(i.description)}</p>}
      </div>
    ))}
  </section>
) : null

const IntBlock = ({ items, o }: { items: Internship[]; o: Opts }) => items.length ? (
  <section className={o.sectionClass || o.sp.section} key="int">
    <Title label="实习经历" {...o} />
    {items.map((i) => (
      <div key={i.id} className={o.sp.item}>
        <div className="flex justify-between items-baseline gap-2"><span className={`font-semibold ${o.dark ? 'text-white' : 'text-slate-900'}`}>{t(i.company)} · {t(i.position)}</span><span className={`text-[10px] shrink-0 ${o.dark ? 'text-white/60' : 'text-slate-500'}`}>{i.startDate} — {i.endDate}</span></div>
        {t(i.description) && <p className={`mt-1 whitespace-pre-line ${o.dark ? 'text-white/75' : 'text-slate-600'} ${o.sp.line}`}>{t(i.description)}</p>}
      </div>
    ))}
  </section>
) : null

const ProjBlock = ({ items, o }: { items: Project[]; o: Opts }) => items.length ? (
  <section className={o.sectionClass || o.sp.section} key="proj">
    <Title label="项目经历" {...o} />
    {items.map((i) => (
      <div key={i.id} className={o.sp.item}>
        <div className="flex justify-between items-baseline gap-2"><span className={`font-semibold ${o.dark ? 'text-white' : 'text-slate-900'}`}>{t(i.name)} · {t(i.role)}</span><span className={`text-[10px] shrink-0 ${o.dark ? 'text-white/60' : 'text-slate-500'}`}>{i.startDate} — {i.endDate}</span></div>
        {t(i.description) && <p className={`mt-1 whitespace-pre-line ${o.dark ? 'text-white/75' : 'text-slate-600'} ${o.sp.line}`}>{t(i.description)}</p>}
        {i.link && <p className="mt-0.5 text-[10px] break-all" style={{ color: o.color }}>{i.link}</p>}
      </div>
    ))}
  </section>
) : null

const SkillBlock = ({ items, o }: { items: Skill[]; o: Opts }) => items.length ? (
  <section className={o.sectionClass || o.sp.section} key="skill">
    <Title label="技能特长" {...o} />
    <div className="flex flex-wrap gap-x-3 gap-y-1.5">
      {items.map((i) => (
        <span key={i.id} className={`inline-flex items-center gap-1 ${o.dark ? 'text-white/90' : 'text-slate-700'}`}>
          <span className="w-1 h-1 rounded-full" style={{ backgroundColor: o.color }} />{t(i.name)}{i.level && <span className={o.dark ? 'text-white/50 text-[10px]' : 'text-slate-400 text-[10px]'}>({i.level})</span>}
        </span>
      ))}
    </div>
  </section>
) : null

const CertBlock = ({ items, o }: { items: Certificate[]; o: Opts }) => items.length ? (
  <section className={o.sectionClass || o.sp.section} key="cert">
    <Title label="证书奖项" {...o} />
    {items.map((i) => (
      <div key={i.id} className={`flex justify-between items-baseline gap-2 ${o.sp.item}`}>
        <span className={o.dark ? 'text-white/90' : 'text-slate-800'}>{t(i.name)}{t(i.issuer) && <span className={o.dark ? 'text-white/60' : 'text-slate-500'}> · {t(i.issuer)}</span>}</span>
        <span className={`text-[10px] shrink-0 ${o.dark ? 'text-white/60' : 'text-slate-500'}`}>{i.date}</span>
      </div>
    ))}
  </section>
) : null

const AllBlocks = ({ data, o, order = ['edu', 'int', 'proj', 'skill', 'cert'] }: { data: ResumeData; o: Opts; order?: string[] }) => (
  <>
    {order.includes('edu') && <EduBlock items={data.education} o={o} />}
    {order.includes('int') && <IntBlock items={data.internships} o={o} />}
    {order.includes('proj') && <ProjBlock items={data.projects} o={o} />}
    {order.includes('skill') && <SkillBlock items={data.skills} o={o} />}
    {order.includes('cert') && <CertBlock items={data.certificates} o={o} />}
  </>
)

export default function ResumePreview({ data, mode = 'edit' }: { data: ResumeData; mode?: 'edit' | 'view' }) {
  const { style } = data

  if (style.template === 'custom') {
    const tpl = customTemplates.get(style.customTemplateId)
    if (tpl) return <CustomTemplatePreview template={tpl} data={data} mode={mode} />
  }

  const sp = spacingMap[style.spacing]
  const color = style.color
  const baseSize = fontSizeMap[style.fontSize]
  const photo = data.photo ? <img src={data.photo} alt="证件照" className="shrink-0 object-cover" style={{ width: 92, height: 122, border: `2px solid ${['card', 'creative', 'portfolio'].includes(style.template) ? '#ffffff' : color}`, borderRadius: ['card', 'creative', 'portfolio'].includes(style.template) ? 8 : 2 }} /> : null

  const o: Opts = { color, variant: style.template, sp }
  const sectionClass = `${sp.section} break-inside-avoid ${style.template === 'card' ? 'bg-white rounded-lg p-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)]' : style.template === 'timeline' ? 'pl-7 relative' : ''}`
  const stdO = { ...o, sectionClass }

  const outer = (children: React.ReactNode, bg = '#ffffff', pad = '56px 60px') => (
    <div
      id={mode === 'edit' ? 'resume-print-area' : 'resume-view-area'}
      data-resume-preview
      className={`resume-page text-slate-800 relative ${mode === 'edit' ? 'shadow-[0_4px_30px_rgba(0,0,0,0.08)]' : ''}`}
      style={{ fontFamily: style.fontFamily, fontSize: baseSize, lineHeight: style.lineHeight, width: '794px', minHeight: '1123px', padding: pad, backgroundColor: bg }}
    >{children}<div className="sr-only">{MODULE_LABELS.education}</div></div>
  )

  if (style.template === 'sidebar') {
    return outer(
      <div className="flex -mx-[56px] -my-[56px] min-h-[1123px]">
        <aside className="w-[248px] shrink-0 p-8 text-white" style={{ backgroundColor: color }}>
          {photo && <div className="mb-5">{photo}</div>}
          <h1 className="text-[26px] font-bold leading-tight">{t(data.basicInfo.name) || '你的姓名'}</h1>
          {t(data.basicInfo.jobIntent) && <p className="text-[11px] mt-1 text-white/80">{t(data.basicInfo.jobIntent)}</p>}
          <div className="my-4 h-px bg-white/25" />
          <div className="space-y-1 text-[10px] text-white/85 break-all">
            {data.basicInfo.phone && <p>电　话　{data.basicInfo.phone}</p>}
            {data.basicInfo.email && <p>邮　箱　{data.basicInfo.email}</p>}
            {t(data.basicInfo.city) && <p>城　市　{t(data.basicInfo.city)}</p>}
            {data.basicInfo.website && <p>主　页　{data.basicInfo.website}</p>}
          </div>
          <div className="my-4 h-px bg-white/25" />
          <EduBlock items={data.education} o={{ ...o, dark: true, sp: { ...sp, section: 'mt-0 mb-4' } }} />
          <SkillBlock items={data.skills} o={{ ...o, dark: true, sp: { ...sp, section: 'mt-4 mb-2' } }} />
          <CertBlock items={data.certificates} o={{ ...o, dark: true, sp: { ...sp, section: 'mt-4 mb-2' } }} />
        </aside>
        <div className="flex-1 p-8 min-w-0">
          <h2 className="text-[11px] font-bold tracking-[0.3em] mb-5" style={{ color }}>PERSONAL STATEMENT</h2>
          <p className="text-slate-600 leading-relaxed mb-4">
            {t(data.basicInfo.jobIntent) ? `求职意向：${t(data.basicInfo.jobIntent)}。` : ''}
            具备扎实的专业基础与实践经验，学习能力强，善于团队协作。期待在新的岗位上持续成长并创造价值。
          </p>
          <IntBlock items={data.internships} o={stdO} />
          <ProjBlock items={data.projects} o={stdO} />
        </div>
      </div>, '#ffffff', '0px'
    )
  }

  if (style.template === 'compact') {
    const header = (
      <div className="flex justify-between items-end gap-4 pb-3 mb-2 border-b-4" style={{ borderColor: color }}>
        <div><h1 className="text-[24px] font-black tracking-tight" style={{ color }}>{t(data.basicInfo.name) || '你的姓名'}</h1>
          {t(data.basicInfo.jobIntent) && <p className="text-[12px] font-semibold text-slate-600 mt-0.5">{t(data.basicInfo.jobIntent)}</p>}</div>
        <Contact data={data} color={color} />
      </div>
    )
    return outer(
      <>
        {header}
        <div className="grid grid-cols-2 gap-x-7 items-start">
          <div><EduBlock items={data.education} o={stdO} /><ProjBlock items={data.projects} o={stdO} /></div>
          <div><IntBlock items={data.internships} o={stdO} /><SkillBlock items={data.skills} o={stdO} /><CertBlock items={data.certificates} o={stdO} /></div>
        </div>
      </>
    )
  }

  if (style.template === 'portfolio') {
    return outer(
      <>
        <div className="-mx-[56px] -mt-[56px] p-9 mb-8 text-white flex items-center justify-between" style={{ background: `linear-gradient(120deg, ${color}, ${color}cc)` }}>
          <div><h1 className="text-[38px] font-black tracking-tight leading-none">{t(data.basicInfo.name) || '你的姓名'}</h1>
            <p className="text-[14px] mt-2 text-white/85">{t(data.basicInfo.jobIntent)}</p>
            <div className="mt-3 text-[10.5px] text-white/80 flex flex-wrap gap-x-4 gap-y-1"><Contact data={data} color="#ffffff" dark /></div>
          </div>
          {photo && <div className="rounded-lg overflow-hidden" style={{ width: 110, height: 145 }}>{photo}</div>}
        </div>
        <ProjBlock items={data.projects} o={{ ...o, sp: { ...sp, section: 'mt-0 mb-5' } }} />
        <IntBlock items={data.internships} o={stdO} />
        <div className="grid grid-cols-2 gap-7 mt-5">
          <EduBlock items={data.education} o={stdO} />
          <div><SkillBlock items={data.skills} o={stdO} /><CertBlock items={data.certificates} o={stdO} /></div>
        </div>
      </>
    )
  }

  // 标准布局：minimal / professional / creative / magazine / timeline / card
  const header = (
    <header
      className={style.template === 'creative' ? 'pb-4 mb-1' : style.template === 'card' ? 'pb-4 mb-2 p-4 rounded-lg' : 'pb-3 mb-1 border-b-2'}
      style={{ borderColor: ['creative', 'card'].includes(style.template) ? 'transparent' : color, backgroundColor: style.template === 'card' ? `${color}0D` : 'transparent' }}
    >
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-bold leading-tight" style={{ color: style.template === 'minimal' ? '#1e293b' : color, fontSize: style.template === 'magazine' ? 34 : 26, letterSpacing: style.template === 'magazine' ? '-0.02em' : '0.02em' }}>
            {t(data.basicInfo.name) || '你的姓名'}
          </h1>
          {t(data.basicInfo.jobIntent) && <p className="text-[12px] mt-1 font-medium" style={{ color }}>{style.template === 'magazine' ? '— ' : ''}{t(data.basicInfo.jobIntent)}</p>}
        </div>
        {style.template === 'creative' && !photo && <div className="flex gap-1.5 items-center"><span className="w-8 h-1.5 rounded-full" style={{ backgroundColor: color }} /><span className="w-4 h-1.5 rounded-full" style={{ backgroundColor: `${color}55` }} /><span className="w-2 h-1.5 rounded-full" style={{ backgroundColor: `${color}33` }} /></div>}
        {photo && style.template !== 'timeline' && photo}
      </div>
      <div className="mt-3"><Contact data={data} color={color} /></div>
    </header>
  )

  const groups: string[][] = []
  if (style.layout === 'double') {
    groups.push(['edu', 'proj'], ['int', 'skill', 'cert'])
  } else {
    let current: string[] = []
    ;(['edu', 'int', 'proj', 'skill', 'cert'] as const).forEach((key) => {
      const moduleKey = MODULE_KEYS.filter((k) => k !== 'basicInfo')[['edu', 'int', 'proj', 'skill', 'cert'].indexOf(key)]
      if (moduleKey && style.pageBreaks.includes(moduleKey)) {
        if (current.length) groups.push(current)
        current = [key]
      } else current.push(key)
    })
    if (current.length) groups.push(current)
    if (!groups.length) groups.push(['edu', 'int', 'proj', 'skill', 'cert'])
  }

  return outer(
    <>
      {style.template === 'magazine' && <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: color }} />}
      {style.template === 'timeline' && <div className="absolute top-14 bottom-14 left-[58px] w-px" style={{ backgroundColor: `${color}30` }} />}
      {header}
      <div className={style.layout === 'double' ? 'grid grid-cols-2 gap-x-8 items-start' : ''}>
        {groups.map((group, i) => (
          <div key={i} className={i > 0 && style.layout === 'double' ? '' : style.pageBreaks.length && i > 0 ? 'page-break-before mt-0' : ''}>
            <AllBlocks data={data} o={stdO} order={group} />
          </div>
        ))}
      </div>
      {style.pageBreaks.length > 0 && style.layout !== 'double' && <style>{`.page-break-before { break-before: page; page-break-before: always; padding-top: 56px; }`}</style>}
    </>,
    style.template === 'card' ? '#F8FAFC' : '#ffffff',
    style.template === 'card' ? '48px 50px' : '56px 60px'
  )
}
