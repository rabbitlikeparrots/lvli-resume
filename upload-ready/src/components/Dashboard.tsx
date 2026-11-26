import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FileText, Plus, Copy, Trash2, LogOut, Clock, Share2, Upload } from 'lucide-react'
import type { ResumeData, User } from '@/types/resume'
import { t } from '@/types/resume'
import { resumes, importJson } from '@/lib/storage'
import { TEMPLATES } from '@/lib/resume-data'
import { toast } from 'sonner'

type Props = {
  user: User
  onOpen: (id: string) => void
  onLogout: () => void
}

export default function Dashboard({ user, onOpen, onLogout }: Props) {
  const [items, setItems] = useState<ResumeData[]>(() => resumes.list(user.id))
  const fileRef = useRef<HTMLInputElement>(null)

  const refresh = () => setItems(resumes.list(user.id))

  const create = () => {
    const r = resumes.save(user.id, {
      id: `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: '未命名简历',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photo: '',
      basicInfo: { name: '', gender: '', phone: '', email: '', city: '', jobIntent: '', birthday: '', political: '', website: '' },
      education: [], internships: [], projects: [], skills: [], certificates: [],
      style: { template: 'minimal', color: '#0369A1', fontFamily: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', fontSize: 'medium', lineHeight: 1.6, spacing: 'normal', layout: 'single', pageBreaks: [], customTemplateId: '' },
    })
    toast.success('已创建新简历')
    onOpen(r.id)
  }

  const duplicate = (e: React.MouseEvent, r: ResumeData) => {
    e.stopPropagation()
    resumes.duplicate(user.id, r)
    refresh()
    toast.success('已复制简历')
  }

  const remove = (e: React.MouseEvent, r: ResumeData) => {
    e.stopPropagation()
    if (!confirm(`确定删除「${t(r.title)}」吗？`)) return
    resumes.remove(r.id)
    refresh()
    toast.success('已删除')
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await importJson(file)
      const saved = resumes.save(user.id, { ...data, id: `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, title: `${t(data.title)} (导入)` })
      refresh()
      toast.success('导入成功')
      onOpen(saved.id)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '导入失败')
    }
    e.target.value = ''
  }

  const fmt = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-[#F0F9FF]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0369A1] text-white flex items-center justify-center">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold text-[#0C4A6E] text-lg">履历</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-slate-500 hidden sm:block">{user.nickname}</span>
            <Button variant="ghost" size="sm" onClick={onLogout} className="cursor-pointer text-[12px]">
              <LogOut className="w-3.5 h-3.5 mr-1" /> 退出
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#0C4A6E]">我的简历</h1>
            <p className="text-[13px] text-slate-500 mt-1">共 {items.length} 份简历，点击即可继续编辑</p>
          </div>
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            <Button variant="outline" onClick={() => fileRef.current?.click()} className="cursor-pointer">
              <Upload className="w-4 h-4 mr-1" /> 导入
            </Button>
            <Button onClick={create} className="bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer">
              <Plus className="w-4 h-4 mr-1" /> 新建简历
            </Button>
          </div>
        </div>

        {items.length === 0 ? (
          <Card className="p-16 text-center border-dashed">
            <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-semibold text-slate-700">还没有简历</h2>
            <p className="text-[13px] text-slate-400 mt-1 mb-5">创建第一份简历，选个模板几分钟搞定</p>
            <Button onClick={create} className="bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer"><Plus className="w-4 h-4 mr-1" /> 新建简历</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((r) => {
              const tpl = TEMPLATES.find((x) => x.id === r.style.template)
              return (
                <Card
                  key={r.id}
                  onClick={() => onOpen(r.id)}
                  className="group cursor-pointer p-5 hover:shadow-[0_8px_30px_rgba(3,105,161,0.12)] transition-all border-slate-200 hover:border-[#0EA5E9]"
                >
                  <div className="h-28 rounded-md bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 mb-4 p-3 overflow-hidden relative">
                    <div className="h-2 w-1/2 rounded" style={{ backgroundColor: r.style.color }} />
                    <div className="mt-2 space-y-1.5">
                      <div className="h-1 w-full bg-slate-300 rounded" />
                      <div className="h-1 w-4/5 bg-slate-200 rounded" />
                      <div className="h-1 w-3/4 bg-slate-200 rounded" />
                    </div>
                    <div className="absolute bottom-2 right-2 text-[9px] px-1.5 py-0.5 rounded bg-white/80 text-slate-500 border">
                      {tpl?.name}
                    </div>
                  </div>
                  <h3 className="font-semibold text-slate-800 text-[14px] truncate group-hover:text-[#0369A1] transition-colors">{t(r.title)}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {fmt(r.updatedAt)} 更新
                  </p>
                  <div className="flex gap-1 mt-4 pt-3 border-t border-slate-100">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-[#0369A1] cursor-pointer" title="复制" onClick={(e) => duplicate(e, r)}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-red-500 cursor-pointer" title="删除" onClick={(e) => remove(e, r)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                    <div className="flex-1" />
                    <Button variant="ghost" size="sm" className="text-[11px] text-[#0369A1] cursor-pointer" onClick={(e) => { e.stopPropagation(); onOpen(r.id) }}>
                      编辑 <Share2 className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
