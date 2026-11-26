import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Link2, Copy, Eye, EyeOff, Ban, CheckCircle2, Trash2 } from 'lucide-react'
import { shares } from '@/lib/storage'
import type { ShareLink } from '@/types/resume'
import { toast } from 'sonner'

export default function ShareDialog({ open, onOpenChange, resumeId }: { open: boolean; onOpenChange: (v: boolean) => void; resumeId: string }) {
  const [links, setLinks] = useState<ShareLink[]>(() => shares.list(resumeId))
  const [password, setPassword] = useState('')
  const [days, setDays] = useState(7)
  const [showPwd, setShowPwd] = useState(false)

  const refresh = () => setLinks(shares.list(resumeId))

  const create = () => {
    const link = shares.create(resumeId, password, days)
    setPassword('')
    refresh()
    toast.success('分享链接已生成')
    navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/share/${link.token}`)
  }

  const copy = (token: string) => {
    navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/share/${token}`)
    toast.success('链接已复制')
  }

  const fmt = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  const valid = (l: ShareLink) => l.active && new Date(l.expiresAt) > new Date()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Link2 className="w-5 h-5 text-[#0369A1]" /> 分享简历</DialogTitle>
          <DialogDescription>生成只读链接给招聘方查看，可设置密码和有效期</DialogDescription>
        </DialogHeader>

        <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">访问密码（留空则无密码）</Label>
              <div className="relative">
                <Input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="选填"
                  className="h-9 text-[13px] pr-8"
                />
                <button onClick={() => setShowPwd(!showPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                  {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">有效期</Label>
              <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full h-9 px-2 text-[13px] border border-slate-200 rounded-md bg-white cursor-pointer">
                <option value={1}>1 天</option>
                <option value={7}>7 天</option>
                <option value={30}>30 天</option>
                <option value={365}>1 年</option>
              </select>
            </div>
          </div>
          <Button onClick={create} className="w-full h-9 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[13px]">生成分享链接</Button>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {links.length === 0 && <p className="text-center text-[12px] text-slate-400 py-6">暂无分享链接</p>}
          {links.map((l) => (
            <div key={l.id} className="border border-slate-200 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${valid(l) ? 'bg-green-500' : 'bg-slate-300'}`} />
                  <span className="text-[11px] font-medium text-slate-600">{valid(l) ? '生效中' : l.active ? '已过期' : '已关闭'}</span>
                  {l.password && <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500">有密码</span>}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" title="复制链接" onClick={() => copy(l.token)}><Copy className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" title={l.active ? '关闭链接' : '启用链接'} onClick={() => { shares.toggle(l.id); refresh() }}>
                    {l.active ? <Ban className="w-3 h-3 text-red-500" /> : <CheckCircle2 className="w-3 h-3 text-green-500" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" title="删除" onClick={() => { shares.remove(l.id); refresh() }}><Trash2 className="w-3 h-3 text-slate-400" /></Button>
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span className="truncate max-w-[240px] font-mono">{location.origin}#/share/{l.token}</span>
                <span className="shrink-0">{fmt(l.expiresAt)} 到期</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> 浏览 {l.views} 次</span>
                {l.viewLogs.length > 0 && <span>最近访问：{fmt(l.viewLogs[l.viewLogs.length - 1].time)}</span>}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
