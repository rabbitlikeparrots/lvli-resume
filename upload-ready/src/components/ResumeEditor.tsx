import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  ArrowLeft, Download, FileDown, Share2, Save, History, RotateCcw,
  Check, FileJson, Minus, Plus, FileText, Palette, ListChecks,
} from 'lucide-react'
import type { ResumeData, ResumeStyle, User } from '@/types/resume'
import { t } from '@/types/resume'
import { resumes, versions, exportJson, cloudSync, customTemplates } from '@/lib/storage'
import { exportPDF, exportWord } from '@/lib/export'
import EditorForms from './EditorForms'
import StylePanel from './StylePanel'
import ResumePreview from './ResumePreview'
import ShareDialog from './ShareDialog'
import TemplateMarket from './TemplateMarket'
import type { CustomTemplate } from '@/types/resume'
import { toast } from 'sonner'

type Props = {
  user: User
  resumeId: string
  onBack: () => void
}

export default function ResumeEditor({ user, resumeId, onBack }: Props) {
  const [data, setData] = useState<ResumeData | null>(() => resumes.get(resumeId))
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved')
  const [zoom, setZoom] = useState(0.72)
  const [shareOpen, setShareOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [marketOpen, setMarketOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const saveTimer = useRef<number | null>(null)

  useEffect(() => {
    if (!data) return
    setSaveState('saving')
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      resumes.save(user.id, data)
      setSaveState('saved')
      cloudSync.push(user.id, data).catch(() => {})
    }, 600)
    return () => { if (saveTimer.current) window.clearTimeout(saveTimer.current) }
  }, [data, user.id])

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">简历不存在</div>
  }

  const updateData = (d: ResumeData) => setData({ ...d, updatedAt: new Date().toISOString() })
  const updateStyle = (s: ResumeStyle) => updateData({ ...data, style: s })

  const flushSave = () => {
    resumes.save(user.id, data)
    setSaveState('saved')
  }

  const doExportPDF = async () => {
    const el = previewRef.current?.querySelector('[data-resume-preview]') as HTMLElement | null
    if (!el) return
    setExporting(true)
    try {
      flushSave()
      await exportPDF(el, t(data.title))
      toast.success('PDF 已下载')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'PDF 导出失败')
    } finally {
      setExporting(false)
    }
  }

  const doExportWord = async () => {
    setExporting(true)
    try {
      flushSave()
      await exportWord(data)
      toast.success('Word 已下载')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Word 导出失败')
    } finally {
      setExporting(false)
    }
  }

  const saveVersion = () => {
    flushSave()
    versions.create(data.id, data, '手动保存')
    toast.success('已保存一个历史版本')
  }

  const restore = (d: ResumeData) => {
    setData({ ...d, updatedAt: new Date().toISOString() })
    setHistoryOpen(false)
    toast.success('已恢复该版本')
  }

  const historyList = historyOpen ? versions.list(data.id) : []

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => { flushSave(); onBack() }} className="cursor-pointer shrink-0">
            <ArrowLeft className="w-4.5 h-4.5" />
          </Button>
          <div className="h-5 w-px bg-slate-200" />
          <div className="w-7 h-7 rounded-md bg-[#0369A1] text-white flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <Input
            value={t(data.title)}
            onChange={(e) => updateData({ ...data, title: e.target.value })}
            className="h-8 text-[14px] font-semibold border-transparent hover:border-slate-200 focus:border-slate-300 w-52"
          />
          <span className={`text-[11px] flex items-center gap-1 shrink-0 ${saveState === 'saved' ? 'text-green-600' : 'text-slate-400'}`}>
            {saveState === 'saved' ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3 animate-pulse" />}
            {saveState === 'saved' ? '已保存' : '保存中'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={saveVersion} className="cursor-pointer text-[12px]">
            <History className="w-3.5 h-3.5 mr-1" /> 历史版本
          </Button>
          <Button variant="ghost" size="sm" onClick={() => exportJson(data)} className="cursor-pointer text-[12px]">
            <FileJson className="w-3.5 h-3.5 mr-1" /> 备份
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShareOpen(true)} className="cursor-pointer text-[12px]">
            <Share2 className="w-3.5 h-3.5 mr-1" /> 分享
          </Button>
          <div className="h-5 w-px bg-slate-200 mx-1" />
          <Button variant="outline" size="sm" onClick={doExportWord} disabled={exporting} className="cursor-pointer text-[12px]">
            <FileDown className="w-3.5 h-3.5 mr-1" /> Word
          </Button>
          <Button size="sm" onClick={doExportPDF} disabled={exporting} className="bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[12px]">
            <Download className="w-3.5 h-3.5 mr-1" /> {exporting ? '导出中…' : '下载 PDF'}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <aside className="w-[400px] shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-0">
          <Tabs defaultValue="content" className="flex-1 flex flex-col min-h-0">
            <TabsList className="m-3 mb-0 grid grid-cols-2 shrink-0">
              <TabsTrigger value="content" className="cursor-pointer text-[12px]"><ListChecks className="w-3.5 h-3.5 mr-1" /> 内容</TabsTrigger>
              <TabsTrigger value="style" className="cursor-pointer text-[12px]"><Palette className="w-3.5 h-3.5 mr-1" /> 样式</TabsTrigger>
            </TabsList>
            <TabsContent value="content" className="flex-1 overflow-y-auto px-3 py-3 mt-0 data-[state=inactive]:hidden">
              <EditorForms data={data} onChange={updateData} />
            </TabsContent>
            <TabsContent value="style" className="flex-1 overflow-y-auto px-4 py-4 mt-0 data-[state=inactive]:hidden">
              <StylePanel
                data={data}
                onChange={updateStyle}
                onOpenMarket={() => setMarketOpen(true)}
                customTemplateName={data.style.template === 'custom' ? customTemplates.get(data.style.customTemplateId)?.name : undefined}
              />
            </TabsContent>
          </Tabs>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col">
          <div className="h-10 shrink-0 bg-white border-b border-slate-200 flex items-center justify-center gap-3">
            <span className="text-[11px] text-slate-500">预览 · A4</span>
            <div className="h-4 w-px bg-slate-200" />
            <Button variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))}><Minus className="w-3 h-3" /></Button>
            <span className="text-[11px] text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" onClick={() => setZoom((z) => Math.min(1.2, z + 0.1))}><Plus className="w-3 h-3" /></Button>
          </div>
          <div ref={previewRef} className="flex-1 overflow-auto py-8 px-4 flex justify-center bg-slate-100">
            <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', height: `${1123 * zoom}px` }}>
              <ResumePreview data={data} />
            </div>
          </div>
        </main>
      </div>

      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} resumeId={data.id} />
      <TemplateMarket
        open={marketOpen}
        onOpenChange={setMarketOpen}
        user={user}
        onUse={(tpl: CustomTemplate) => updateStyle({ ...data.style, template: 'custom', customTemplateId: tpl.id })}
      />

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><History className="w-5 h-5 text-[#0369A1]" /> 历史版本</DialogTitle>
            <DialogDescription>编辑内容会自动保存，也可手动创建版本快照</DialogDescription>
          </DialogHeader>
          <Button onClick={saveVersion} className="bg-[#0369A1] hover:bg-[#0284C7] cursor-pointer text-[13px] w-full">
            <Save className="w-3.5 h-3.5 mr-1" /> 保存当前为历史版本
          </Button>
          <div className="space-y-2 max-h-80 overflow-y-auto mt-2">
            {historyList.length === 0 && <p className="text-center text-[12px] text-slate-400 py-6">暂无历史版本</p>}
            {historyList.map((v) => (
              <div key={v.id} className="flex items-center justify-between border border-slate-200 rounded-lg p-3">
                <div>
                  <p className="text-[12px] font-medium text-slate-700">{v.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{new Date(v.createdAt).toLocaleString('zh-CN')}</p>
                </div>
                <Button variant="outline" size="sm" className="cursor-pointer text-[11px]" onClick={() => restore(v.data)}>
                  <RotateCcw className="w-3 h-3 mr-1" /> 恢复
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
