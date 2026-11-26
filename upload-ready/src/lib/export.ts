import type { ResumeData } from '@/types/resume'
import { t } from '@/types/resume'

const safeName = (name: string) => name.replace(/[\\/:*?"<>|]/g, '_') || 'resume'

export const exportPDF = async (element: HTMLElement, title: string): Promise<void> => {
  const { jsPDF } = await import('jspdf')
  const html2canvas = (await import('html2canvas')).default

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
  })

  const imgWidth = 210
  const pageHeight = 297
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  const pdf = new jsPDF('p', 'mm', 'a4')

  let heightLeft = imgHeight
  let position = 0
  const imgData = canvas.toDataURL('image/jpeg', 0.98)

  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight

  while (heightLeft > 0) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  pdf.save(`${safeName(title)}.pdf`)
}

export const exportWord = async (data: ResumeData): Promise<void> => {
  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    AlignmentType,
    BorderStyle,
  } = await import('docx')

  const color = data.style.color
  const bodySize = data.style.fontSize === 'small' ? 18 : data.style.fontSize === 'large' ? 24 : 21
  const titleSize = bodySize + 8
  const sectionSize = bodySize + 3

  const run = (text: string, opts: Record<string, unknown> = {}) =>
    new TextRun({ text, font: 'Microsoft YaHei', size: bodySize, color: '333333', ...opts })

  const sectionTitle = (text: string) =>
    new Paragraph({
      children: [new TextRun({ text, bold: true, size: sectionSize, color })],
      spacing: { before: 240, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 4 } },
    })

  const children: (InstanceType<typeof Paragraph>)[] = []

  children.push(
    new Paragraph({
      children: [new TextRun({ text: t(data.basicInfo.name) || '姓名', bold: true, size: titleSize + 10, color })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    })
  )

  const contactParts = [
    data.basicInfo.jobIntent && `求职意向：${t(data.basicInfo.jobIntent)}`,
    data.basicInfo.phone && `电话：${data.basicInfo.phone}`,
    data.basicInfo.email && `邮箱：${data.basicInfo.email}`,
    data.basicInfo.city && `城市：${t(data.basicInfo.city)}`,
    data.basicInfo.gender && `性别：${data.basicInfo.gender}`,
  ].filter(Boolean) as string[]

  if (contactParts.length) {
    children.push(
      new Paragraph({
        children: [run(contactParts.join('  |  '), { size: bodySize - 2, color: '555555' })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
      })
    )
  }

  if (data.education.length) {
    children.push(sectionTitle('教育经历'))
    data.education.forEach((item) => {
      children.push(
        new Paragraph({
          children: [
            run(`${t(item.school)}  ·  ${t(item.major)}  ·  ${item.degree}`, { bold: true }),
            run(`   ${item.startDate} - ${item.endDate}`, { size: bodySize - 2, color: '666666' }),
          ],
          spacing: { before: 120, after: 40 },
        })
      )
      if (item.gpa) children.push(new Paragraph({ children: [run(`GPA：${item.gpa}`)], spacing: { after: 40 } }))
      if (t(item.description)) children.push(new Paragraph({ children: [run(t(item.description))], spacing: { after: 60 } }))
    })
  }

  const addSection = (title: string, blocks: { head: string; meta?: string; desc?: string }[]) => {
    if (!blocks.length) return
    children.push(sectionTitle(title))
    blocks.forEach((b) => {
      children.push(
        new Paragraph({
          children: [run(b.head, { bold: true }), run(`   ${b.meta || ''}`, { size: bodySize - 2, color: '666666' })],
          spacing: { before: 100, after: 40 },
        })
      )
      if (b.desc) children.push(new Paragraph({ children: [run(b.desc)], spacing: { after: 60 } }))
    })
  }

  addSection(
    '实习经历',
    data.internships.map((i) => ({
      head: `${t(i.company)} · ${t(i.position)}`,
      meta: `${i.startDate} - ${i.endDate}`,
      desc: t(i.description),
    }))
  )

  addSection(
    '项目经历',
    data.projects.map((p) => ({
      head: `${t(p.name)} · ${t(p.role)}`,
      meta: `${p.startDate} - ${p.endDate}${p.link ? `  ${p.link}` : ''}`,
      desc: t(p.description),
    }))
  )

  if (data.skills.length) {
    children.push(sectionTitle('技能特长'))
    children.push(
      new Paragraph({
        children: [
          run(
            data.skills.map((s) => `${t(s.name)}${s.level ? `（${s.level}）` : ''}`).join('    ·    ')
          ),
        ],
        spacing: { after: 60 },
      })
    )
  }

  if (data.certificates.length) {
    children.push(sectionTitle('证书奖项'))
    data.certificates.forEach((c) => {
      children.push(
        new Paragraph({
          children: [run(`${t(c.name)}`, { bold: true }), run(`   ${c.date}  ${t(c.issuer)}`, { size: bodySize - 2, color: '666666' })],
          spacing: { before: 80, after: 40 },
        })
      )
    })
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${safeName(t(data.title))}.docx`
  a.click()
  URL.revokeObjectURL(url)
}
