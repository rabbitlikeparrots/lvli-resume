export type LText = string | { zh: string; en?: string }

export const t = (value: LText | undefined): string => {
  if (!value) return ''
  return typeof value === 'string' ? value : value.zh || ''
}

export interface BasicInfo {
  name: LText
  gender: string
  phone: string
  email: string
  city: LText
  jobIntent: LText
  birthday: string
  political: string
  website: string
}

export interface Education {
  id: string
  school: LText
  major: LText
  degree: string
  startDate: string
  endDate: string
  gpa: string
  description: LText
}

export interface Internship {
  id: string
  company: LText
  position: LText
  startDate: string
  endDate: string
  description: LText
}

export interface Project {
  id: string
  name: LText
  role: LText
  startDate: string
  endDate: string
  link: string
  description: LText
}

export interface Skill {
  id: string
  name: LText
  level: string
}

export interface Certificate {
  id: string
  name: LText
  date: string
  issuer: LText
}

export type TemplateId = 'minimal' | 'professional' | 'creative' | 'magazine' | 'timeline' | 'card' | 'sidebar' | 'compact' | 'portfolio' | 'custom'

export type FieldKey = 'name' | 'jobIntent' | 'phone' | 'email' | 'city' | 'education' | 'internships' | 'projects' | 'skills' | 'certificates'

export const FIELD_LABELS: Record<FieldKey, string> = {
  name: '姓名',
  jobIntent: '求职意向',
  phone: '电话',
  email: '邮箱',
  city: '城市',
  education: '教育经历',
  internships: '实习经历',
  projects: '项目经历',
  skills: '技能特长',
  certificates: '证书奖项',
}

export interface TemplateField {
  id: string
  key: FieldKey
  x: number
  y: number
  width: number
  fontSize: number
  color: string
  bold: boolean
  align: 'left' | 'center' | 'right'
  lineHeight: number
}

export interface CustomTemplate {
  id: string
  name: string
  imageData: string
  fields: TemplateField[]
  creatorId: string
  creatorName: string
  createdAt: string
  uses: number
}
export type Spacing = 'compact' | 'normal' | 'loose'
export type Layout = 'single' | 'double'
export type FontSize = 'small' | 'medium' | 'large'

export interface ResumeStyle {
  template: TemplateId
  color: string
  fontFamily: string
  fontSize: FontSize
  lineHeight: number
  spacing: Spacing
  layout: Layout
  pageBreaks: string[]
  customTemplateId: string
}

export interface ResumeData {
  id: string
  title: LText
  updatedAt: string
  createdAt: string
  photo: string
  basicInfo: BasicInfo
  education: Education[]
  internships: Internship[]
  projects: Project[]
  skills: Skill[]
  certificates: Certificate[]
  style: ResumeStyle
}

export interface ResumeVersion {
  id: string
  resumeId: string
  data: ResumeData
  createdAt: string
  label: string
}

export interface ShareLink {
  id: string
  resumeId: string
  token: string
  password: string
  expiresAt: string
  active: boolean
  views: number
  viewLogs: { time: string; ip?: string }[]
  createdAt: string
}

export interface User {
  id: string
  email: string
  phone: string
  password: string
  nickname: string
  createdAt: string
}

export const MODULE_KEYS = ['basicInfo', 'education', 'internships', 'projects', 'skills', 'certificates'] as const
export type ModuleKey = (typeof MODULE_KEYS)[number]

export const MODULE_LABELS: Record<ModuleKey, string> = {
  basicInfo: '基本信息',
  education: '教育经历',
  internships: '实习经历',
  projects: '项目经历',
  skills: '技能特长',
  certificates: '证书奖项',
}
