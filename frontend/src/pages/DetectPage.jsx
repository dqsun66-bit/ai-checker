import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useSearchParams, Navigate } from 'react-router-dom'
import { authHeaders, isLoggedIn } from '../lib/auth.js'

const STEPS = ['正在提取特征...', '正在分析句式...', '正在计算AI率...']

function ProgressBar({ step }) {
  const pct = ((step + 1) / STEPS.length) * 100
  return (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/20 bg-[#0F0404]/80 p-6">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[#D4AF37] font-medium" style={{ fontFamily: "'Noto Serif SC', serif" }}>{STEPS[step]}</span>
        <span className="text-[#FFF8E7]/30">{step + 1}/{STEPS.length}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#0B0303]">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: pct + '%', background: 'linear-gradient(90deg, #7B0000, #B91C1C, #D4AF37)' }} />
      </div>
    </div>
  )
}

export default function DetectPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fileRef = useRef(null)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => { if (params.get('upload') === '1') fileRef.current?.click() }, [])

  const wordCount = text.replace(/\s/g, '').length

  const loadFile = useCallback((file) => {
    if (!file || !file.name.endsWith('.txt')) return
    const reader = new FileReader()
    reader.onload = (e) => setText(e.target.result)
    reader.readAsText(file, 'utf-8')
  }, [])

  const handleDrop = useCallback((e) => { e.preventDefault(); setDragging(false); loadFile(e.dataTransfer.files?.[0]) }, [loadFile])

  async function handleSubmit() {
    if (!text.trim()) { setError('请输入待检测的文本内容'); return }
    setLoading(true); setStep(0); setError(null)
    const t1 = setTimeout(() => setStep(1), 800)
    const t2 = setTimeout(() => setStep(2), 1800)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    try {
      const res = await fetch('/api/detect', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ text, title: title || undefined }), signal: controller.signal })
      clearTimeout(timeout)
      if (res.status === 401) { navigate('/auth'); return }
      if (!res.ok) throw new Error('服务端错误 (HTTP ' + res.status + ')')
      const data = await res.json()
      navigate('/result', { state: { result: data, title } })
    } catch (err) {
      clearTimeout(timeout)
      if (err.name === 'AbortError') setError('请求超时，请检查后端服务是否正常运行')
      else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) setError('网络连接失败，请确认后端已启动（localhost:8000）')
      else setError(err.message || '检测失败，请稍后重试')
    } finally { clearTimeout(t1); clearTimeout(t2); setLoading(false) }
  }

  if (!isLoggedIn()) return <Navigate to="/auth?redirect=/detect" replace />

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#D4AF37]/20 bg-[#130505]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center px-6 py-3">
          <button onClick={() => navigate('/')} className="text-2xl hover:opacity-80" style={{ fontFamily: "'Ma Shan Zheng', serif", color: '#D4AF37', textShadow: '0 0 20px rgba(212,175,55,0.4)' }}>墨鉴</button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-6 py-10">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#D4AF37]/60" style={{ fontFamily: "'Noto Serif SC', serif" }}>论文标题（可选）</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="输入论文标题..." className="w-full rounded-lg border border-[#D4AF37]/20 bg-[#0F0505] px-4 py-2.5 text-sm text-[#FFF8E7] placeholder-[#FFF8E7]/25 outline-none transition focus:border-[#D4AF37]/50" />
        </div>

        <div
          className={`relative rounded-2xl border-2 transition ${dragging ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#D4AF37]/15 bg-[#0F0404]/80'}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <textarea rows={20} value={text} onChange={(e) => setText(e.target.value)} placeholder="在此粘贴待检测文本，或拖拽 .txt 文件到此区域..." className="w-full resize-none rounded-2xl bg-transparent px-5 py-4 text-sm leading-relaxed text-[#FFF8E7]/80 placeholder-[#FFF8E7]/20 outline-none" style={{ fontFamily: "'Noto Serif SC', serif" }} />
          {dragging && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-[#D4AF37]/10">
              <span className="text-lg font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>释放文件以导入</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#FFF8E7]/35">字数：{wordCount}</span>
            <label className="cursor-pointer text-sm text-[#D4AF37] hover:underline" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              上传 .txt 文件
              <input ref={fileRef} type="file" accept=".txt" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
            </label>
          </div>
          <button onClick={handleSubmit} disabled={loading || !text.trim()} className="rounded-xl px-8 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40" style={{ background: 'linear-gradient(135deg, #B91C1C, #7B0000)', color: '#FFF8E7', boxShadow: '0 4px 20px rgba(185,28,28,0.35)', fontFamily: "'Noto Serif SC', serif" }}>
            {loading ? '检测中...' : '开始检测'}
          </button>
        </div>

        {loading && <ProgressBar step={step} />}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-[#E74C3C]/30 bg-[#E74C3C]/10 px-5 py-3">
            <span className="text-sm text-[#E74C3C]">{error}</span>
          </div>
        )}
      </main>

      <footer className="border-t border-[#D4AF37]/15 py-6 text-center text-xs text-[#D4AF37]/30" style={{ fontFamily: "'Noto Serif SC', serif" }}>墨鉴 · AI论文查重检测系统 · JavaEE课程设计作品</footer>
    </div>
  )
}
