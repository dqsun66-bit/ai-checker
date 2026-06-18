import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ScoreRing from '../components/ScoreRing.jsx'
import FeatureRadar from '../components/FeatureRadar.jsx'
import ParagraphCard from '../components/ParagraphCard.jsx'
import { pushHistory } from '../lib/history.js'

async function exportPDF(el, title) {
  const html2canvas = (await import('html2canvas-pro')).default
  const { jsPDF } = await import('jspdf')
  const canvas = await html2canvas(el, { backgroundColor: '#0B0303', scale: 2, useCORS: true })
  const imgW = 190, pageH = 277
  const imgH = (canvas.height * imgW) / canvas.width
  const pdf = new jsPDF('p', 'mm', 'a4')
  let y = 0
  while (y < imgH) {
    if (y > 0) pdf.addPage()
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10 - y, imgW, imgH, undefined, 'FAST')
    y += pageH
  }
  pdf.save(title ? 'AI检测报告-' + title.slice(0, 20) + '.pdf' : 'AI检测报告.pdf')
}

function DiamondDivider() {
  return (
    <div className="flex items-center gap-2 w-full py-3">
      <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.4))' }} />
      <div className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
      <div className="w-1 h-1 rotate-45 bg-[#D4AF37]/60" />
      <div className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
      <div className="flex-1 h-px" style={{ background: 'linear-gradient(to left, transparent, rgba(212,175,55,0.4))' }} />
    </div>
  )
}

export default function ResultPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const reportRef = useRef(null)
  const result = state?.result
  const title = state?.title
  const [exporting, setExporting] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => { if (result) pushHistory(result, title) }, [result, title])

  async function handleExport() {
    if (!reportRef.current) return
    setExporting(true)
    try { await exportPDF(reportRef.current, title) } finally { setExporting(false) }
  }

  function handleCopy() {
    const text = [title ? '论文标题: ' + title : '', '本文AI率: ' + result.overall_score.toFixed(1) + '%', '风险等级: ' + result.risk_level, '总词数: ' + result.total_words, '总句数: ' + result.total_sentences].filter(Boolean).join('，')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-[#FFF8E7]/40" style={{ fontFamily: "'Noto Serif SC', serif" }}>暂无检测结果</p>
          <button onClick={() => navigate('/detect')} className="text-[#D4AF37] hover:underline" style={{ fontFamily: "'Noto Serif SC', serif" }}>去检测</button>
        </div>
      </div>
    )
  }

  const now = new Date()
  const timeStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')

  const featureRows = [
    ['AI特征词密度', ((result.feature_summary?.keyword_score ?? 0) * 100).toFixed(1) + '%'],
    ['句式均匀度', ((result.feature_summary?.pattern_score ?? 0) * 100).toFixed(1) + '%'],
    ['词汇丰富度', ((result.feature_summary?.vocab_richness ?? 0) * 100).toFixed(1) + '%'],
    ['困惑度指标', ((result.feature_summary?.perplexity_score ?? 0) * 100).toFixed(1) + '%'],
    ['平均句长', (result.feature_summary?.avg_sentence_len?.toFixed(1) ?? '-') + ' 词/句'],
    ['句长标准差', (result.feature_summary?.length_std?.toFixed(2) ?? '-')],
    ['标点多样性', String(result.feature_summary?.punct_diversity ?? '-') + ' 种'],
  ]

  const btnCls = "rounded-lg border border-[#D4AF37]/25 bg-transparent px-4 py-2 text-sm text-[#D4AF37]/70 transition hover:bg-[#D4AF37]/10"

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#D4AF37]/20 bg-[#130505]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <button onClick={() => navigate('/')} className="text-2xl hover:opacity-80" style={{ fontFamily: "'Ma Shan Zheng', serif", color: '#D4AF37', textShadow: '0 0 20px rgba(212,175,55,0.4)' }}>墨鉴</button>
          <div className="flex gap-2">
            <button onClick={handleCopy} className={btnCls} style={{ fontFamily: "'Noto Serif SC', serif" }}>{copied ? '已复制 ✓' : '复制摘要'}</button>
            <button onClick={() => navigate('/detect')} className={btnCls} style={{ fontFamily: "'Noto Serif SC', serif" }}>重新检测</button>
            <button onClick={handleExport} disabled={exporting} className="rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-90 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #D4AF37, #AA8214)', color: '#130505', fontFamily: "'Noto Serif SC', serif" }}>
              {exporting ? '生成中...' : '导出PDF报告'}
            </button>
          </div>
        </div>
      </header>

      <main ref={reportRef} className="mx-auto w-full max-w-5xl space-y-8 px-6 py-10">
        <div className="text-center">
          <h1 className="text-[#D4AF37]" style={{ fontFamily: "'Ma Shan Zheng', serif", fontSize: '2rem', textShadow: '0 0 20px rgba(212,175,55,0.3)' }}>AI内容检测报告</h1>
          {title && <h2 className="mt-2 text-lg text-[#FFF8E7]/65" style={{ fontFamily: "'Noto Serif SC', serif" }}>{title}</h2>}
          <p className="mt-1 text-xs text-[#FFF8E7]/30">检测时间：{timeStr}</p>
        </div>

        <DiamondDivider />

        <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0F0404]/80 p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <ScoreRing score={result.overall_score} />
            <div className="grid grid-cols-2 gap-x-10 gap-y-4 text-center sm:text-left">
              <Stat value={result.total_words} label="总词数" />
              <Stat value={result.total_sentences} label="总句数" />
              <Stat value={result.feature_summary?.avg_sentence_len?.toFixed(1) ?? '-'} label="平均句长" />
              <Stat value={result.feature_summary?.punct_diversity ?? '-'} label="标点多样性" />
            </div>
          </div>
        </section>

        {result.feature_summary && (
          <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0F0404]/80 p-6">
            <h3 className="mb-2 text-base font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>特征分析</h3>
            <FeatureRadar summary={result.feature_summary} />
          </section>
        )}

        <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0F0404]/80 p-6">
          <h3 className="mb-4 text-base font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>各维度特征详情</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#D4AF37]/15 text-left text-[#D4AF37]/55">
                <th className="pb-2 font-medium" style={{ fontFamily: "'Noto Serif SC', serif" }}>维度</th>
                <th className="pb-2 font-medium" style={{ fontFamily: "'Noto Serif SC', serif" }}>数值</th>
              </tr>
            </thead>
            <tbody>
              {featureRows.map(([dim, val]) => (
                <tr key={dim} className="border-b border-[#D4AF37]/10">
                  <td className="py-2.5 text-[#FFF8E7]/55" style={{ fontFamily: "'Noto Serif SC', serif" }}>{dim}</td>
                  <td className="py-2.5 font-mono text-[#FFF8E7]">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {result.paragraphs?.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-base font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>逐段分析</h3>
            {result.paragraphs.map((p, i) => <ParagraphCard key={i} index={i} para={p} />)}
          </section>
        )}

        {result.suggestions?.length > 0 && (
          <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0F0404]/80 p-6">
            <h3 className="mb-4 text-base font-semibold text-[#D4AF37]" style={{ fontFamily: "'Noto Serif SC', serif" }}>改进建议</h3>
            <ul className="space-y-2.5">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-[#FFF8E7]/55" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                  <span className="mt-0.5 text-[#D4AF37]">&#x2022;</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="border-t border-[#D4AF37]/15 py-6 text-center text-xs text-[#D4AF37]/30" style={{ fontFamily: "'Noto Serif SC', serif" }}>墨鉴 · AI论文查重检测系统 · JavaEE课程设计作品</footer>
    </div>
  )
}

function Stat({ value, label }) {
  return (
    <div>
      <div className="text-2xl font-bold text-[#D4AF37]" style={{ fontFamily: "'Ma Shan Zheng', serif" }}>{value}</div>
      <div className="text-xs text-[#FFF8E7]/40" style={{ fontFamily: "'Noto Serif SC', serif" }}>{label}</div>
    </div>
  )
}
