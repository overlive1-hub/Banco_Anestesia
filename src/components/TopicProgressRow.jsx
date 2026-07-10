export default function TopicProgressRow({ stat, onClick }) {
  return (
    <div className={`topic-row${onClick ? ' clickable' : ''}`} onClick={onClick}>
      <div className="topic-row-top">
        <span>{stat.name}</span>
        <span>{stat.masteryPct}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${stat.masteryPct}%` }} />
      </div>
      <div className="topic-row-sub">
        {stat.total} preguntas
        {stat.accuracy !== null && ` · ${stat.accuracy}% de aciertos`}
      </div>
    </div>
  )
}
