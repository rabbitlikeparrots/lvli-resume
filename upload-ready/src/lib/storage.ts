import type { ResumeData, ResumeVersion, ShareLink, User, CustomTemplate } from '@/types/resume'
import { getSupabase } from './supabase'

const KEYS = {
  users: 'lvli_users',
  session: 'lvli_session',
  resumes: 'lvli_resumes',
  versions: 'lvli_versions',
  shares: 'lvli_shares',
  templates: 'lvli_custom_templates',
}

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value))
}

const isPhone = (v: string) => /^1\d{10}$/.test(v)

export const auth = {
  getUsers: (): User[] => read<User[]>(KEYS.users, []),
  register: (account: string, password: string, nickname: string, phone = ''): User => {
    const users = auth.getUsers()
    const email = isPhone(account) ? '' : account
    const mobile = isPhone(account) ? account : phone
    if (email && users.some((u) => u.email === email)) throw new Error('该邮箱已注册')
    if (mobile && users.some((u) => u.phone === mobile)) throw new Error('该手机号已注册')
    const user: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email,
      phone: mobile,
      password,
      nickname: nickname || (email ? email.split('@')[0] : `用户${mobile.slice(-4)}`),
      createdAt: new Date().toISOString(),
    }
    write(KEYS.users, [...users, user])
    write(KEYS.session, user.id)
    return user
  },
  login: (account: string, password: string): User => {
    const key = account.trim()
    const user = auth.getUsers().find((u) => u.email === key || u.phone === key)
    if (!user) throw new Error('用户不存在，请先注册')
    if (user.password !== password) throw new Error('密码错误')
    write(KEYS.session, user.id)
    return user
  },
  logout: () => localStorage.removeItem(KEYS.session),
  currentUser: (): User | null => {
    const id = read<string | null>(KEYS.session, null)
    if (!id) return null
    return auth.getUsers().find((u) => u.id === id) || null
  },
}

const allResumes = (): ResumeData[] => read<ResumeData[]>(KEYS.resumes, [])

export const resumes = {
  list: (userId: string): ResumeData[] => {
    const prefix = `${userId}__`
    return allResumes()
      .filter((r) => r.id.startsWith(prefix))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  },
  get: (id: string): ResumeData | null => allResumes().find((r) => r.id === id) || null,
  save: (userId: string, data: ResumeData): ResumeData => {
    const list = allResumes().filter((r) => r.id !== data.id)
    const scoped = { ...data, id: data.id.startsWith(`${userId}__`) ? data.id : `${userId}__${data.id}` }
    list.push(scoped)
    write(KEYS.resumes, list)
    return scoped
  },
  remove: (id: string): void => write(KEYS.resumes, allResumes().filter((r) => r.id !== id)),
  duplicate: (userId: string, data: ResumeData): ResumeData => {
    const now = new Date().toISOString()
    const copy: ResumeData = {
      ...JSON.parse(JSON.stringify(data)),
      id: `${userId}__resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: `${data.title} 副本`,
      createdAt: now,
      updatedAt: now,
    }
    return resumes.save(userId, copy)
  },
}

export const versions = {
  list: (resumeId: string): ResumeVersion[] =>
    read<ResumeVersion[]>(KEYS.versions, [])
      .filter((v) => v.resumeId === resumeId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  create: (resumeId: string, data: ResumeData, label = '自动保存'): ResumeVersion => {
    const list = read<ResumeVersion[]>(KEYS.versions, [])
    const version: ResumeVersion = {
      id: `ver_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      resumeId,
      data: JSON.parse(JSON.stringify(data)),
      createdAt: new Date().toISOString(),
      label,
    }
    write(KEYS.versions, [version, ...list].slice(0, 50))
    return version
  },
  remove: (id: string): void =>
    write(KEYS.versions, read<ResumeVersion[]>(KEYS.versions, []).filter((v) => v.id !== id)),
}

export const shares = {
  list: (resumeId: string): ShareLink[] =>
    read<ShareLink[]>(KEYS.shares, []).filter((s) => s.resumeId === resumeId),
  create: (resumeId: string, password: string, days: number): ShareLink => {
    const link: ShareLink = {
      id: `share_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      resumeId,
      token: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      password,
      expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
      active: true,
      views: 0,
      viewLogs: [],
      createdAt: new Date().toISOString(),
    }
    write(KEYS.shares, [link, ...read<ShareLink[]>(KEYS.shares, [])])
    return link
  },
  getByToken: (token: string): ShareLink | null =>
    read<ShareLink[]>(KEYS.shares, []).find((s) => s.token === token) || null,
  recordView: (token: string): void => {
    const list = read<ShareLink[]>(KEYS.shares, [])
    const link = list.find((s) => s.token === token)
    if (link) {
      link.views += 1
      link.viewLogs.push({ time: new Date().toISOString() })
      write(KEYS.shares, list)
    }
  },
  toggle: (id: string): void => {
    const list = read<ShareLink[]>(KEYS.shares, [])
    const link = list.find((s) => s.id === id)
    if (link) {
      link.active = !link.active
      write(KEYS.shares, list)
    }
  },
  remove: (id: string): void =>
    write(KEYS.shares, read<ShareLink[]>(KEYS.shares, []).filter((s) => s.id !== id)),
}

export const exportJson = (resume: ResumeData): void => {
  const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${resume.title || 'resume'}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export const importJson = (file: File): Promise<ResumeData> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result as string) as ResumeData)
      } catch {
        reject(new Error('JSON 格式错误'))
      }
    }
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsText(file)
  })

export const customTemplates = {
  list: (): CustomTemplate[] =>
    read<CustomTemplate[]>(KEYS.templates, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  get: (id: string): CustomTemplate | null =>
    read<CustomTemplate[]>(KEYS.templates, []).find((t) => t.id === id) || null,
  save: (tpl: CustomTemplate): CustomTemplate => {
    const list = read<CustomTemplate[]>(KEYS.templates, []).filter((t) => t.id !== tpl.id)
    write(KEYS.templates, [tpl, ...list])
    return tpl
  },
  remove: (id: string): void =>
    write(KEYS.templates, read<CustomTemplate[]>(KEYS.templates, []).filter((t) => t.id !== id)),
  incrementUse: (id: string): void => {
    const list = read<CustomTemplate[]>(KEYS.templates, [])
    const tpl = list.find((t) => t.id === id)
    if (tpl) { tpl.uses += 1; write(KEYS.templates, list) }
  },
}

export const cloudSync = {
  isEnabled: (): boolean => getSupabase() !== null,
  pull: async (userId: string): Promise<number> => {
    const sb = getSupabase()
    if (!sb) return 0
    const { data, error } = await sb
      .from('resumes')
      .select('data')
      .eq('user_id', userId)
    if (error || !data) return 0
    const local = allResumes()
    let count = 0
    for (const row of data) {
      const remote = row.data as ResumeData
      if (!remote?.id) continue
      const idx = local.findIndex((r) => r.id === remote.id)
      if (idx >= 0) local[idx] = remote
      else local.push(remote)
      count++
    }
    write(KEYS.resumes, local)
    return count
  },
  push: async (userId: string, data: ResumeData): Promise<boolean> => {
    const sb = getSupabase()
    if (!sb) return false
    const { error } = await sb.from('resumes').upsert({
      id: data.id,
      user_id: userId,
      data,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' })
    return !error
  },
  remove: async (id: string): Promise<void> => {
    const sb = getSupabase()
    if (!sb) return
    await sb.from('resumes').delete().eq('id', id)
  },
  uploadPhoto: async (userId: string, dataUrl: string): Promise<string | null> => {
    const sb = getSupabase()
    if (!sb) return null
    const base64 = dataUrl.split(',')[1]
    if (!base64) return null
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    const path = `${userId}/${Date.now()}.jpg`
    const { error } = await sb.storage.from('photos').upload(path, bytes, { contentType: 'image/jpeg', upsert: true })
    if (error) return null
    const { data } = sb.storage.from('photos').getPublicUrl(path)
    return data.publicUrl
  },
}
