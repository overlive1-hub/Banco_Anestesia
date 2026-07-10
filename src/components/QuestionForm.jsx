import { useState } from 'react'

const EMPTY = {
  id: '',
  topic_id: '',
  question: '',
  options: ['', '', '', ''],
  correct_index: 0,
  hint: '',
  explanation_correct: '',
  explanation_wrong: '',
  reference: ''
}

export default function QuestionForm({ topics, initial, onCancel, onSave }) {
  const isNew = !initial
  const [values, setValues] = useState(() =>
    initial
      ? { ...EMPTY, ...initial, options: [...initial.options] }
      : { ...EMPTY, topic_id: topics[0]?.id ?? '' }
  )

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
  }

  function updateOption(i, value) {
    setValues((v) => {
      const options = [...v.options]
      options[i] = value
      return { ...v, options }
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave(values)
  }

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <h2>{isNew ? 'Nueva pregunta' : `Editar ${values.id}`}</h2>

      <label>
        ID
        <input
          value={values.id}
          onChange={(e) => update('id', e.target.value)}
          disabled={!isNew}
          required
        />
      </label>

      <label>
        Tema
        <select value={values.topic_id} onChange={(e) => update('topic_id', e.target.value)} required>
          <option value="" disabled>
            Elige un tema
          </option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Pregunta
        <textarea value={values.question} onChange={(e) => update('question', e.target.value)} required />
      </label>

      <fieldset>
        <legend>Opciones (marca la correcta)</legend>
        {values.options.map((opt, i) => (
          <div className="option-input" key={i}>
            <input
              type="radio"
              name="correct_index"
              checked={values.correct_index === i}
              onChange={() => update('correct_index', i)}
            />
            <input
              type="text"
              value={opt}
              onChange={(e) => updateOption(i, e.target.value)}
              placeholder={`Opción ${'ABCD'[i]}`}
              required
            />
          </div>
        ))}
      </fieldset>

      <label>
        Pista (opcional)
        <textarea value={values.hint ?? ''} onChange={(e) => update('hint', e.target.value)} />
      </label>

      <label>
        Explicación si acierta
        <textarea
          value={values.explanation_correct ?? ''}
          onChange={(e) => update('explanation_correct', e.target.value)}
          required
        />
      </label>

      <label>
        Explicación si falla
        <textarea
          value={values.explanation_wrong ?? ''}
          onChange={(e) => update('explanation_wrong', e.target.value)}
          required
        />
      </label>

      <label>
        Referencia / paper (opcional)
        <input value={values.reference ?? ''} onChange={(e) => update('reference', e.target.value)} />
      </label>

      <div className="actions">
        <button className="btn btn-primary" type="submit">
          Guardar
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
