import type { CustomTemplate, ResumeData, TemplateField } from '@/types/resume'
import { t } from '@/types/resume'

const fieldContent = (field: TemplateField, data: ResumeData): string => {
  const b = data.basicInfo
  switch (field.key) {
    case 'name': return t(b.name) || '你的姓名'
    case 'jobIntent': return t(b.jobIntent)
    case 'phone': return b.phone
    case 'email': return b.email
    case 'city': return t(b.city)
    case 'education':
      return data.education.map((i) => `${t(i.school)} · ${t(i.major)} · ${i.degree}  ${i.startDate}—${i.endDate}${t(i.description) ? `\n${t(i.description)}` : ''}`).join('\n')
    case 'internships':
      return data.internships.map((i) => `${t(i.company)} · ${t(i.position)}  ${i.startDate}—${i.endDate}\n${t(i.description)}`).join('\n')
    case 'projects':
      return data.projects.map((p) => `${t(p.name)} · ${t(p.role)}  ${p.startDate}—${p.endDate}\n${t(p.description)}`).join('\n')
    case 'skills':
      return data.skills.map((s) => `${t(s.name)}${s.level ? `（${s.level}）` : ''}`).join('    ·    ')
    case 'certificates':
      return data.certificates.map((c) => `${t(c.name)}  ${c.date} ${t(c.issuer)}`).join('\n')
    default: return ''
  }
}

export default function CustomTemplatePreview({ template, data, mode = 'edit' }: { template: CustomTemplate; data: ResumeData; mode?: 'edit' | 'view' }) {
  return (
    <div
      id={mode === 'edit' ? 'resume-print-area' : 'resume-view-area'}
      data-resume-preview
      className={`resume-page relative ${mode === 'edit' ? 'shadow-[0_4px_30px_rgba(0,0,0,0.08)]' : ''}`}
      style={{ width: 794, height: 1123, backgroundColor: '#ffffff' }}
    >
      <img src={template.imageData} alt="模板背景" className="absolute inset-0 w-full h-full" style={{ objectFit: 'fill' }} />
      {template.fields.map((f) => {
        const content = fieldContent(f, data)
        if (!content) return null
        return (
          <div
            key={f.id}
            className="absolute whitespace-pre-wrap break-words"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              width: `${f.width}%`,
              fontSize: f.fontSize,
              color: f.color,
              fontWeight: f.bold ? 700 : 400,
              textAlign: f.align,
              lineHeight: f.lineHeight,
              fontFamily: data.style.fontFamily,
            }}
          >{content}</div>
        )
      })}
    </div>
  )
}
