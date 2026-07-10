import { useNavigate, Link } from 'react-router-dom'
import { useBank } from '../lib/BankContext'
import { computeTopicStats } from '../lib/stats'
import TopicProgressRow from '../components/TopicProgressRow'

export default function TopicPicker() {
  const navigate = useNavigate()
  const { bank, progress, loading } = useBank()

  if (loading || !bank) return <div className="page centered">Cargando…</div>

  const topicStats = computeTopicStats(bank.topics, bank.questions, progress)

  return (
    <div className="page">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Inicio
        </Link>
        <h1>Estudiar por tema</h1>
      </header>

      <section className="section">
        {topicStats.map((t) => (
          <TopicProgressRow
            key={t.topicId}
            stat={t}
            onClick={() => navigate('/sesion', { state: { mode: 'topic', topicId: t.topicId } })}
          />
        ))}
      </section>
    </div>
  )
}
