import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Check, Upload } from 'lucide-react'
import { COLOR_THEMES, FONTS, TEMPLATES } from '@/lib/resume-data'
import { MODULE_KEYS, MODULE_LABELS } from '@/types/resume'
import type { ResumeData, ResumeStyle } from '@/types/resume'

type Props = {
  data: ResumeData
  onChange: (style: ResumeStyle) => void
  onOpenMarket: () => void
  customTemplateName?: string
}

const SegButton = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`flex-1 h-8 text-[12px] rounded-md border transition-colors cursor-pointer ${
      active ? 'border-transparent text-white font-medium' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
    }`}
    style={active ? { backgroundColor: 'var(--resume-color)' } : undefined}
  >
    {children}
  </button>
)

export default function StylePanel({ data, onChange, onOpenMarket, customTemplateName }: Props) {
  const style = data.style
  const patch = (partial: Partial<ResumeStyle>) => onChange({ ...style, ...partial })

  const toggleBreak = (key: string) => {
    const breaks = style.pageBreaks.includes(key)
      ? style.pageBreaks.filter((k) => k !== key)
      : [...style.pageBreaks, key]
    patch({ pageBreaks: breaks })
  }

  return (
    <div className="space-y-5" style={{ '--resume-color': style.color } as React.CSSProperties}>
      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">模板</Label>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => patch({ template: tpl.id })}
              className={`relative p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                style.template === tpl.id ? 'border-2 shadow-sm' : 'border-slate-200 hover:border-slate-300'
              }`}
              style={style.template === tpl.id ? { borderColor: style.color } : undefined}
            >
              <div className={`h-12 rounded mb-2 overflow-hidden gap-1 p-1.5 bg-slate-50 ${
                tpl.id === 'card' ? 'flex flex-col' :
                tpl.id === 'magazine' || tpl.id === 'professional' ? 'flex flex-col' :
                tpl.id === 'minimal' ? 'flex flex-col justify-center' : 'flex flex-col'
              }`}>
                {tpl.id === 'magazine' ? (
                  <>
                    <div className="h-2 w-2/3 rounded-sm" style={{ backgroundColor: style.color }} />
                    <div className="grid grid-cols-2 gap-0.5 mt-0.5">
                      <div className="h-0.5 bg-slate-300" /><div className="h-0.5 bg-slate-300" />
                      <div className="h-0.5 bg-slate-200" /><div className="h-0.5 bg-slate-200" />
                    </div>
                  </>
                ) : tpl.id === 'timeline' ? (
                  <div className="flex gap-1 h-full">
                    <div className="w-0.5 h-full" style={{ backgroundColor: `${style.color}80` }} />
                    <div className="flex-1 space-y-1 pt-0.5">
                      <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full" style={{ backgroundColor: style.color }} /><span className="h-0.5 w-10 bg-slate-300" /></div>
                      <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full" style={{ backgroundColor: style.color }} /><span className="h-0.5 w-12 bg-slate-200" /></div>
                      <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full" style={{ backgroundColor: style.color }} /><span className="h-0.5 w-8 bg-slate-200" /></div>
                    </div>
                  </div>
                ) : tpl.id === 'card' ? (
                  <>
                    <div className="h-1.5 w-1/2 rounded" style={{ backgroundColor: style.color }} />
                    <div className="h-3 rounded bg-white border border-slate-200 shadow-sm" />
                    <div className="h-3 rounded bg-white border border-slate-200 shadow-sm" />
                  </>
                ) : tpl.id === 'sidebar' ? (
                  <div className="flex gap-0.5 h-full">
                    <div className="w-1/3 rounded-sm p-1 space-y-1" style={{ backgroundColor: style.color }}>
                      <div className="h-0.5 w-full bg-white/70" /><div className="h-0.5 w-3/4 bg-white/50" /><div className="h-0.5 w-full bg-white/50" />
                    </div>
                    <div className="flex-1 space-y-1 pt-0.5"><div className="h-0.5 w-full bg-slate-300" /><div className="h-0.5 w-4/5 bg-slate-200" /><div className="h-0.5 w-full bg-slate-200" /></div>
                  </div>
                ) : tpl.id === 'compact' ? (
                  <div className="h-full grid grid-cols-2 gap-0.5">
                    <div className="space-y-0.5"><div className="h-1 w-full rounded-sm" style={{ backgroundColor: style.color }} /><div className="h-0.5 bg-slate-300" /><div className="h-0.5 bg-slate-200" /></div>
                    <div className="space-y-0.5"><div className="h-1 w-full rounded-sm" style={{ backgroundColor: style.color }} /><div className="h-0.5 bg-slate-300" /><div className="h-0.5 bg-slate-200" /></div>
                  </div>
                ) : tpl.id === 'portfolio' ? (
                  <div className="h-full flex flex-col gap-0.5">
                    <div className="h-4 rounded-sm" style={{ backgroundColor: style.color }} />
                    <div className="grid grid-cols-2 gap-0.5 flex-1"><div className="rounded-sm bg-slate-200" /><div className="space-y-0.5"><div className="h-0.5 bg-slate-300" /><div className="h-0.5 bg-slate-200" /></div></div>
                  </div>
                ) : (
                  <>
                    <div className="h-1.5 w-1/2 rounded" style={{ backgroundColor: style.color }} />
                    <div className="h-0.5 w-full bg-slate-300" />
                    <div className="h-0.5 w-4/5 bg-slate-300" />
                    <div className="h-0.5 w-full mt-1 bg-slate-200" />
                    <div className="h-0.5 w-3/4 bg-slate-200" />
                  </>
                )}
              </div>
              <div className="text-[11px] font-medium text-slate-700 flex items-center gap-1">
                {tpl.name}
                {style.template === tpl.id && <Check className="w-3 h-3" style={{ color: style.color }} />}
              </div>
              <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">{tpl.desc}</div>
            </button>
          ))}
        </div>
        <button onClick={onOpenMarket} className="w-full mt-2 h-9 rounded-lg border border-dashed border-[#0EA5E9] bg-sky-50/40 text-[#0369A1] text-[12px] font-medium hover:bg-sky-50 transition-colors cursor-pointer flex items-center justify-center gap-1.5">
          <Upload className="w-3.5 h-3.5" /> {customTemplateName ? `当前：${customTemplateName} · 点击更换` : '上传 / 选择自定义模板'}
        </button>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">配色主题</Label>
        <div className="flex flex-wrap gap-2">
          {COLOR_THEMES.map((theme) => (
            <button
              key={theme.value}
              onClick={() => patch({ color: theme.value })}
              title={theme.name}
              className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                style.color === theme.value ? 'border-slate-700 scale-110' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: theme.value }}
            >
              {style.color === theme.value && <Check className="w-3.5 h-3.5 text-white" />}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">字体</Label>
        <div className="space-y-1.5">
          {FONTS.map((font) => (
            <button
              key={font.value}
              onClick={() => patch({ fontFamily: font.value })}
              className={`w-full text-left px-3 py-2 rounded-md border text-[12px] transition-colors cursor-pointer ${
                style.fontFamily === font.value ? 'border-slate-400 bg-slate-50 font-medium' : 'border-slate-200 hover:bg-slate-50'
              }`}
              style={{ fontFamily: font.value }}
            >
              {font.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">字号</Label>
        <div className="flex gap-2">
          <SegButton active={style.fontSize === 'small'} onClick={() => patch({ fontSize: 'small' })}>紧凑</SegButton>
          <SegButton active={style.fontSize === 'medium'} onClick={() => patch({ fontSize: 'medium' })}>标准</SegButton>
          <SegButton active={style.fontSize === 'large'} onClick={() => patch({ fontSize: 'large' })}>宽松</SegButton>
        </div>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">行高 <span className="text-slate-400">{style.lineHeight.toFixed(1)}</span></Label>
        <input
          type="range"
          min="1.2"
          max="2"
          step="0.1"
          value={style.lineHeight}
          onChange={(e) => patch({ lineHeight: Number(e.target.value) })}
          className="w-full accent-slate-700 cursor-pointer"
        />
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">间距</Label>
        <div className="flex gap-2">
          <SegButton active={style.spacing === 'compact'} onClick={() => patch({ spacing: 'compact' })}>紧凑</SegButton>
          <SegButton active={style.spacing === 'normal'} onClick={() => patch({ spacing: 'normal' })}>标准</SegButton>
          <SegButton active={style.spacing === 'loose'} onClick={() => patch({ spacing: 'loose' })}>宽松</SegButton>
        </div>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">布局</Label>
        <div className="flex gap-2">
          <SegButton active={style.layout === 'single'} onClick={() => patch({ layout: 'single' })}>单栏</SegButton>
          <SegButton active={style.layout === 'double'} onClick={() => patch({ layout: 'double' })}>双栏</SegButton>
        </div>
      </div>

      <div>
        <Label className="text-[12px] text-slate-600 mb-2 block">分页控制 · 在模块前另起一页</Label>
        <div className="space-y-2 border border-slate-200 rounded-lg p-3">
          {MODULE_KEYS.filter((k) => k !== 'basicInfo').map((key) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-[12px] text-slate-700">{MODULE_LABELS[key]}</span>
              <Switch
                checked={style.pageBreaks.includes(key)}
                onCheckedChange={() => toggleBreak(key)}
                className="cursor-pointer"
              />
            </div>
          ))}
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5">开启后该模块将从新的一页开始（PDF 导出时生效）</p>
      </div>
    </div>
  )
}
