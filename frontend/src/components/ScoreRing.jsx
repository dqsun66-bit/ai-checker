import { useState, useEffect } from 'react'

export default function ScoreRing({ score }) {
  const size = 180
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius

  const [display, setDisplay] = useState(0)
  const [offset, setOffset] = useState(circumference)

  useEffect(() => {
    const target = circumference - (score / 100) * circumference
    requestAnimationFrame(() => setOffset(target))
    let frame, start
    const duration = 1000
    function tick(ts) {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(ease * score)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [score, circumference])

  let color = '#2D7A14'
  let label = '低风险'
  if (score >= 60) { color = '#E74C3C'; label = '高风险' }
  else if (score >= 30) { color = '#D4AF37'; label = '中风险' }

  return (
    <div className="relative flex flex-col items-center gap-3">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(212,175,55,0.15)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 8px ${color}55)` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ height: size }}>
        <span className="text-4xl font-bold text-[#FFF8E7]" style={{ fontFamily: "'Ma Shan Zheng', serif" }}>{display.toFixed(1)}</span>
        <span className="text-xs text-[#FFF8E7]/30">/ 100</span>
      </div>
      <span className="text-sm font-semibold" style={{ color, fontFamily: "'Noto Serif SC', serif" }}>{label}</span>
    </div>
  )
}
