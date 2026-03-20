import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AlertCard from './components/AlertCard';
import AlertForm from './components/AlertForm';
import DigestPanel from './components/DigestPanel';
import FilterBar from './components/FilterBar';

export default function App() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [digest, setDigest] = useState(null);
  const [digestLoading, setDigestLoading] = useState(false);
  const [filters, setFilters] = useState({ type: '', severity: '', status: '', q: '' });

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Only send non-empty filter params
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v && v.trim() !== '')
      );
      const res = await axios.get('/api/alerts', { params });
      setAlerts(res.data);
    } catch (err) {
      setError('Could not load alerts. Make sure the backend server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleAddAlert = async (alertData) => {
    const res = await axios.post('/api/alerts', alertData);
    setAlerts(prev => [res.data, ...prev]);
    setShowForm(false);
  };

  const handleResolve = async (id) => {
    const alert = alerts.find(a => a.id === id);
    const newStatus = alert.status === 'open' ? 'resolved' : 'open';
    try {
      await axios.patch(`/api/alerts/${id}`, { status: newStatus });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    } catch {
      setError('Failed to update alert status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/alerts/${id}`);
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch {
      setError('Failed to delete alert.');
    }
  };

  const handleDigest = async () => {
    setDigestLoading(true);
    setDigest(null);
    try {
      const res = await axios.post('/api/alerts/digest');
      setDigest(res.data);
    } catch {
      setError('Failed to generate digest. Check your backend connection.');
    } finally {
      setDigestLoading(false);
    }
  };

  const openCount = alerts.filter(a => a.status === 'open').length;
  const highCount = alerts.filter(a => a.severity === 'high' && a.status === 'open').length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-icon">🛡️</span>
            <div>
              <h1>Community Guardian</h1>
              <p className="header-sub">Local safety alerts — calm, filtered, actionable</p>
            </div>
          </div>
          <div className="header-stats">
            {highCount > 0 && (
              <span className="stat-badge danger">{highCount} high severity</span>
            )}
            <span className="stat-badge neutral">{openCount} open</span>
          </div>
          <div className="header-actions">
            <button className="btn btn-ai" onClick={handleDigest} disabled={digestLoading}>
              {digestLoading ? '⏳ Analyzing...' : '🤖 AI Digest'}
            </button>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              + Report Alert
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        {error && (
          <div className="error-banner">
            ⚠️ {error}
            <button className="error-close" onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {showForm && (
          <AlertForm
            onSubmit={handleAddAlert}
            onClose={() => setShowForm(false)}
          />
        )}

        {digest && (
          <DigestPanel digest={digest} onClose={() => setDigest(null)} />
        )}

        <FilterBar filters={filters} onChange={setFilters} totalCount={alerts.length} />

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading alerts...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="empty-state">
            <p>🔍 No alerts match your current filters.</p>
            <button className="btn btn-outline" onClick={() => setFilters({ type: '', severity: '', status: '', q: '' })}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="alerts-grid">
            {alerts.map(alert => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onResolve={handleResolve}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Community Guardian — Synthetic data only. No real personal information stored.</p>
      </footer>
    </div>
  );
}