const BAR_COLORS = {
  '高风险': 'bg-[#E74C3C]',
  '中风险': 'bg-[#D4AF37]',
  '低风险': 'bg-[#2D7A14]',
}

const BADGE_STYLES = {
  '高风险': 'text-[#E74C3C] bg-[#E74C3C]/10 border-[#E74C3C]/30',
  '中风险': 'text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30',
  '低风险': 'text-[#2D7A14] bg-[#2D7A14]/10 border-[#2D7A14]/30',
}

export default function ParagraphCard({ index, para }) {
  const barColor = BAR_COLORS[para.risk_level] || 'bg-[#D4AF37]/30'
  const badge = BADGE_STYLES[para.risk_level] || ''
  const isHigh = para.ai_score >= 60

  return (
    <div className="flex overflow-hidden rounded-xl border border-[#D4AF37]/15 bg-[#0F0404]/80">
      <div className={`w-1.5 shrink-0 ${barColor}`} />
      <div className="flex-1 p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium text-[#FFF8E7]/40" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            {'第 ' + (index + 1) + ' 段'}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[#FFF8E7]/65">{para.ai_score.toFixed(1)}%</span>
            <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${badge}`} style={{ fontFamily: "'Noto Serif SC', serif" }}>
              {para.risk_level}
            </span>
          </div>
        </div>
        <p className={`text-sm leading-relaxed ${isHigh ? 'text-[#E74C3C]/80' : 'text-[#FFF8E7]/55'}`} style={{ fontFamily: "'Noto Serif SC', serif" }}>
          {para.content}
        </p>
      </div>
    </div>
  )
}
