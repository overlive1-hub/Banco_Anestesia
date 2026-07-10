import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useBank } from '../lib/BankContext'
import { pickSessionQuestions, applyResult } from '../lib/leitner'
import QuestionCard from '../components/QuestionCard'

const MODE_TITLES = {
  mixed: 'Repaso mixto',
  errors: 'Solo mis errores',
  topic: 'Estudio por tema'
}

export default function Session() {
  const location = useLocation()
  const navigate = useNavigate()
  const { bank, progress, setProgress, loading } = useBank()

  const mode = location.state?.mode
  const topicId = location.state?.topicId

  const [questions, setQuestions] = useState(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [results, setResults] = useState([])

  useEffect(() => {
    if (!mode) {
      navigate('/', { replace: true })
      return
    }
    if (!bank) return
    const picked = pickSessionQuestions(bank.questions, progress, { mode, topicId, count: 15 })
    setQuestions(picked)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, mode])

  const current = questions?.[index]

  const handleAnswer = useMemo(
    () => (optionIndex) => {
      if (answered || !current) return
      const isCorrect = optionIndex === current.correct_index
      setSelected(optionIndex)
      setAnswered(true)
      setResults((r) => [...r, { id: current.id, correct: isCorrect }])
      setProgress((prev) => applyResult(prev, current.id, isCorrect))
    },
    [answered, current, setProgress]
  )

  const handleNext = () => {
    setSelected(null)
    setAnswered(false)
    setShowHint(false)
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (!current) return
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1)
      } else if (e.key === 'Enter' && answered) {
        handleNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (!mode) return null

  if (loading || !questions) return <div className="page centered">Cargando…</div>

  if (questions.length === 0) {
    return (
      <div className="page centered">
        <p>No hay preguntas para este modo todavía.</p>
        <Link to="/" className="btn btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  if (index >= questions.length) {
    const correctCount = results.filter((r) => r.correct).length
    return (
      <div className="page centered">
        <h1>Sesión terminada</h1>
        <p className="summary-score">
          {correctCount}/{results.length} correctas
        </p>
        <div className="actions">
          <Link to="/" className="btn btn-primary">
            Volver al inicio
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Salir
        </Link>
        <h1>{MODE_TITLES[mode] ?? 'Estudio'}</h1>
        <p className="session-progress">
          Pregunta {index + 1} de {questions.length}
        </p>
      </header>

      <QuestionCard
        question={current}
        selected={selected}
        answered={answered}
        showHint={showHint}
        onSelect={handleAnswer}
        onToggleHint={() => setShowHint((s) => !s)}
      />

      {answered && (
        <button className="btn btn-primary btn-next" onClick={handleNext}>
          Siguiente (Enter)
        </button>
      )}
    </div>
  )
}
