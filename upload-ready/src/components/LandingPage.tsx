import { useState } from 'react'
import {
  FileText, Sparkles, Download, Palette, ShieldCheck, Zap, ArrowRight,
  Check, Star, Menu, Eye, Lock, Clock, ChevronRight, Layers,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TEMPLATES } from '@/lib/resume-data'
import { createSampleResume } from '@/lib/resume-data'
import type { TemplateId } from '@/types/resume'
import ResumePreview from './ResumePreview'

export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('minimal')
  const sample = createSampleResume()
  sample.style = { ...sample.style, template: activeTemplate }

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <style>{`
        @keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
        @keyframes floatSlow { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
        @keyframes shimmer { 0% { background-position: -200% center } 100% { background-position: 200% center } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(20px) } to { opacity:1; transform: translateY(0) } }
        .float-a { animation: float 6s ease-in-out infinite; }
        .float-b { animation: floatSlow 8s ease-in-out infinite; }
        .fade-up { animation: fadeUp .7s ease-out both; }
        .gradient-text { background: linear-gradient(100deg,#0369A1,#0EA5E9,#22C55E,#0EA5E9); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent; animation: shimmer 5s linear infinite; }
      `}</style>

      <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0369A1] to-[#0EA5E9] text-white flex items-center justify-center shadow-lg shadow-sky-500/20"><FileText className="w-5 h-5" /></div>
            <span className="font-black text-xl text-[#0C4A6E] tracking-tight">履历</span>
          </button>

          <nav className="hidden md:flex items-center gap-8 text-[13px] text-slate-600">
            <button onClick={() => scrollTo('templates')} className="hover:text-[#0369A1] transition-colors cursor-pointer">模板 Gallery</button>
            <button onClick={() => scrollTo('features')} className="hover:text-[#0369A1] transition-colors cursor-pointer">功能亮点</button>
            <button onClick={() => scrollTo('steps')} className="hover:text-[#0369A1] transition-colors cursor-pointer">如何使用</button>
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onEnter} className="hidden sm:inline-flex cursor-pointer text-[13px]">登录</Button>
            <Button onClick={onEnter} className="bg-gradient-to-r from-[#0369A1] to-[#0EA5E9] hover:from-[#0284C7] hover:to-[#38BDF8] cursor-pointer text-[13px] shadow-md shadow-sky-500/20">
              免费开始 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden cursor-pointer text-slate-600"><Menu className="w-5 h-5" /></button>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-slate-100 px-5 py-3 space-y-1">
            {[['templates', '模板 Gallery'], ['features', '功能亮点'], ['steps', '如何使用']].map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)} className="block w-full text-left py-2 text-[13px] text-slate-600 hover:text-[#0369A1] cursor-pointer">{label}</button>
            ))}
          </div>
        )}
      </header>

      <section className="relative pt-32 pb-20 px-5 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F0F9FF] via-white to-[#ECFDF5] -z-10" />
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-sky-200/40 blur-3xl -z-10" />
        <div className="absolute top-20 -right-32 w-[460px] h-[460px] rounded-full bg-emerald-200/30 blur-3xl -z-10" />
        <div className="absolute inset-0 opacity-[0.4] -z-10" style={{ backgroundImage: 'radial-gradient(#bae6fd 1px, transparent 1px)', backgroundSize: '28px 28px', maskImage: 'linear-gradient(to bottom, black, transparent 75%)' }} />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-[#0369A1] text-[12px] font-medium mb-7">
              <Sparkles className="w-3.5 h-3.5" /> 9 套精选模板 · 一键生成专业简历
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-black leading-[1.12] tracking-tight text-slate-900">
              让好简历<br />
              <span className="gradient-text">为你赢得机会</span>
            </h1>
            <p className="mt-6 text-[17px] leading-8 text-slate-500 max-w-lg">
              只需填写信息、挑选喜欢的模板，几分钟生成一份排版精美的专业简历。支持 PDF 与可编辑 Word 导出，随时回来继续修改。
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" onClick={onEnter} className="h-13 px-7 bg-gradient-to-r from-[#0369A1] to-[#0EA5E9] hover:from-[#0284C7] hover:to-[#38BDF8] cursor-pointer text-[15px] shadow-lg shadow-sky-500/25">
                免费开始制作 <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => scrollTo('templates')} className="h-13 px-7 cursor-pointer text-[15px] bg-white/70">
                浏览模板
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-slate-500">
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-500" /> 无需信用卡</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-500" /> 3 分钟完成</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-green-500" /> 数据云端保存</span>
            </div>
          </div>

          <div className="relative hidden lg:flex items-center justify-center fade-up" style={{ animationDelay: '.15s' }}>
            <div className="absolute w-[460px] h-[600px] rounded-[40px] bg-gradient-to-br from-sky-100 to-emerald-100 rotate-6 opacity-70" />
            <div className="absolute w-[440px] h-[580px] rounded-[36px] border-2 border-dashed border-sky-200 -rotate-3" />
            <div className="relative float-a">
              <div className="rounded-2xl shadow-[0_30px_80px_rgba(2,132,199,0.25)] overflow-hidden ring-1 ring-slate-200">
                <div className="origin-top-left" style={{ transform: 'scale(0.62)', width: 794, height: 560 }}>
                  <ResumePreview data={sample} mode="view" />
                </div>
              </div>
            </div>
            <div className="absolute -left-6 top-10 float-b bg-white rounded-xl shadow-xl shadow-slate-300/40 px-4 py-3 flex items-center gap-3 ring-1 ring-slate-100">
              <div className="w-9 h-9 rounded-lg bg-green-100 text-green-600 flex items-center justify-center"><Download className="w-4.5 h-4.5" /></div>
              <div><p className="text-[12px] font-semibold text-slate-800">PDF 已导出</p><p className="text-[10px] text-slate-400">排版完美保留</p></div>
            </div>
            <div className="absolute -right-2 bottom-16 float-a bg-white rounded-xl shadow-xl shadow-slate-300/40 px-4 py-3 flex items-center gap-3 ring-1 ring-slate-100" style={{ animationDelay: '1s' }}>
              <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#0369A1] flex items-center justify-center"><Palette className="w-4.5 h-4.5" /></div>
              <div><p className="text-[12px] font-semibold text-slate-800">9 套模板</p><p className="text-[10px] text-slate-400">风格随心切换</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 border-y border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['9+', '精美模板'], ['3 分钟', '快速生成'], ['PDF + Word', '双格式导出'], ['100%', '免费使用']].map(([n, l]) => (
            <div key={l}><p className="text-2xl sm:text-3xl font-black text-[#0C4A6E]">{n}</p><p className="text-[12px] text-slate-400 mt-1">{l}</p></div>
          ))}
        </div>
      </section>

      <section id="templates" className="py-24 px-5 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-1.5 text-[#0369A1] text-[12px] font-bold tracking-widest uppercase mb-3"><Layers className="w-4 h-4" /> Template Gallery</div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">找到属于你的那一套</h2>
            <p className="mt-3 text-[15px] text-slate-500">从简约到创意，每种风格都精心打磨排版细节</p>
          </div>
          <div className="flex justify-center mb-9">
            <div className="inline-flex flex-wrap justify-center gap-1.5 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
              {TEMPLATES.map((tpl) => (
                <button key={tpl.id} onClick={() => setActiveTemplate(tpl.id)} className={`px-3 py-2 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${activeTemplate === tpl.id ? 'bg-[#0369A1] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(15,23,42,0.12)] p-5 border border-slate-200 ring-1 ring-white">
              <div className="origin-top-left" style={{ transform: 'scale(0.66)', width: 794, height: 470 }}>
                <ResumePreview data={sample} mode="view" />
              </div>
            </div>
          </div>
          <div className="text-center mt-7">
            <Button onClick={onEnter} className="bg-gradient-to-r from-[#0369A1] to-[#0EA5E9] cursor-pointer text-[14px] px-6">
              使用「{TEMPLATES.find((x) => x.id === activeTemplate)?.name}」模板 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      <section id="features" className="py-24 px-5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-1.5 text-[#0369A1] text-[12px] font-bold tracking-widest uppercase mb-3"><Star className="w-4 h-4" /> Why 履历</div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">专注内容，排版交给我们</h2>
            <p className="mt-3 text-[15px] text-slate-500">每一处细节，都为你的求职加分</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Palette, title: '9 套精心设计的模板', desc: '简约、商务、创意、时间轴、侧边栏……自由切换，配色图案随心调整。', color: 'sky' },
              { icon: Zap, title: '表单填写，实时预览', desc: '按模块填写信息，右侧即时看到成品效果，所见即所得。', color: 'amber' },
              { icon: Download, title: 'PDF + Word 双导出', desc: '一键下载标准 PDF 投递，或导出可编辑 Word 继续修改。', color: 'emerald' },
              { icon: ShieldCheck, title: '云端保存不丢失', desc: '登录账号后自动同步，历史版本可回溯，换设备继续编辑。', color: 'violet' },
              { icon: Eye, title: '受控分享链接', desc: '生成只读链接给招聘方，支持密码、有效期和访问统计。', color: 'rose' },
              { icon: Lock, title: '隐私安全', desc: '你的数据只属于你，随时导出 JSON 备份，完全掌控。', color: 'slate' },
            ].map((f, i) => (
              <div key={f.title} className="fade-up group p-7 rounded-2xl border border-slate-200 bg-white hover:border-[#0EA5E9] hover:shadow-xl hover:shadow-sky-500/10 transition-all duration-300 cursor-pointer" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${f.color === 'sky' ? 'bg-sky-100 text-[#0369A1]' : f.color === 'amber' ? 'bg-amber-100 text-amber-600' : f.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' : f.color === 'violet' ? 'bg-violet-100 text-violet-600' : f.color === 'rose' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-[17px] font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-[13px] leading-6 text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="steps" className="py-24 px-5 bg-gradient-to-br from-[#F0F9FF] to-[#ECFDF5]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-1.5 text-[#0369A1] text-[12px] font-bold tracking-widest uppercase mb-3"><Clock className="w-4 h-4" /> How it works</div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">三步，搞定一份好简历</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-sky-300 via-sky-400 to-emerald-300 -z-0" />
            {[
              { n: '01', icon: FileText, title: '填写你的信息', desc: '按模块填写基本信息、教育、实习、项目和技能，支持后续随时修改。' },
              { n: '02', icon: Palette, title: '挑选喜欢的模板', desc: '从 9 套模板中选一套，调整配色、字体和布局，实时预览效果。' },
              { n: '03', icon: Download, title: '一键导出投递', desc: '下载 PDF 直接投递，或导出 Word 继续编辑，也可生成分享链接。' },
            ].map((s, i) => (
              <div key={s.n} className="fade-up relative bg-white rounded-2xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0369A1] to-[#0EA5E9] text-white flex items-center justify-center mb-5 shadow-lg shadow-sky-500/25 relative z-10"><s.icon className="w-7 h-7" /></div>
                <span className="absolute top-7 right-8 text-4xl font-black text-slate-100">{s.n}</span>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{s.title}</h3>
                <p className="text-[13px] leading-6 text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-5">
        <div className="max-w-6xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] px-8 py-16 text-center text-white">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-emerald-300/20 blur-2xl" />
          <Sparkles className="w-10 h-10 mx-auto mb-5 text-sky-200" />
          <h2 className="text-4xl font-black tracking-tight">准备好开始了吗？</h2>
          <p className="mt-4 text-white/80 text-[15px]">免费使用，几分钟生成你的第一份专业简历</p>
          <Button size="lg" onClick={onEnter} className="mt-8 h-13 px-8 bg-white text-[#0369A1] hover:bg-sky-50 cursor-pointer text-[15px] shadow-xl">
            立即免费制作 <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-10 px-5 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0369A1] to-[#0EA5E9] text-white flex items-center justify-center"><FileText className="w-4 h-4" /></div>
            <span className="font-black text-[#0C4A6E]">履历</span>
            <span className="text-[12px] text-slate-400 ml-2">让好简历为你赢得机会</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[12px] text-slate-500">
            <a href="/templates.html" className="hover:text-[#0369A1] cursor-pointer flex items-center gap-1">模板展示 <ChevronRight className="w-3 h-3" /></a>
            <a href="/guide.html" className="hover:text-[#0369A1] cursor-pointer flex items-center gap-1">简历写作指南 <ChevronRight className="w-3 h-3" /></a>
            <button onClick={onEnter} className="hover:text-[#0369A1] cursor-pointer">进入应用</button>
          </div>
        </div>
        <p className="text-center text-[11px] text-slate-400 mt-8">© {new Date().getFullYear()} 履历 · Resume Builder</p>
      </footer>
    </div>
  )
}
