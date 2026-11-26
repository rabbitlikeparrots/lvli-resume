import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, Move, ZoomIn, Check, X } from 'lucide-react'
import { toast } from 'sonner'

const BOX_W = 240
const BOX_H = 320

export default function PhotoCropper({ value, onChange }: { value: string; onChange: (data: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [src, setSrc] = useState('')
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement | null>(null)
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const loadImage = (dataUrl: string) => {
    const img = new window.Image()
    img.onload = () => {
      imgRef.current = img
      const base = Math.max(BOX_W / img.width, BOX_H / img.height)
      setZoom(1)
      setOffset({
        x: (BOX_W - img.width * base) / 2,
        y: (BOX_H - img.height * base) / 2,
      })
      setSrc(dataUrl)
      setEditing(true)
    }
    img.src = dataUrl
  }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('请选择图片文件'); return }
    if (file.size > 10 * 1024 * 1024) { toast.error('图片不能超过 10MB'); return }
    const reader = new FileReader()
    reader.onload = () => loadImage(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const baseScale = () => {
    const img = imgRef.current
    if (!img) return 1
    return Math.max(BOX_W / img.width, BOX_H / img.height)
  }

  const dispW = imgRef.current ? imgRef.current.width * baseScale() * zoom : 0
  const dispH = imgRef.current ? imgRef.current.height * baseScale() * zoom : 0

  const clamp = (x: number, y: number) => ({
    x: Math.min(0, Math.max(BOX_W - dispW, x)),
    y: Math.min(0, Math.max(BOX_H - dispH, y)),
  })

  useEffect(() => {
    if (!imgRef.current) return
    setOffset((o) => clamp(o.x, o.y))
  }, [zoom])

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setOffset(clamp(dragRef.current.ox + dx, dragRef.current.oy + dy))
  }

  const crop = () => {
    const img = imgRef.current
    if (!img) return
    const canvas = document.createElement('canvas')
    const ratio = 3
    canvas.width = BOX_W * ratio
    canvas.height = BOX_H * ratio
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, offset.x * ratio, offset.y * ratio, dispW * ratio, dispH * ratio)
    onChange(canvas.toDataURL('image/jpeg', 0.92))
    setEditing(false)
    toast.success('证件照已保存')
  }

  const startEdit = () => {
    if (value) loadImage(value)
    else fileRef.current?.click()
  }

  if (!editing) {
    return (
      <div className="space-y-2">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
        {value ? (
          <div className="flex items-center gap-3">
            <img src={value} alt="证件照" className="w-20 h-[106px] object-cover rounded-md border border-slate-200" />
            <div className="flex-1 space-y-2">
              <p className="text-[11px] text-slate-500">照片已设置（3:4）</p>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="outline" onClick={startEdit} className="cursor-pointer text-[11px] h-7"><Move className="w-3 h-3 mr-1" /> 重新裁剪</Button>
                <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} className="cursor-pointer text-[11px] h-7"><Upload className="w-3 h-3 mr-1" /> 换一张</Button>
                <Button size="sm" variant="ghost" onClick={() => onChange('')} className="cursor-pointer text-[11px] h-7 text-red-500"><X className="w-3 h-3 mr-1" /> 移除</Button>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={() => fileRef.current?.click()} className="w-full h-28 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-[#0EA5E9] hover:text-[#0369A1] transition-colors cursor-pointer">
            <Upload className="w-6 h-6" />
            <span className="text-[12px]">点击上传证件照</span>
            <span className="text-[10px]">支持 JPG / PNG，上传后可拖拽裁剪</span>
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div
        className="relative mx-auto overflow-hidden rounded-lg border border-slate-300 bg-slate-200 touch-none select-none cursor-move"
        style={{ width: BOX_W, height: BOX_H }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { dragRef.current = null }}
        onPointerCancel={() => { dragRef.current = null }}
      >
        {src && (
          <img
            src={src}
            alt="裁剪预览"
            draggable={false}
            className="absolute max-w-none pointer-events-none"
            style={{ width: dispW, height: dispH, left: offset.x, top: offset.y }}
          />
        )}
        <div className="absolute inset-0 border-2 border-white/80 pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
      </div>
      <div className="flex items-center gap-2">
        <ZoomIn className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-[#0369A1] cursor-pointer" />
        <span className="text-[10px] text-slate-400 w-8">{Math.round(zoom * 100)}%</span>
      </div>
      <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1"><Move className="w-3 h-3" /> 拖动照片调整位置，滑块缩放</p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => { setEditing(false); setSrc('') }} className="flex-1 cursor-pointer text-[12px]"><X className="w-3.5 h-3.5 mr-1" /> 取消</Button>
        <Button size="sm" onClick={crop} className="flex-1 bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[12px]"><Check className="w-3.5 h-3.5 mr-1" /> 保存照片</Button>
      </div>
    </div>
  )
}
