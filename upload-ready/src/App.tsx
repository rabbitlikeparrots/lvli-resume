import { useEffect, useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import LandingPage from '@/components/LandingPage'
import AuthPage from '@/components/AuthPage'
import Dashboard from '@/components/Dashboard'
import ResumeEditor from '@/components/ResumeEditor'
import ShareView from '@/components/ShareView'
import { auth, cloudSync } from '@/lib/storage'
import { getSupabase } from '@/lib/supabase'
import type { User } from '@/types/resume'

type Route =
  | { page: 'home' }
  | { page: 'auth' }
  | { page: 'dashboard' }
  | { page: 'editor'; id: string }
  | { page: 'share'; token: string }

const parseHash = (): Route => {
  const hash = window.location.hash
  const shareMatch = hash.match(/^#\/share\/(.+)$/)
  if (shareMatch) return { page: 'share', token: shareMatch[1] }
  const editMatch = hash.match(/^#\/edit\/(.+)$/)
  if (editMatch) return { page: 'editor', id: editMatch[1] }
  if (hash === '#/dashboard') return { page: 'dashboard' }
  if (hash === '#/login') return { page: 'auth' }
  return { page: 'home' }
}

const supabaseUserToLocal = (u: { id: string; email?: string; phone?: string }): User => ({
  id: `sb_${u.id}`,
  email: u.email || '',
  phone: u.phone || '',
  password: '',
  nickname: u.email?.split('@')[0] || u.phone?.slice(-4) || '用户',
  createdAt: new Date().toISOString(),
})

function App() {
  const [route, setRoute] = useState<Route>(parseHash)
  const [user, setUser] = useState<User | null>(() => {
    const local = auth.currentUser()
    if (local) return local
    return null
  })
  const [checkingCloud, setCheckingCloud] = useState(true)

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    let mounted = true
    const check = async () => {
      const sb = getSupabase()
      if (sb) {
        const { data } = await sb.auth.getSession()
        if (mounted && data.session?.user) {
          const u = supabaseUserToLocal(data.session.user)
          setUser(u)
          try { await cloudSync.pull(u.id) } catch { /* 云端表未建时静默降级 */ }
        }
      }
      if (mounted) setCheckingCloud(false)
    }
    check()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (checkingCloud) return
    const needsAuth = route.page === 'dashboard' || route.page === 'editor'
    if (needsAuth && !user) window.location.hash = '#/login'
  }, [route.page, user, checkingCloud])

  const go = (hash: string) => { window.location.hash = hash }

  const handleAuthSuccess = () => {
    const sb = getSupabase()
    if (sb) {
      sb.auth.getSession().then(({ data }) => {
        setUser(data.session?.user ? supabaseUserToLocal(data.session.user) : auth.currentUser())
      })
    } else {
      setUser(auth.currentUser())
    }
    go('#/dashboard')
  }

  const handleEnter = () => go(user ? '#/dashboard' : '#/login')

  if (route.page === 'share') {
    return <><ShareView token={route.token} /><Toaster position="top-center" /></>
  }

  if (checkingCloud) {
    return <div className="min-h-screen bg-[#F0F9FF] flex items-center justify-center text-[#0369A1] text-sm">加载中…</div>
  }

  if (route.page === 'home' || route.page === 'auth') {
    if (route.page === 'auth') {
      return <><AuthPage onSuccess={handleAuthSuccess} onBack={() => go('')} /><Toaster position="top-center" /></>
    }
    return <><LandingPage onEnter={handleEnter} /><Toaster position="top-center" /></>
  }

  if (!user) {
    return <div className="min-h-screen bg-[#F0F9FF] flex items-center justify-center text-[#0369A1] text-sm">跳转登录中…</div>
  }

  if (route.page === 'editor') {
    return <><ResumeEditor user={user} resumeId={route.id} onBack={() => go('#/dashboard')} /><Toaster position="top-center" /></>
  }

  return (
    <>
      <Dashboard
        user={user}
        onOpen={(id) => go(`#/edit/${id}`)}
        onLogout={async () => {
          const sb = getSupabase()
          if (sb) await sb.auth.signOut()
          auth.logout()
          setUser(null)
          window.location.hash = ''
        }}
      />
      <Toaster position="top-center" />
    </>
  )
}

export default App
