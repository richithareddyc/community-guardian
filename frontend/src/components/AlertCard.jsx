const SEVERITY_CONFIG = {
  high:   { label: 'High',   className: 'badge-high' },
  medium: { label: 'Medium', className: 'badge-medium' },
  low:    { label: 'Low',    className: 'badge-low' }
};

const TYPE_ICON = {
  digital:  '💻',
  physical: '⚠️',
  scam:     '📵',
  other:    '📋'
};

export default function AlertCard({ alert, onResolve, onDelete }) {
  const severity = SEVERITY_CONFIG[alert.severity] || { label: alert.severity, className: '' };
  const icon = TYPE_ICON[alert.type] || '📋';
  const isResolved = alert.status === 'resolved';

  return (
    <div className={`alert-card ${isResolved ? 'alert-card--resolved' : ''} severity-border-${alert.severity}`}>
      <div className="card-header">
        <span className="type-icon" title={alert.type}>{icon}</span>
        <div className="card-badges">
          <span className={`badge ${severity.className}`}>{severity.label}</span>
          <span className={`badge ${isResolved ? 'badge-resolved' : 'badge-open'}`}>
            {alert.status}
          </span>
        </div>
      </div>

      <h3 className="card-title">{alert.title}</h3>
      <p className="card-desc">{alert.description}</p>

      <div className="card-meta">
        <span>📍 {alert.location}</span>
        <span>📅 {alert.date}</span>
        <span className="type-label">{alert.type}</span>
      </div>

      <div className="card-actions">
        <button
          className={`btn btn-small ${isResolved ? 'btn-outline' : 'btn-resolve'}`}
          onClick={() => onResolve(alert.id)}
        >
          {isResolved ? '↩ Reopen' : '✓ Resolve'}
        </button>
        <button
          className="btn btn-small btn-danger"
          onClick={() => {
            if (window.confirm('Delete this alert?')) onDelete(alert.id);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}