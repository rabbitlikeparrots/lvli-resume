import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  Upload, Trash2, Save, Eye, EyeOff, Type, AlignLeft, AlignCenter, AlignRight,
  Bold, Grip, Sparkles, Info,
} from 'lucide-react'
import { FIELD_LABELS } from '@/types/resume'
import type { FieldKey, TemplateField, CustomTemplate, User } from '@/types/resume'
import { customTemplates } from '@/lib/storage'
import { toast } from 'sonner'

const IMG_W = 794
const IMG_H = 1123
const uid = () => Math.random().toString(36).slice(2, 9)

const newField = (key: FieldKey, x: number, y: number): TemplateField => ({
  id: uid(), key, x, y, width: 40, fontSize: 13, color: '#1e293b', bold: false, align: 'left', lineHeight: 1.5,
})

export default function TemplateBuilder({
  open, onOpenChange, user, onCreated,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  user: User
  onCreated: (template: CustomTemplate) => void
}) {
  const [image, setImage] = useState('')
  const [name, setName] = useState('')
  const [fields, setFields] = useState<TemplateField[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [addingKey, setAddingKey] = useState<FieldKey | null>(null)
  const [showGrid, setShowGrid] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number } | null>(null)

  const reset = () => { setImage(''); setName(''); setFields([]); setSelected(null); setAddingKey(null) }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('请选择图片文件'); return }
    if (file.size > 8 * 1024 * 1024) { toast.error('图片不能超过 8MB'); return }
    const reader = new FileReader()
    reader.onload = () => { setImage(reader.result as string); toast.success('图片已上传，现在点击图上位置添加字段') }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const onStageClick = (e: React.MouseEvent) => {
    if (!addingKey || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setFields((f) => [...f, newField(addingKey, Math.min(x, 60), Math.min(y, 92))])
    setAddingKey(null)
    toast.success(`已添加「${FIELD_LABELS[addingKey]}」字段，可拖动调整位置`)
  }

  const onFieldDown = (e: React.PointerEvent, f: TemplateField) => {
    e.stopPropagation()
    setSelected(f.id)
    dragRef.current = { id: f.id, sx: e.clientX, sy: e.clientY, ox: f.x, oy: f.y, }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onFieldMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const dx = ((e.clientX - dragRef.current.sx) / rect.width) * 100
    const dy = ((e.clientY - dragRef.current.sy) / rect.height) * 100
    setFields((fs) => fs.map((f) => f.id === dragRef.current!.id
      ? { ...f, x: Math.max(0, Math.min(100 - f.width, dragRef.current!.ox + dx)), y: Math.max(0, Math.min(96, dragRef.current!.oy + dy)) }
      : f))
  }

  const patchField = (id: string, patch: Partial<TemplateField>) =>
    setFields((fs) => fs.map((f) => f.id === id ? { ...f, ...patch } : f))

  const removeField = (id: string) => { setFields((fs) => fs.filter((f) => f.id !== id)); setSelected(null) }

  const save = () => {
    if (!image) { toast.error('请先上传模板图片'); return }
    if (!name.trim()) { toast.error('请填写模板名称'); return }
    if (!fields.length) { toast.error('请至少添加一个字段位置'); return }
    const tpl: CustomTemplate = {
      id: `tpl_${Date.now()}_${uid()}`,
      name: name.trim(),
      imageData: image,
      fields,
      creatorId: user.id,
      creatorName: user.nickname,
      createdAt: new Date().toISOString(),
      uses: 0,
    }
    customTemplates.save(tpl)
    toast.success('模板已发布，所有用户都可以使用')
    onCreated(tpl)
    reset()
    onOpenChange(false)
  }

  const selectedField = fields.find((f) => f.id === selected) || null
  const fieldKeys = Object.keys(FIELD_LABELS) as FieldKey[]

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#0369A1]" /> 制作自定义模板</DialogTitle>
          <DialogDescription>上传一张背景图，标记出各字段的位置，保存后所有用户都能使用</DialogDescription>
        </DialogHeader>

        {!image ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[12px] text-slate-600">模板名称</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：我的极简模板" className="h-9 text-[13px] max-w-sm" />
            </div>
            <button onClick={() => fileRef.current?.click()} className="w-full h-64 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-[#0EA5E9] hover:bg-sky-50/30 transition-colors cursor-pointer">
              <Upload className="w-10 h-10" />
              <span className="text-[14px] font-medium">点击上传模板背景图</span>
              <span className="text-[12px]">推荐 A4 比例（794×1123）的 PNG / JPG，可画导出后直接上传</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
            <div className="flex items-start gap-2 p-3 rounded-lg bg-sky-50 text-[#0C4A6E] text-[12px]">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <div>提示：在可画里设计模板时，把文字区域留空（或放浅色示意文字），只保留背景图案、色块和线条。上传后在这里标记字段位置，用户填写的信息会自动填充到对应位置。</div>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_280px] gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="模板名称" className="h-8 text-[12px] w-48" />
                <div className="flex-1" />
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="cursor-pointer text-[11px] h-8"><Upload className="w-3 h-3 mr-1" /> 换图</Button>
                <Button variant="outline" size="sm" onClick={() => setShowGrid(!showGrid)} className="cursor-pointer text-[11px] h-8">{showGrid ? <EyeOff className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />} 参考线</Button>
              </div>
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-100 max-h-[58vh] overflow-auto flex justify-center">
                <div
                  ref={stageRef}
                  onClick={onStageClick}
                  className={`relative ${addingKey ? 'cursor-crosshair' : ''}`}
                  style={{ width: IMG_W, height: IMG_H, transform: 'scale(0.62)', transformOrigin: 'top center', marginBottom: IMG_H * 0.38 }}
                >
                  <img src={image} alt="模板背景" className="absolute inset-0 w-full h-full object-fill pointer-events-none" />
                  {showGrid && <div className="absolute inset-0 pointer-events-none opacity-30" style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '10% 10%' }} />}
                  {fields.map((f) => (
                    <div
                      key={f.id}
                      onPointerDown={(e) => onFieldDown(e, f)}
                      onPointerMove={onFieldMove}
                      onPointerUp={() => { dragRef.current = null }}
                      onClick={(e) => { e.stopPropagation(); setSelected(f.id) }}
                      className={`absolute flex items-center gap-1.5 px-2 py-1 rounded cursor-move touch-none select-none transition-colors ${selected === f.id ? 'bg-sky-500/25 border-2 border-sky-500' : 'bg-emerald-500/15 border-2 border-dashed border-emerald-500 hover:bg-emerald-500/25'}`}
                      style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.width}%`, minHeight: 28, textAlign: f.align }}
                    >
                      <Grip className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <span className="text-[11px] font-medium text-slate-700 truncate" style={{ fontSize: f.fontSize }}>{FIELD_LABELS[f.key]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-400 text-center">{addingKey ? `点击图片上的位置放置「${FIELD_LABELS[addingKey]}」` : '拖动已添加的字段可调整位置'}</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-[12px] text-slate-600 mb-2 block">添加字段（点击后在图上点位置）</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {fieldKeys.map((key) => (
                    <button key={key} onClick={() => setAddingKey(key)} className={`h-8 text-[11px] rounded-md border cursor-pointer transition-colors ${addingKey === key ? 'bg-[#0369A1] text-white border-[#0369A1]' : 'bg-white border-slate-200 hover:border-[#0EA5E9] text-slate-600'}`}>
                      + {FIELD_LABELS[key]}
                    </button>
                  ))}
                </div>
              </div>

              {selectedField && (
                <div className="border border-slate-200 rounded-lg p-3 space-y-3 bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-slate-700">编辑「{FIELD_LABELS[selectedField.key]}」</span>
                    <button onClick={() => removeField(selectedField.id)} className="text-red-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-[10px] text-slate-500">字号</Label><Input type="number" min="8" max="36" value={selectedField.fontSize} onChange={(e) => patchField(selectedField.id, { fontSize: Number(e.target.value) })} className="h-8 text-[12px]" /></div>
                    <div><Label className="text-[10px] text-slate-500">宽度 %</Label><Input type="number" min="10" max="100" value={selectedField.width} onChange={(e) => patchField(selectedField.id, { width: Number(e.target.value) })} className="h-8 text-[12px]" /></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] text-slate-500">颜色</Label>
                    <input type="color" value={selectedField.color} onChange={(e) => patchField(selectedField.id, { color: e.target.value })} className="w-8 h-8 cursor-pointer border-0 bg-transparent" />
                    <button onClick={() => patchField(selectedField.id, { bold: !selectedField.bold })} className={`w-8 h-8 rounded border cursor-pointer flex items-center justify-center ${selectedField.bold ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><Bold className="w-3.5 h-3.5" /></button>
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button key={a} onClick={() => patchField(selectedField.id, { align: a })} className={`w-8 h-8 rounded border cursor-pointer flex items-center justify-center ${selectedField.align === a ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}>
                        {a === 'left' ? <AlignLeft className="w-3.5 h-3.5" /> : a === 'center' ? <AlignCenter className="w-3.5 h-3.5" /> : <AlignRight className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                  <div><Label className="text-[10px] text-slate-500">行高</Label><input type="range" min="1" max="2.5" step="0.1" value={selectedField.lineHeight} onChange={(e) => patchField(selectedField.id, { lineHeight: Number(e.target.value) })} className="w-full accent-[#0369A1] cursor-pointer" /></div>
                </div>
              )}

              <div className="border border-slate-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                <p className="text-[11px] font-medium text-slate-600 mb-2">已添加字段 ({fields.length})</p>
                {fields.length === 0 && <p className="text-[11px] text-slate-400">暂无字段</p>}
                {fields.map((f) => (
                  <button key={f.id} onClick={() => setSelected(f.id)} className={`w-full flex items-center gap-1.5 text-left text-[11px] py-1 px-1.5 rounded cursor-pointer ${selected === f.id ? 'bg-sky-50 text-[#0369A1]' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <Type className="w-3 h-3" /> {FIELD_LABELS[f.key]}
                    <span className="ml-auto text-slate-400">{Math.round(f.x)}%,{Math.round(f.y)}%</span>
                  </button>
                ))}
              </div>

              <Button onClick={save} className="w-full bg-gradient-to-r from-[#0369A1] to-[#0EA5E9] cursor-pointer text-[13px]"><Save className="w-3.5 h-3.5 mr-1" /> 发布模板</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
