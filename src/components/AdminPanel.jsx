import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import QuestionForm from './QuestionForm'

export default function AdminPanel() {
  const [topics, setTopics] = useState([])
  const [questions, setQuestions] = useState([])
  const [filterTopic, setFilterTopic] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | question object
  const [newTopicName, setNewTopicName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    const [{ data: t, error: te }, { data: q, error: qe }] = await Promise.all([
      supabase.from('topics').select('*').order('name'),
      supabase.from('questions').select('*').order('id')
    ])
    if (te || qe) setError((te || qe).message)
    setTopics(t ?? [])
    setQuestions(q ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleAddTopic(e) {
    e.preventDefault()
    const name = newTopicName.trim()
    if (!name) return
    const { error } = await supabase.from('topics').insert({ id: name, name })
    if (error) {
      setError(error.message)
      return
    }
    setNewTopicName('')
    load()
  }

  async function handleDeleteTopic(id) {
    if (!confirm(`¿Borrar el tema "${id}" y TODAS sus preguntas? Esto no se puede deshacer.`)) return
    const { error } = await supabase.from('topics').delete().eq('id', id)
    if (error) {
      setError(error.message)
      return
    }
    load()
  }

  async function handleDeleteQuestion(id) {
    if (!confirm(`¿Borrar la pregunta "${id}"?`)) return
    const { error } = await supabase.from('questions').delete().eq('id', id)
    if (error) {
      setError(error.message)
      return
    }
    load()
  }

  async function handleSaveQuestion(values) {
    const { error } = await supabase.from('questions').upsert(values, { onConflict: 'id' })
    if (error) {
      setError(error.message)
      return
    }
    setEditing(null)
    load()
  }

  if (loading) return <p>Cargando…</p>

  if (editing) {
    return (
      <QuestionForm
        topics={topics}
        initial={editing === 'new' ? null : editing}
        onCancel={() => setEditing(null)}
        onSave={handleSaveQuestion}
      />
    )
  }

  const filtered = filterTopic ? questions.filter((q) => q.topic_id === filterTopic) : questions

  return (
    <div>
      {error && <p className="error-text">{error}</p>}

      <section className="section">
        <h2>Temas</h2>
        <form onSubmit={handleAddTopic} className="inline-form">
          <input
            placeholder="Nombre del nuevo tema"
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
          />
          <button className="btn" type="submit">
            Agregar tema
          </button>
        </form>
        <ul className="admin-topic-list">
          {topics.map((t) => (
            <li key={t.id}>
              <span>{t.name}</span>
              <button className="btn-link danger" onClick={() => handleDeleteTopic(t.id)}>
                Borrar
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="admin-toolbar">
          <h2>Preguntas ({filtered.length})</h2>
          <select value={filterTopic} onChange={(e) => setFilterTopic(e.target.value)}>
            <option value="">Todos los temas</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setEditing('new')}>
            + Nueva pregunta
          </button>
        </div>
        <ul className="admin-question-list">
          {filtered.map((q) => (
            <li key={q.id}>
              <div>
                <strong>{q.id}</strong> · {q.topic_id}
                <p>{q.question}</p>
              </div>
              <div className="admin-question-actions">
                <button className="btn" onClick={() => setEditing(q)}>
                  Editar
                </button>
                <button className="btn-link danger" onClick={() => handleDeleteQuestion(q.id)}>
                  Borrar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
