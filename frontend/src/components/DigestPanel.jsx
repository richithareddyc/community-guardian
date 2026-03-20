export default function DigestPanel({ digest, onClose }) {
  const severityIcon = { low: '🟢', moderate: '🟡', high: '🔴' };
  const isAI = digest.source === 'ai';

  return (
    <div className="digest-panel">
      <div className="digest-header">
        <div className="digest-title-row">
          <h2>{isAI ? '🤖 AI Safety Digest' : '⚙️ Auto-Generated Digest'}</h2>
          <span className={`source-pill ${isAI ? 'source-ai' : 'source-fallback'}`}>
            {isAI ? 'Powered by Claude' : 'Rule-based fallback (AI unavailable)'}
          </span>
        </div>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="digest-body">
        <div className="digest-severity-row">
          <div className="digest-severity-badge">
            {severityIcon[digest.overall_severity]}
            <span>
              Overall severity: <strong>{digest.overall_severity}</strong>
            </span>
          </div>
          {digest.noise_filtered > 0 && (
            <span className="noise-pill">
              {digest.noise_filtered} low-priority alerts filtered
            </span>
          )}
        </div>

        <p className="digest-summary">{digest.summary}</p>

        {digest.key_incidents?.length > 0 && (
          <div className="digest-section">
            <h3>🚨 Key incidents to know about</h3>
            <ul className="digest-list">
              {digest.key_incidents.map((inc, i) => (
                <li key={i}>{inc}</li>
              ))}
            </ul>
          </div>
        )}

        {digest.action_checklist?.length > 0 && (
          <div className="digest-section">
            <h3>✅ What to do now</h3>
            <ol className="digest-checklist">
              {digest.action_checklist.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {!isAI && (
          <p className="fallback-note">
            ℹ️ This digest was generated using rule-based logic because the AI service was unavailable.
            The content is based on alert types and severities, not AI analysis.
          </p>
        )}
      </div>
    </div>
  );
}