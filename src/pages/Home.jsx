import { useNavigate, Link } from 'react-router-dom'
import { useBank } from '../lib/BankContext'
import { computeGlobalStats, computeTopicStats, computeWeakTopics } from '../lib/stats'
import StatCard from '../components/StatCard'
import TopicProgressRow from '../components/TopicProgressRow'

export default function Home() {
  const navigate = useNavigate()
  const { bank, progress, loading, error, fromCache } = useBank()

  if (loading) return <Centered>Cargando banco de preguntas…</Centered>
  if (error) return <Centered>No se pudo cargar. Revisa tu conexión e intenta de nuevo.</Centered>
  if (!bank) return <Centered>No hay preguntas todavía.</Centered>

  const { topics, questions } = bank
  const global = computeGlobalStats(questions, progress)
  const topicStats = computeTopicStats(topics, questions, progress)
  const weak = computeWeakTopics(topicStats, 3)

  return (
    <div className="page">
      <header className="page-header">
        <h1>Banco de Anestesiología</h1>
        {fromCache && <p className="badge">Modo sin conexión — usando datos guardados</p>}
      </header>

      <div className="stat-grid">
        <StatCard label="Preguntas" value={global.total} />
        <StatCard
          label="Precisión global"
          value={global.accuracy === null ? '—' : `${global.accuracy}%`}
        />
        <StatCard label="Dominadas" value={`${global.mastered}/${global.total}`} />
      </div>

      {weak.length > 0 && (
        <section className="section">
          <h2>Puntos débiles</h2>
          <ul className="weak-list">
            {weak.map((t) => (
              <li key={t.topicId}>
                {t.name} — {t.masteryPct}% dominado
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section actions">
        <button className="btn btn-primary" onClick={() => navigate('/sesion', { state: { mode: 'mixed' } })}>
          Repaso mixto
        </button>
        <button className="btn" onClick={() => navigate('/sesion', { state: { mode: 'errors' } })}>
          Solo mis errores
        </button>
        <button className="btn" onClick={() => navigate('/estudiar')}>
          Estudiar por tema
        </button>
      </section>

      <section className="section">
        <h2>Avance por tema</h2>
        {topicStats.map((t) => (
          <TopicProgressRow key={t.topicId} stat={t} />
        ))}
      </section>

      <footer className="footer">
        <Link to="/admin">Modo administrador</Link>
      </footer>
    </div>
  )
}

function Centered({ children }) {
  return <div className="page centered">{children}</div>
}
