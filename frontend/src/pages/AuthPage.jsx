import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { saveAuth } from '../lib/auth.js'

export default function AuthPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/detect'
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) { setError('请填写邮箱和密码'); return }
    if (!isLogin && password !== confirm) { setError('两次输入的密码不一致'); return }
    if (password.length < 6) { setError('密码至少6位'); return }

    setLoading(true)
    try {
      const url = isLogin ? '/api/login' : '/api/register'
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || '操作失败')
      saveAuth(data.token, data.email)
      navigate(redirect, { replace: true })
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const inputCls = "w-full rounded-lg border border-[#D4AF37]/20 bg-[#0F0505] px-4 py-2.5 text-sm text-[#FFF8E7] placeholder-[#FFF8E7]/25 outline-none transition focus:border-[#D4AF37]/50"

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#D4AF37]/20 bg-[#130505]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center px-6 py-3">
          <button onClick={() => navigate('/')} className="text-2xl hover:opacity-80" style={{ fontFamily: "'Ma Shan Zheng', serif", color: '#D4AF37', textShadow: '0 0 20px rgba(212,175,55,0.4)' }}>墨鉴</button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <h1 className="mb-8 text-center text-[#D4AF37]" style={{ fontFamily: "'Ma Shan Zheng', serif", fontSize: '2rem', textShadow: '0 0 20px rgba(212,175,55,0.3)' }}>
            {isLogin ? '登录' : '注册'}
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#D4AF37]/60" style={{ fontFamily: "'Noto Serif SC', serif" }}>邮箱</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#D4AF37]/60" style={{ fontFamily: "'Noto Serif SC', serif" }}>密码</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少6位" className={inputCls} />
            </div>
            {!isLogin && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#D4AF37]/60" style={{ fontFamily: "'Noto Serif SC', serif" }}>确认密码</label>
                <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="再次输入密码" className={inputCls} />
              </div>
            )}
            {error && <div className="rounded-lg border border-[#E74C3C]/30 bg-[#E74C3C]/10 px-4 py-2.5 text-sm text-[#E74C3C]">{error}</div>}
            <button type="submit" disabled={loading} className="w-full rounded-xl py-3 text-sm font-semibold transition hover:-translate-y-0.5 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #B91C1C, #7B0000)', color: '#FFF8E7', boxShadow: '0 4px 20px rgba(185,28,28,0.3)', fontFamily: "'Noto Serif SC', serif" }}>
              {loading ? '处理中...' : isLogin ? '登录' : '注册'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#FFF8E7]/40" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            {isLogin ? '没有账号？' : '已有账号？'}
            <button onClick={() => { setIsLogin(!isLogin); setError(null) }} className="ml-1 text-[#D4AF37] hover:underline">{isLogin ? '去注册' : '去登录'}</button>
          </p>
        </div>
      </main>

      <footer className="border-t border-[#D4AF37]/15 py-6 text-center text-xs text-[#D4AF37]/30" style={{ fontFamily: "'Noto Serif SC', serif" }}>墨鉴 · AI论文查重检测系统 · JavaEE课程设计作品</footer>
    </div>
  )
}
