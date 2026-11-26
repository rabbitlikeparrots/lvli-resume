import type { BasicInfo, ResumeData, ResumeStyle, TemplateId } from '@/types/resume'

export const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: 'minimal', name: '极简留白', desc: '大留白 · 细线条 · 克制配色' },
  { id: 'professional', name: '专业商务', desc: '结构清晰 · 信息密度高' },
  { id: 'creative', name: '现代创意', desc: '色块装饰 · 视觉层次' },
  { id: 'magazine', name: '杂志风格', desc: '杂志排版 · 大标题 · 分栏' },
  { id: 'timeline', name: '时间轴', desc: '纵向时间线 · 经历清晰' },
  { id: 'card', name: '卡片布局', desc: '模块卡片 · 柔和阴影' },
  { id: 'sidebar', name: '左侧栏', desc: '左栏信息 · 右栏经历 · ATS 友好' },
  { id: 'compact', name: '紧凑双栏', desc: '高信息密度 · 内容多首选' },
  { id: 'portfolio', name: '作品集', desc: '大图 banner · 项目优先展示' },
]

export const COLOR_THEMES = [
  { name: '海蓝', value: '#0369A1' },
  { name: '青蓝', value: '#0EA5E9' },
  { name: '墨绿', value: '#047857' },
  { name: '深紫', value: '#6D28D9' },
  { name: '砖红', value: '#B91C1C' },
  { name: '暖橙', value: '#C2410C' },
  { name: '石墨', value: '#334155' },
]

export const FONTS = [
  { name: '系统默认', value: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
  { name: '思源黑体', value: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif' },
  { name: '宋体衬线', value: '"Noto Serif SC", "Songti SC", SimSun, serif' },
]

export const DEFAULT_STYLE: ResumeStyle = {
  template: 'minimal',
  color: '#0369A1',
  fontFamily: FONTS[1].value,
  fontSize: 'medium',
  lineHeight: 1.6,
  spacing: 'normal',
  layout: 'single',
  pageBreaks: [],
  customTemplateId: '',
}

const emptyBasicInfo: BasicInfo = {
  name: '',
  gender: '',
  phone: '',
  email: '',
  city: '',
  jobIntent: '',
  birthday: '',
  political: '',
  website: '',
}

export const createDefaultResume = (title = '我的简历'): ResumeData => {
  const now = new Date().toISOString()
  return {
    id: `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    createdAt: now,
    updatedAt: now,
    photo: '',
    basicInfo: { ...emptyBasicInfo },
    education: [],
    internships: [],
    projects: [],
    skills: [],
    certificates: [],
    style: { ...DEFAULT_STYLE, pageBreaks: [] },
  }
}

export const createSampleResume = (): ResumeData => {
  const resume = createDefaultResume('示例简历 · 张同学')
  return {
    ...resume,
    basicInfo: {
      name: '张同学',
      gender: '女',
      phone: '138-0000-0000',
      email: 'zhang@example.com',
      city: '北京',
      jobIntent: '产品经理 / 产品运营',
      birthday: '2002-09',
      political: '共青团员',
      website: '',
    },
    education: [
      {
        id: 'edu_1',
        school: '某某大学',
        major: '工商管理',
        degree: '本科',
        startDate: '2020-09',
        endDate: '2024-06',
        gpa: '3.8 / 4.0',
        description: '主修课程：市场营销、数据分析、用户研究、产品管理',
      },
    ],
    internships: [
      {
        id: 'int_1',
        company: '某某科技有限公司',
        position: '产品实习生',
        startDate: '2023-07',
        endDate: '2023-10',
        description: '参与用户调研与需求分析，输出 10+ 份竞品分析报告；协助完成产品原型设计与功能迭代，推动版本上线后用户留存提升 8%。',
      },
    ],
    projects: [
      {
        id: 'proj_1',
        name: '校园二手交易平台',
        role: '项目负责人',
        startDate: '2022-03',
        endDate: '2022-06',
        link: '',
        description: '带领 4 人团队完成从 0 到 1 的产品设计，负责用户画像构建与功能规划，产品上线首月注册用户突破 2000 人。',
      },
    ],
    skills: [
      { id: 'sk_1', name: '用户调研', level: '熟练' },
      { id: 'sk_2', name: 'Axure / Figma', level: '熟练' },
      { id: 'sk_3', name: 'SQL 数据分析', level: '掌握' },
      { id: 'sk_4', name: '英语 CET-6', level: '良好' },
    ],
    certificates: [
      { id: 'cer_1', name: '全国计算机等级考试二级', date: '2022-12', issuer: '教育部考试中心' },
    ],
  }
}
