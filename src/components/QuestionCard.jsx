const LETTERS = ['A', 'B', 'C', 'D']

export default function QuestionCard({
  question,
  selected,
  answered,
  showHint,
  onSelect,
  onToggleHint
}) {
  const isCorrect = answered && selected === question.correct_index

  return (
    <div className="question-card">
      <p className="question-topic">{question.topic_id}</p>
      <h2 className="question-text">{question.question}</h2>

      <div className="options">
        {question.options.map((option, i) => {
          let cls = 'option'
          if (answered) {
            if (i === question.correct_index) cls += ' option-correct'
            else if (i === selected) cls += ' option-wrong'
          } else if (i === selected) {
            cls += ' option-selected'
          }
          return (
            <button
              key={i}
              className={cls}
              disabled={answered}
              onClick={() => onSelect(i)}
            >
              <span className="option-letter">{LETTERS[i]}</span>
              <span>{option}</span>
            </button>
          )
        })}
      </div>

      {!answered && question.hint && (
        <button className="btn btn-hint" onClick={onToggleHint}>
          {showHint ? 'Ocultar pista' : 'Ver pista'}
        </button>
      )}
      {!answered && showHint && <p className="hint-text">{question.hint}</p>}

      {answered && (
        <div className={`feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
          <p className="feedback-title">{isCorrect ? '¡Correcto!' : 'Incorrecto'}</p>
          <p>{isCorrect ? question.explanation_correct : question.explanation_wrong}</p>
          {question.reference && <p className="reference">Referencia: {question.reference}</p>}
        </div>
      )}
    </div>
  )
}
