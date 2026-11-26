import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Lock, FileText, AlertCircle, Download } from 'lucide-react'
import { shares, resumes } from '@/lib/storage'
import type { ResumeData } from '@/types/resume'
import ResumePreview from './ResumePreview'
import { exportPDF } from '@/lib/export'
import { t } from '@/types/resume'
import { toast } from 'sonner'

export default function ShareView({ token }: { token: string }) {
  const link = shares.getByToken(token)
  const [password, setPassword] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [data] = useState<ResumeData | null>(() => {
    if (!link) return null
    return resumes.get(link.resumeId)
  })

  const expired = link ? new Date(link.expiresAt) <= new Date() : true
  const inactive = !link || !link.active
  const needPassword = !!link?.password && !unlocked

  const unlock = () => {
    if (!link) return
    if (password === link.password) {
      setUnlocked(true)
      shares.recordView(token)
      toast.success('验证成功')
    } else {
      toast.error('密码错误')
    }
  }

  if (inactive) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center mx-auto mb-4"><AlertCircle className="w-7 h-7" /></div>
          <h1 className="text-xl font-semibold text-slate-700">链接不存在或已关闭</h1>
          <p className="text-[13px] text-slate-400 mt-2">请向分享者确认链接是否有效</p>
        </div>
      </div>
    )
  }

  if (expired) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4"><AlertCircle className="w-7 h-7" /></div>
          <h1 className="text-xl font-semibold text-slate-700">链接已过期</h1>
          <p className="text-[13px] text-slate-400 mt-2">请联系分享者重新生成链接</p>
        </div>
      </div>
    )
  }

  if (needPassword) {
    return (
      <div className="min-h-screen bg-[#F0F9FF] flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white rounded-xl p-7 shadow-[0_10px_40px_rgba(3,105,161,0.10)] text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center mx-auto mb-4"><Lock className="w-7 h-7" /></div>
          <h1 className="text-lg font-semibold text-[#0C4A6E]">该简历需要密码</h1>
          <p className="text-[12px] text-slate-400 mt-1 mb-5">请输入分享者提供的访问密码</p>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && unlock()} placeholder="访问密码" className="h-10 text-center" />
          <Button onClick={unlock} className="w-full mt-3 h-10 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer">查看简历</Button>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">简历内容不存在</div>
  }

  const download = async () => {
    const el = document.querySelector('[data-resume-preview]') as HTMLElement | null
    if (!el) return
    await exportPDF(el, t(data.title))
    toast.success('PDF 已下载')
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#0C4A6E]">
          <FileText className="w-5 h-5" />
          <span className="font-semibold">{t(data.title)}</span>
        </div>
        <Button variant="outline" size="sm" onClick={download} className="cursor-pointer text-[12px]"><Download className="w-3.5 h-3.5 mr-1" /> 下载 PDF</Button>
      </div>
      <div className="max-w-4xl mx-auto overflow-auto flex justify-center pb-10">
        <ResumePreview data={data} mode="view" />
      </div>
    </div>
  )
}
