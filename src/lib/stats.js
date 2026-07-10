import { getEntry } from './storage'
import { MAX_BOX } from './leitner'

export function computeGlobalStats(questions, progress) {
  let attempted = 0
  let correct = 0
  let wrong = 0
  let mastered = 0

  for (const q of questions) {
    const entry = getEntry(progress, q.id)
    if (entry.timesCorrect + entry.timesWrong > 0) attempted++
    correct += entry.timesCorrect
    wrong += entry.timesWrong
    if (entry.box >= MAX_BOX) mastered++
  }

  const totalAnswers = correct + wrong
  return {
    total: questions.length,
    attempted,
    mastered,
    accuracy: totalAnswers > 0 ? Math.round((correct / totalAnswers) * 100) : null
  }
}

export function computeTopicStats(topics, questions, progress) {
  return topics.map((topic) => {
    const topicQuestions = questions.filter((q) => q.topic_id === topic.id)
    let correct = 0
    let wrong = 0
    let masteredSum = 0

    for (const q of topicQuestions) {
      const entry = getEntry(progress, q.id)
      correct += entry.timesCorrect
      wrong += entry.timesWrong
      masteredSum += entry.box
    }

    const totalAnswers = correct + wrong
    const maxPossible = topicQuestions.length * MAX_BOX
    return {
      topicId: topic.id,
      name: topic.name,
      total: topicQuestions.length,
      accuracy: totalAnswers > 0 ? Math.round((correct / totalAnswers) * 100) : null,
      masteryPct:
        topicQuestions.length > 0 ? Math.round((masteredSum / maxPossible) * 100) : 0
    }
  })
}

export function computeWeakTopics(topicStats, n = 3) {
  return [...topicStats]
    .filter((t) => t.total > 0)
    .sort((a, b) => a.masteryPct - b.masteryPct)
    .slice(0, n)
}
