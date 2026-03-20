import { useState } from 'react';

const INITIAL_FORM = {
  title: '',
  description: '',
  type: 'digital',
  severity: 'medium',
  location: ''
};

export default function AlertForm({ onSubmit, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    if (!form.description.trim()) newErrors.description = 'Description is required';
    if (!form.location.trim()) newErrors.location = 'Location is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      await onSubmit(form);
    } catch (err) {
      const msg = err.response?.data?.details?.join(' • ') ||
                  err.response?.data?.error ||
                  'Failed to submit. Check your connection.';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Report a safety alert">
        <div className="modal-header">
          <h2>🛡️ Report a Safety Alert</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {serverError && (
          <div className="form-error-banner">⚠️ {serverError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Short description of the incident"
              className={errors.title ? 'input-error' : ''}
              maxLength={150}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="What happened? Where exactly? Who is affected?"
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="type">Type *</label>
              <select id="type" name="type" value={form.type} onChange={handleChange}>
                <option value="digital">💻 Digital threat</option>
                <option value="physical">⚠️ Physical hazard</option>
                <option value="scam">📵 Scam / fraud</option>
                <option value="other">📋 Other</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="severity">Severity *</label>
              <select id="severity" name="severity" value={form.severity} onChange={handleChange}>
                <option value="high">🔴 High — immediate risk</option>
                <option value="medium">🟡 Medium — notable risk</option>
                <option value="low">🟢 Low — informational</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="location">Location *</label>
            <input
              id="location"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Elm Street, Downtown, Citywide"
              className={errors.location ? 'input-error' : ''}
            />
            {errors.location && <span className="field-error">{errors.location}</span>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}