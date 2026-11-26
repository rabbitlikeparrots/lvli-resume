import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Cloud, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react'
import { supabaseConfig } from '@/lib/supabase'
import { toast } from 'sonner'

export default function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const existing = supabaseConfig.get()
  const [url, setUrl] = useState(existing?.url || '')
  const [key, setKey] = useState(existing?.anonKey || '')

  const save = () => {
    if (!url.startsWith('https://') || !url.includes('supabase.co')) {
      toast.error('请输入有效的 Supabase 项目 URL（https://xxx.supabase.co）')
      return
    }
    if (key.length < 20) {
      toast.error('请输入有效的 anon key')
      return
    }
    supabaseConfig.set(url, key)
    toast.success('云端配置已保存，刷新页面后生效')
    onOpenChange(false)
  }

  const clear = () => {
    supabaseConfig.clear()
    setUrl('')
    setKey('')
    toast.success('已清除云端配置')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Cloud className="w-5 h-5 text-[#0369A1]" /> 云端配置</DialogTitle>
          <DialogDescription>填入 Supabase 项目信息即可启用邮箱验证码登录和云端存储</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className={`flex items-center gap-2 p-3 rounded-lg text-[12px] ${supabaseConfig.isEnabled() ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
            {supabaseConfig.isEnabled() ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            {supabaseConfig.isEnabled() ? '云端已配置 · 刷新后生效' : '当前使用浏览器本地存储 · 换设备数据不通用'}
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] text-slate-600">Project URL</Label>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://xxxx.supabase.co" className="h-9 text-[13px]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px] text-slate-600">Anon Key（public）</Label>
            <Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="eyJhbGciOi..." className="h-9 text-[12px] font-mono" />
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-[11px] text-slate-500 leading-relaxed">
            在 Supabase 控制台 → Project Settings → API 中可以找到这两项。anon key 是公开的，可安全放在前端。
            <br /><br />
            启用云端后需要在 Supabase 创建 <code className="bg-slate-200 px-1 rounded">resumes</code> 表（字段：id, user_id, data jsonb, updated_at），并开启 Email Auth。
          </div>

          <div className="flex gap-2">
            <Button onClick={save} className="flex-1 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[13px]">保存配置</Button>
            {supabaseConfig.isEnabled() && (
              <Button variant="outline" onClick={clear} className="cursor-pointer text-[13px]"><Trash2 className="w-3.5 h-3.5 mr-1" /> 清除</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
