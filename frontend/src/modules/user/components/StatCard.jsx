
export default function StatCard({
  title,
  value,
  description,
  icon,
  accent = '#d9a441',
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <p className="stat-card-title">{title}</p>
          <h2 className="stat-card-value">{value ?? '—'}</h2>
        </div>

        <div
          className="stat-card-icon"
          style={{ color: accent, backgroundColor: `${accent}18` }}
        >
          {icon}
        </div>
      </div>

      {description && (
        <p className="stat-card-description">{description}</p>
      )}
    </div>
  );
}
