const KEY = 'ai-checker-history'
const MAX = 10

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function pushHistory(result, title) {
  const entry = {
    id: Date.now(),
    time: new Date().toISOString(),
    title: title || '',
    overall_score: result.overall_score,
    risk_level: result.risk_level,
    result,
  }
  const list = [entry, ...getHistory()].slice(0, MAX)
  localStorage.setItem(KEY, JSON.stringify(list))
  return entry
}
