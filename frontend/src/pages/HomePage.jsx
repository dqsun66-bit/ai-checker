import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory } from '../lib/history.js'
import { isLoggedIn, getEmail, clearAuth } from '../lib/auth.js'

const RISK_BADGE = {
  '高风险': 'text-[#E74C3C] bg-[#E74C3C]/10 border-[#E74C3C]/30',
  '中风险': 'text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30',
  '低风险': 'text-[#2D7A14] bg-[#2D7A14]/10 border-[#2D7A14]/30',
}

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.3 24.3 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5m-4.75-11.396c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 0 1-1.59.659H9.06a2.25 2.25 0 0 1-1.591-.659L5 14.5m14 0V5.25A2.25 2.25 0 0 0 16.75 3h-9.5A2.25 2.25 0 0 0 5 5.25v9.25" />
      </svg>
    ),
    title: '困惑度分析',
    desc: '基于n-gram语言模型，模拟计算文本困惑度，AI生成文本往往具有更高的可预测性。',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 1.037-.443 48.1 48.1 0 0 0 5.637-.5c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.4 48.4 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
      </svg>
    ),
    title: '语言特征检测',
    desc: '识别AI高频词汇（如"此外""综上所述"等），量化AI特征词密度和词汇丰富度。',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
      </svg>
    ),
    title: '句式模式分析',
    desc: '分析句长标准差、相邻句式相似度、段首重复率，AI文本句式往往过于整齐划一。',
  },
]

function DiamondDivider() {
  return (
    <div className="flex items-center gap-2 w-full py-3 max-w-4xl mx-auto">
      <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.4))' }} />
      <div className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
      <div className="w-1 h-1 rotate-45 bg-[#D4AF37]/60" />
      <div className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
      <div className="flex-1 h-px" style={{ background: 'linear-gradient(to left, transparent, rgba(212,175,55,0.4))' }} />
    </div>
  )
}

function CloudWave() {
  return (
    <svg viewBox="0 0 500 14" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-xs mx-auto h-3 opacity-60 mt-2">
      {Array.from({ length: 13 }).map((_, i) => (
        <path
          key={i}
          d={`M${i * 40},7 Q${i * 40 + 10},0 ${i * 40 + 20},7 Q${i * 40 + 30},14 ${i * 40 + 40},7`}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  )
}

function fmtTime(iso) {
  const d = new Date(iso)
  return d.getFullYear() + '-'
    + String(d.getMonth() + 1).padStart(2, '0') + '-'
    + String(d.getDate()).padStart(2, '0') + ' '
    + String(d.getHours()).padStart(2, '0') + ':'
    + String(d.getMinutes()).padStart(2, '0')
}

export default function HomePage() {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])

  useEffect(() => { setHistory(getHistory()) }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#D4AF37]/20 bg-[#130505]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl" style={{ fontFamily: "'Ma Shan Zheng', serif", color: '#D4AF37', textShadow: '0 0 20px rgba(212,175,55,0.4)' }}>
              墨鉴
            </span>
            <span className="text-[10px] tracking-[0.3em] text-[#D4AF37]/40 uppercase">AI Checker</span>
          </div>
          <div className="flex items-center gap-3">
            {isLoggedIn() ? (
              <>
                <span className="text-sm text-[#FFF8E7]/50" style={{ fontFamily: "'Noto Serif SC', serif" }}>{getEmail()}</span>
                <button
                  onClick={() => { clearAuth(); setHistory(getHistory()) }}
                  className="rounded-lg border border-[#D4AF37]/25 px-3 py-1.5 text-sm text-[#D4AF37]/70 transition hover:bg-[#D4AF37]/10"
                  style={{ fontFamily: "'Noto Serif SC', serif" }}
                >
                  退出
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="rounded-lg px-4 py-1.5 text-sm font-medium text-[#130505] transition hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #D4AF37, #AA8214)', fontFamily: "'Noto Serif SC', serif" }}
              >
                登录
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-6">
        <section className="py-20 text-center">
          <p className="animate-fade-up text-[#D4AF37]/40 text-xs tracking-[0.5em] uppercase mb-4">AI Content Detection System</p>
          <h1
            className="animate-fade-up text-[#D4AF37] leading-tight"
            style={{ fontFamily: "'Ma Shan Zheng', serif", fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', textShadow: '0 0 40px rgba(212,175,55,0.35)' }}
          >
            AI论文查重检测系统
          </h1>
          <CloudWave />
          <p className="animate-fade-up-delay-1 mx-auto mt-5 max-w-2xl text-base text-[#FFF8E7]/50" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            基于多维度语言特征分析的AIGC内容检测
          </p>

          <div className="animate-fade-up-delay-2 mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate(isLoggedIn() ? '/detect' : '/auth?redirect=/detect')}
              className="rounded-xl px-8 py-3.5 text-base font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              style={{ background: 'linear-gradient(135deg, #B91C1C, #7B0000)', color: '#FFF8E7', boxShadow: '0 4px 20px rgba(185,28,28,0.35)', fontFamily: "'Noto Serif SC', serif" }}
            >
              粘贴文本检测
            </button>
            <button
              onClick={() => navigate(isLoggedIn() ? '/detect?upload=1' : '/auth?redirect=/detect')}
              className="rounded-xl border border-[#D4AF37]/30 bg-transparent px-8 py-3.5 text-base font-semibold text-[#D4AF37] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D4AF37]/10 hover:shadow-lg"
              style={{ fontFamily: "'Noto Serif SC', serif" }}
            >
              上传文件检测
            </button>
          </div>
        </section>

        <DiamondDivider />

        <section className="animate-fade-up-delay-3 mx-auto grid w-full max-w-4xl gap-6 pb-16 pt-8 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="group rounded-2xl border border-[#D4AF37]/15 bg-[#0F0404]/80 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#D4AF37]/40 hover:shadow-lg hover:shadow-[#D4AF37]/5">
              <div className="mb-4 text-[#D4AF37] transition-transform duration-200 group-hover:scale-110">{f.icon}</div>
              <h3 className="mb-2 text-base font-semibold text-[#FFF8E7]" style={{ fontFamily: "'Noto Serif SC', serif" }}>{f.title}</h3>
              <p className="text-sm leading-relaxed text-[#FFF8E7]/45" style={{ fontFamily: "'Noto Serif SC', serif" }}>{f.desc}</p>
            </div>
          ))}
        </section>

        {history.length > 0 && (
          <section className="mx-auto w-full max-w-4xl pb-16">
            <h2 className="mb-4 text-base font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>历史检测记录</h2>
            <div className="divide-y divide-[#D4AF37]/10 overflow-hidden rounded-2xl border border-[#D4AF37]/15 bg-[#0F0404]/80">
              {history.map((h) => (
                <button key={h.id} onClick={() => navigate('/result', { state: { result: h.result, title: h.title } })} className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-[#D4AF37]/5">
                  <span className="shrink-0 text-xs text-[#FFF8E7]/30 sm:w-36">{fmtTime(h.time)}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[#FFF8E7]/65">{h.title || '未命名文本'}</span>
                  <span className="shrink-0 text-sm font-semibold text-[#D4AF37]">{h.overall_score.toFixed(1)}%</span>
                  <span className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-semibold ${RISK_BADGE[h.risk_level] || ''}`}>{h.risk_level}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#D4AF37]/15 py-6 text-center text-xs text-[#D4AF37]/30" style={{ fontFamily: "'Noto Serif SC', serif" }}>
        墨鉴 · AI论文查重检测系统 · JavaEE课程设计作品
      </footer>
    </div>
  )
}
