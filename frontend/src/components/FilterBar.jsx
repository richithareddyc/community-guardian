export default function FilterBar({ filters, onChange, totalCount }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange(prev => ({ ...prev, [name]: value }));
  };

  const clearAll = () => {
    onChange({ type: '', severity: '', status: '', q: '' });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="filter-bar">
      <div className="filter-controls">
        <input
          type="search"
          name="q"
          value={filters.q}
          onChange={handleChange}
          placeholder="🔍 Search alerts..."
          className="search-input"
          aria-label="Search alerts"
        />

        <select name="type" value={filters.type} onChange={handleChange} aria-label="Filter by type">
          <option value="">All types</option>
          <option value="digital">💻 Digital</option>
          <option value="physical">⚠️ Physical</option>
          <option value="scam">📵 Scam</option>
          <option value="other">📋 Other</option>
        </select>

        <select name="severity" value={filters.severity} onChange={handleChange} aria-label="Filter by severity">
          <option value="">All severities</option>
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>

        <select name="status" value={filters.status} onChange={handleChange} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
        </select>

        {hasActiveFilters && (
          <button className="btn btn-outline btn-small" onClick={clearAll}>
            ✕ Clear
          </button>
        )}
      </div>

      <p className="filter-count">
        Showing <strong>{totalCount}</strong> alert{totalCount !== 1 ? 's' : ''}
        {hasActiveFilters && ' (filtered)'}
      </p>
    </div>
  );
}