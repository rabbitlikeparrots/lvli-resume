import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Plus, Trash2, Sparkles, Image as ImageIcon, Check, User as UserIcon } from 'lucide-react'
import { customTemplates } from '@/lib/storage'
import type { CustomTemplate, User } from '@/types/resume'
import TemplateBuilder from './TemplateBuilder'
import { toast } from 'sonner'

export default function TemplateMarket({
  open, onOpenChange, user, onUse,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  user: User
  onUse: (template: CustomTemplate) => void
}) {
  const [templates, setTemplates] = useState<CustomTemplate[]>(() => customTemplates.list())
  const [builderOpen, setBuilderOpen] = useState(false)
  const [preview, setPreview] = useState<CustomTemplate | null>(null)

  const refresh = () => setTemplates(customTemplates.list())

  const use = (tpl: CustomTemplate) => {
    customTemplates.incrementUse(tpl.id)
    onUse(tpl)
    onOpenChange(false)
    toast.success(`已应用模板「${tpl.name}」`)
  }

  const remove = (e: React.MouseEvent, tpl: CustomTemplate) => {
    e.stopPropagation()
    if (tpl.creatorId !== user.id && user.email !== 'admin') {
      toast.error('只能删除自己上传的模板')
      return
    }
    if (!confirm(`确定删除模板「${tpl.name}」吗？`)) return
    customTemplates.remove(tpl.id)
    if (preview?.id === tpl.id) setPreview(null)
    refresh()
    toast.success('模板已删除')
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ImageIcon className="w-5 h-5 text-[#0369A1]" /> 自定义模板市场</DialogTitle>
            <DialogDescription>上传自己用可画等工具设计的模板，或直接使用其他用户分享的模板</DialogDescription>
          </DialogHeader>

          <div className="flex justify-end mb-2">
            <Button onClick={() => setBuilderOpen(true)} className="bg-gradient-to-r from-[#0369A1] to-[#0EA5E9] cursor-pointer text-[13px]">
              <Plus className="w-4 h-4 mr-1" /> 上传我的模板
            </Button>
          </div>

          {templates.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-slate-200 rounded-xl">
              <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-[13px] text-slate-500">还没有自定义模板</p>
              <p className="text-[12px] text-slate-400 mt-1">上传一张背景图，标记字段位置，就能创建自己的模板</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {templates.map((tpl) => (
                <div key={tpl.id} className="border border-slate-200 rounded-xl overflow-hidden hover:border-[#0EA5E9] hover:shadow-lg transition-all cursor-pointer group" onClick={() => setPreview(tpl)}>
                  <div className="aspect-[794/1123] bg-slate-100 overflow-hidden relative">
                    <img src={tpl.imageData} alt={tpl.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-white/90 rounded px-1.5 py-0.5 text-[9px] text-slate-600">{tpl.fields.length} 字段</div>
                  </div>
                  <div className="p-3">
                    <p className="text-[13px] font-semibold text-slate-800 truncate">{tpl.name}</p>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1"><UserIcon className="w-3 h-3" /> {tpl.creatorName} · 被使用 {tpl.uses} 次</p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" onClick={(e) => { e.stopPropagation(); use(tpl) }} className="flex-1 h-7 text-[11px] cursor-pointer bg-[#0369A1] hover:bg-[#0284C7]"><Check className="w-3 h-3 mr-1" /> 使用</Button>
                      <Button size="sm" variant="ghost" onClick={(e) => remove(e, tpl)} className="h-7 w-7 p-0 cursor-pointer text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!preview} onOpenChange={(v) => !v && setPreview(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{preview?.name}</DialogTitle><DialogDescription>由 {preview?.creatorName} 上传 · 点击「使用此模板」应用</DialogDescription></DialogHeader>
          {preview && <div className="flex justify-center bg-slate-100 rounded-lg p-4"><img src={preview.imageData} alt={preview.name} className="max-w-full rounded shadow-lg" /></div>}
          {preview && <Button onClick={() => use(preview)} className="w-full bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer"><Check className="w-4 h-4 mr-1" /> 使用此模板</Button>}
        </DialogContent>
      </Dialog>

      <TemplateBuilder
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        user={user}
        onCreated={() => refresh()}
      />
    </>
  )
}
