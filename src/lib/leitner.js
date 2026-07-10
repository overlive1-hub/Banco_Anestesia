import { getEntry } from './storage'

export const MAX_BOX = 5

// Caja 1 = recién vista o fallada. Caja 5 = dominada.
// Sube una caja al acertar, vuelve a la 1 al fallar.
export function applyResult(progress, questionId, isCorrect) {
  const prev = getEntry(progress, questionId)
  const next = {
    box: isCorrect ? Math.min(MAX_BOX, prev.box + 1) : 1,
    timesCorrect: prev.timesCorrect + (isCorrect ? 1 : 0),
    timesWrong: prev.timesWrong + (isCorrect ? 0 : 1),
    lastResult: isCorrect ? 'correct' : 'wrong',
    lastSeen: new Date().toISOString()
  }
  return { ...progress, [questionId]: next }
}

// Cajas bajas pesan mucho más: lo poco dominado aparece más seguido.
function weightForBox(box) {
  const gap = MAX_BOX + 1 - box // caja 1 -> 5, caja 5 -> 1
  return gap * gap
}

function weightedSample(items, weights, count) {
  const pool = items.map((item, i) => ({ item, weight: weights[i] }))
  const result = []
  while (pool.length && result.length < count) {
    const total = pool.reduce((sum, p) => sum + p.weight, 0)
    let r = Math.random() * total
    let idx = 0
    for (; idx < pool.length; idx++) {
      r -= pool[idx].weight
      if (r <= 0) break
    }
    const chosen = pool.splice(Math.min(idx, pool.length - 1), 1)[0]
    result.push(chosen.item)
  }
  return result
}

// mode: 'mixed' | 'errors' | 'topic'
export function pickSessionQuestions(questions, progress, { mode, topicId, count = 15 }) {
  let pool = questions

  if (mode === 'topic' && topicId) {
    pool = pool.filter((q) => q.topic_id === topicId)
  }

  if (mode === 'errors') {
    pool = pool.filter((q) => getEntry(progress, q.id).lastResult === 'wrong')
  }

  if (pool.length === 0) return []

  const weights = pool.map((q) => weightForBox(getEntry(progress, q.id).box))
  const n = Math.min(count, pool.length)
  return weightedSample(pool, weights, n)
}
