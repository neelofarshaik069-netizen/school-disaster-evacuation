/**
 * Reusable card for displaying a feature module or evacuation status summary.
 */
function StatusCard({ title, status, description }) {
  return (
    <article className="status-card">
      <div className="status-card__header">
        <h2 className="status-card__title">{title}</h2>
        {status && <span className="status-card__pill">{status}</span>}
      </div>
      <p className="status-card__body">{description}</p>
    </article>
  )
}

export default StatusCard
