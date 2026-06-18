import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'

export default function FeatureRadar({ summary }) {
  const data = [
    { dim: 'AI特征词密度', value: (summary.keyword_score ?? 0) * 100 },
    { dim: '句式均匀度', value: (summary.pattern_score ?? 0) * 100 },
    { dim: '词汇丰富度', value: Math.max(100 - (summary.vocab_richness ?? 0) * 125, 0) },
    { dim: '困惑度指标', value: (summary.perplexity_score ?? 0) * 100 },
    { dim: '段落模式', value: (summary.similar_adj_ratio ?? 0) * 100 },
  ]

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
        <PolarGrid stroke="rgba(212,175,55,0.15)" />
        <PolarAngleAxis dataKey="dim" tick={{ fill: 'rgba(255,248,231,0.5)', fontSize: 12, fontFamily: "'Noto Serif SC', serif" }} />
        <Radar dataKey="value" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.15} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  )
}
