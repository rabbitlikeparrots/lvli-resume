import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { FileText, Mail, Lock, User, ArrowRight, Cloud, Settings2 } from 'lucide-react'
import { auth } from '@/lib/storage'
import { supabaseConfig } from '@/lib/supabase'
import SettingsDialog from './SettingsDialog'
import { toast } from 'sonner'

export default function AuthPage({ onSuccess, onBack }: { onSuccess: () => void; onBack: () => void }) {
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [registerOpen, setRegisterOpen] = useState(false)
  const [regAccount, setRegAccount] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regNickname, setRegNickname] = useState('')
  const [regError, setRegError] = useState('')

  const cloud = supabaseConfig.isEnabled()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      auth.login(account, password)
      toast.success('登录成功')
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败')
    } finally { setBusy(false) }
  }

  const doRegister = (e: React.FormEvent) => {
    e.preventDefault()
    setRegError(''); setBusy(true)
    try {
      if (regPassword.length < 6) throw new Error('密码至少 6 位')
      const isPhone = /^1\d{10}$/.test(regAccount.trim())
      if (!isPhone && !regAccount.includes('@')) throw new Error('请输入有效的邮箱或手机号')
      if (isPhone && regPhone && regPhone !== regAccount.trim()) throw new Error('两个手机号不一致')
      auth.register(regAccount.trim(), regPassword, regNickname.trim(), isPhone ? '' : regPhone.trim())
      toast.success('注册成功，已自动登录')
      setRegisterOpen(false)
      onSuccess()
    } catch (err) {
      setRegError(err instanceof Error ? err.message : '注册失败')
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0369A1] text-white mb-4">
            <FileText className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-bold text-[#0C4A6E] tracking-tight">履历</h1>
          <p className="text-sm text-[#0C4A6E]/70 mt-2">一份好简历，从好模板开始</p>
        </div>

        <Card className="border-0 shadow-[0_10px_40px_rgba(3,105,161,0.10)]">
          <CardContent className="p-7">
            <h2 className="text-[18px] font-semibold text-slate-800 mb-1">登录</h2>
            <p className="text-[12px] text-slate-400 mb-6">欢迎回来，继续你的简历编辑</p>

            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="account" className="text-[12px] text-slate-600">手机号或邮箱</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="account"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="手机号 / 邮箱"
                    className="pl-9 h-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[12px] text-slate-600">密码</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" className="pl-9 h-10" required />
                </div>
              </div>

              {error && <p className="text-[12px] text-red-500 bg-red-50 px-3 py-2 rounded-md">{error}</p>}

              <Button type="submit" disabled={busy} className="w-full h-10 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[14px]">
                {busy ? '登录中…' : '登录'} <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 text-center">
              <span className="text-[12px] text-slate-400">还没有账号？</span>
              <button onClick={() => { setRegisterOpen(true); setRegError('') }} className="text-[12px] text-[#0369A1] hover:underline cursor-pointer font-medium ml-1">
                立马注册
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between mt-5 px-1">
          <button onClick={onBack} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#0369A1] cursor-pointer">
            ← 返回首页
          </button>
          <button onClick={() => setSettingsOpen(true)} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#0369A1] cursor-pointer">
            <Settings2 className="w-3.5 h-3.5" /> 云端设置
          </button>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Cloud className="w-3 h-3" /> {cloud ? '云端已配置' : '本地存储模式'}
          </span>
        </div>
      </div>

      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><User className="w-5 h-5 text-[#0369A1]" /> 注册账号</DialogTitle>
            <DialogDescription>用手机号或邮箱注册，填写一次以后就能快速登录</DialogDescription>
          </DialogHeader>
          <form onSubmit={doRegister} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">手机号或邮箱 <span className="text-red-500">*</span></Label>
              <Input value={regAccount} onChange={(e) => setRegAccount(e.target.value)} placeholder="11 位手机号 或 name@example.com" className="h-9 text-[13px]" required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">昵称</Label>
              <Input value={regNickname} onChange={(e) => setRegNickname(e.target.value)} placeholder="选填，默认用账号前缀" className="h-9 text-[13px]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">手机号 <span className="text-slate-400">（用邮箱注册时可选填，方便找回）</span></Label>
              <Input value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="选填，11 位手机号" className="h-9 text-[13px]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">密码 <span className="text-red-500">*</span></Label>
              <Input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="至少 6 位" className="h-9 text-[13px]" required />
            </div>
            {regError && <p className="text-[12px] text-red-500 bg-red-50 px-3 py-2 rounded-md">{regError}</p>}
            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setRegisterOpen(false)} className="flex-1 cursor-pointer text-[13px]">取消</Button>
              <Button type="submit" disabled={busy} className="flex-1 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[13px]">注册并登录</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  )
}
