import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { t } from '@/types/resume'
import type { ResumeData } from '@/types/resume'
import PhotoCropper from './PhotoCropper'

type Props = {
  data: ResumeData
  onChange: (data: ResumeData) => void
}

const uid = () => Math.random().toString(36).slice(2, 9)

const Field = ({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) => (
  <div className="space-y-1.5">
    <Label className="text-[12px] text-slate-600">{label}</Label>
    <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-9 text-[13px]" />
  </div>
)

const AreaField = ({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) => (
  <div className="space-y-1.5">
    <Label className="text-[12px] text-slate-600">{label}</Label>
    <Textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} className="text-[13px] resize-y" />
  </div>
)

const ItemCard = ({ index, title, onRemove, children }: { index: number; title: string; onRemove: () => void; children: React.ReactNode }) => (
  <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
    <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-100">
      <div className="flex items-center gap-2 text-[12px] font-medium text-slate-700">
        <GripVertical className="w-3.5 h-3.5 text-slate-300" />
        {title} {index + 1}
      </div>
      <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-red-500 cursor-pointer" onClick={onRemove}>
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
    <div className="p-3 space-y-3">{children}</div>
  </div>
)

const AddButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <Button variant="outline" size="sm" onClick={onClick} className="w-full border-dashed cursor-pointer text-[12px] h-9">
    <Plus className="w-3.5 h-3.5 mr-1" /> {label}
  </Button>
)

export default function EditorForms({ data, onChange }: Props) {
  const patch = (partial: Partial<ResumeData>) => onChange({ ...data, ...partial, updatedAt: new Date().toISOString() })

  const setBasic = (key: keyof ResumeData['basicInfo'], value: string) => patch({ basicInfo: { ...data.basicInfo, [key]: value } })

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-[14px]">基本信息</CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[12px] text-slate-600">证件照（选填 · 3:4）</Label>
            <PhotoCropper value={data.photo || ''} onChange={(v) => patch({ photo: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
          <Field label="姓名" value={t(data.basicInfo.name)} onChange={(v) => setBasic('name', v)} placeholder="你的姓名" />
          <Field label="求职意向" value={t(data.basicInfo.jobIntent)} onChange={(v) => setBasic('jobIntent', v)} placeholder="如：产品经理" />
          <Field label="手机号" value={data.basicInfo.phone} onChange={(v) => setBasic('phone', v)} placeholder="138-0000-0000" />
          <Field label="邮箱" value={data.basicInfo.email} onChange={(v) => setBasic('email', v)} placeholder="name@example.com" />
          <Field label="城市" value={t(data.basicInfo.city)} onChange={(v) => setBasic('city', v)} placeholder="如：北京" />
          <Field label="性别" value={data.basicInfo.gender} onChange={(v) => setBasic('gender', v)} placeholder="选填" />
          <Field label="出生年月" value={data.basicInfo.birthday} onChange={(v) => setBasic('birthday', v)} placeholder="如：2002-09" />
          <Field label="政治面貌" value={data.basicInfo.political} onChange={(v) => setBasic('political', v)} placeholder="选填" />
          <div className="col-span-2"><Field label="个人主页 / 作品集" value={data.basicInfo.website} onChange={(v) => setBasic('website', v)} placeholder="选填" /></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <CardTitle className="text-[14px]">教育经历</CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          {data.education.map((item, i) => (
            <ItemCard key={item.id} index={i} title="教育经历" onRemove={() => patch({ education: data.education.filter((_, j) => j !== i) })}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="学校" value={t(item.school)} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, school: v } : x) })} />
                <Field label="专业" value={t(item.major)} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, major: v } : x) })} />
                <Field label="学历" value={item.degree} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, degree: v } : x) })} placeholder="本科 / 硕士" />
                <Field label="GPA" value={item.gpa} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, gpa: v } : x) })} placeholder="选填" />
                <Field label="入学时间" value={item.startDate} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, startDate: v } : x) })} placeholder="2020-09" />
                <Field label="毕业时间" value={item.endDate} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, endDate: v } : x) })} placeholder="2024-06" />
              </div>
              <AreaField label="描述 / 主修课程" value={t(item.description)} onChange={(v) => patch({ education: data.education.map((x, j) => j === i ? { ...x, description: v } : x) })} rows={2} />
            </ItemCard>
          ))}
          <AddButton label="添加教育经历" onClick={() => patch({ education: [...data.education, { id: uid(), school: '', major: '', degree: '本科', startDate: '', endDate: '', gpa: '', description: '' }] })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4 border-b"><CardTitle className="text-[14px]">实习经历</CardTitle></CardHeader>
        <CardContent className="p-4 space-y-3">
          {data.internships.map((item, i) => (
            <ItemCard key={item.id} index={i} title="实习" onRemove={() => patch({ internships: data.internships.filter((_, j) => j !== i) })}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="公司" value={t(item.company)} onChange={(v) => patch({ internships: data.internships.map((x, j) => j === i ? { ...x, company: v } : x) })} />
                <Field label="岗位" value={t(item.position)} onChange={(v) => patch({ internships: data.internships.map((x, j) => j === i ? { ...x, position: v } : x) })} />
                <Field label="开始时间" value={item.startDate} onChange={(v) => patch({ internships: data.internships.map((x, j) => j === i ? { ...x, startDate: v } : x) })} placeholder="2023-07" />
                <Field label="结束时间" value={item.endDate} onChange={(v) => patch({ internships: data.internships.map((x, j) => j === i ? { ...x, endDate: v } : x) })} placeholder="2023-10" />
              </div>
              <AreaField label="工作内容与成果" value={t(item.description)} onChange={(v) => patch({ internships: data.internships.map((x, j) => j === i ? { ...x, description: v } : x) })} placeholder="建议用数据量化成果" rows={4} />
            </ItemCard>
          ))}
          <AddButton label="添加实习经历" onClick={() => patch({ internships: [...data.internships, { id: uid(), company: '', position: '', startDate: '', endDate: '', description: '' }] })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4 border-b"><CardTitle className="text-[14px]">项目经历</CardTitle></CardHeader>
        <CardContent className="p-4 space-y-3">
          {data.projects.map((item, i) => (
            <ItemCard key={item.id} index={i} title="项目" onRemove={() => patch({ projects: data.projects.filter((_, j) => j !== i) })}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="项目名称" value={t(item.name)} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, name: v } : x) })} />
                <Field label="担任角色" value={t(item.role)} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, role: v } : x) })} />
                <Field label="开始时间" value={item.startDate} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, startDate: v } : x) })} />
                <Field label="结束时间" value={item.endDate} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, endDate: v } : x) })} />
                <div className="col-span-2"><Field label="项目链接" value={item.link} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, link: v } : x) })} placeholder="选填" /></div>
              </div>
              <AreaField label="项目描述" value={t(item.description)} onChange={(v) => patch({ projects: data.projects.map((x, j) => j === i ? { ...x, description: v } : x) })} rows={4} />
            </ItemCard>
          ))}
          <AddButton label="添加项目经历" onClick={() => patch({ projects: [...data.projects, { id: uid(), name: '', role: '', startDate: '', endDate: '', link: '', description: '' }] })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4 border-b"><CardTitle className="text-[14px]">技能特长</CardTitle></CardHeader>
        <CardContent className="p-4 space-y-3">
          {data.skills.map((item, i) => (
            <div key={item.id} className="flex items-center gap-2">
              <Input value={t(item.name)} onChange={(e) => patch({ skills: data.skills.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} placeholder="技能名称" className="h-9 text-[13px] flex-1" />
              <Input value={item.level} onChange={(e) => patch({ skills: data.skills.map((x, j) => j === i ? { ...x, level: e.target.value } : x) })} placeholder="熟练度" className="h-9 text-[13px] w-24" />
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 cursor-pointer" onClick={() => patch({ skills: data.skills.filter((_, j) => j !== i) })}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          ))}
          <AddButton label="添加技能" onClick={() => patch({ skills: [...data.skills, { id: uid(), name: '', level: '' }] })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 px-4 border-b"><CardTitle className="text-[14px]">证书奖项</CardTitle></CardHeader>
        <CardContent className="p-4 space-y-3">
          {data.certificates.map((item, i) => (
            <ItemCard key={item.id} index={i} title="证书" onRemove={() => patch({ certificates: data.certificates.filter((_, j) => j !== i) })}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="证书 / 奖项名称" value={t(item.name)} onChange={(v) => patch({ certificates: data.certificates.map((x, j) => j === i ? { ...x, name: v } : x) })} />
                <Field label="获得时间" value={item.date} onChange={(v) => patch({ certificates: data.certificates.map((x, j) => j === i ? { ...x, date: v } : x) })} placeholder="2022-12" />
                <div className="col-span-2"><Field label="颁发机构" value={t(item.issuer)} onChange={(v) => patch({ certificates: data.certificates.map((x, j) => j === i ? { ...x, issuer: v } : x) })} placeholder="选填" /></div>
              </div>
            </ItemCard>
          ))}
          <AddButton label="添加证书奖项" onClick={() => patch({ certificates: [...data.certificates, { id: uid(), name: '', date: '', issuer: '' }] })} />
        </CardContent>
      </Card>
    </div>
  )
}
