'use client';

import { useState, useEffect } from 'react';

const OCCASIONS = [
  'Wedding', 'Haldi', 'Engagement', 'Reception',
  'Birthday', 'Pre-Wedding', 'Other Functions',
];
const ALBUM_TYPES = ['Photo Sheet', 'Video Sheet', 'Both'];

const STATUSES = [
  { value: 'Active',     label: 'Active',     color: '#27ae60' },
  { value: 'Pending',    label: 'Pending',    color: '#e67e22' },
  { value: 'Processing', label: 'Processing', color: '#2980b9' },
  { value: 'Completed',  label: 'Completed',  color: '#16a085' },
];

const initialForm = {
  clientName: '',
  mobileNumber: '',
  occasionType: '',
  albumSheets: 0,
  albumType: 'Photo Sheet',
  videoCoverageHours: 0,
  eventDate: '',
  eventLocation: '',
  isUrgent: false,
  status: 'Pending',
  note: '',
};

export default function EventForm({ event, onClose, onSave }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');

  useEffect(() => {
    if (event) {
      setForm({
        clientName: event.clientName || '',
        mobileNumber: event.mobileNumber || '',
        occasionType: event.occasionType || '',
        albumSheets: event.albumSheets ?? 0,
        albumType: event.albumType || 'Photo Sheet',
        videoCoverageHours: event.videoCoverageHours ?? 0,
        eventDate: event.eventDate
          ? new Date(event.eventDate).toISOString().slice(0, 10)
          : '',
        eventLocation: event.eventLocation || '',
        isUrgent: event.isUrgent || false,
        status: event.status || 'Pending',
        note: event.note || '',
      });
    } else {
      setForm(initialForm);
    }
  }, [event]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const toggleUrgent = () => {
    setForm(prev => ({ ...prev, isUrgent: !prev.isUrgent }));
  };

  const handleStatusSelect = (val) => {
    setForm(prev => ({ ...prev, status: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      clientName: form.clientName.trim(),
      mobileNumber: form.mobileNumber.trim(),
      occasionType: form.occasionType,
      eventDate: form.eventDate,
      eventLocation: form.eventLocation.trim(),
      albumSheets: Number(form.albumSheets) || 0,
      albumType: form.albumType,
      videoCoverageHours: Number(form.videoCoverageHours) || 0,
      note: form.note.trim(),
      isUrgent: form.isUrgent,
      status: form.status,
    };

    const method = event ? 'PUT' : 'POST';
    const url = event ? `/api/events/${event._id}` : '/api/events';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onSave();
      } else {
        const data = await res.json();
        alert(data.error || 'Something went wrong');
      }
    } catch {
      alert('Failed to save event');
    }
    setLoading(false);
  };

  const inputStyle = (name) => ({
    width: '100%',
    padding: '11px 14px',
    border: `1.5px solid ${focused === name ? '#e07b00' : '#e8dcc8'}`,
    borderRadius: '9px',
    fontSize: '14px',
    color: '#3a2a00',
    backgroundColor: '#fffdf7',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'Georgia, serif',
    transition: 'border 0.2s, box-shadow 0.2s',
    boxShadow: focused === name ? '0 0 0 3px rgba(224,123,0,0.12)' : 'none',
  });

  const labelStyle = {
    display: 'block',
    fontSize: '11px',
    fontWeight: '700',
    color: '#a07030',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '7px',
    fontFamily: 'Georgia, serif',
  };

  const showSheets = form.albumType === 'Photo Sheet' || form.albumType === 'Both';
  const showVideo  = form.albumType === 'Video Sheet' || form.albumType === 'Both';

  return (
    <>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .form-overlay {
          position: fixed; inset: 0;
          background: rgba(60,30,0,0.32);
          display: flex; align-items: center; justify-content: center;
          z-index: 2000; padding: 16px;
          animation: fadeIn 0.22s ease;
          backdrop-filter: blur(2px);
        }
        .form-modal {
          background: linear-gradient(135deg, #fffdf5 0%, #fef6e4 100%);
          border-radius: 18px;
          width: 100%; max-width: 560px;
          max-height: 92vh; overflow-y: auto;
          box-shadow: 0 24px 64px rgba(180,100,0,0.18);
          animation: slideUp 0.3s ease-out;
          border: 1.5px solid #f0d9a0;
        }
        .form-top-bar {
          height: 5px;
          background: linear-gradient(90deg, #e07b00, #f5a623, #e07b00);
        }
        .form-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px 16px;
          border-bottom: 1.5px solid #f0d9a0;
          gap: 12px;
        }
        .form-title {
          margin: 0; font-size: 18px; font-weight: 700;
          color: #3a2000; font-family: Georgia, serif;
        }
        .form-subtitle {
          margin: 4px 0 0; font-size: 12px;
          color: #b08040; font-family: Georgia, serif;
        }
        .close-btn {
          width: 34px; height: 34px;
          border-radius: 50%; border: 1.5px solid #e8dcc8;
          background: #fff8ee; color: #b08040;
          font-size: 14px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; transition: all 0.2s;
        }
        .close-btn:hover { background: #e07b00; color: #fff; border-color: #e07b00; }
        .form-body { padding: 22px 24px; }
        .section-label {
          font-size: 10px; font-weight: 700;
          color: #c8a060; letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 14px;
          font-family: Georgia, serif;
          display: flex; align-items: center; gap: 8px;
        }
        .section-label::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, #e8d090, transparent);
        }
        .form-grid-2 {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 14px; margin-bottom: 14px;
        }
        .status-grid {
          display: grid; grid-template-columns: repeat(2, 1fr);
          gap: 8px; margin-bottom: 14px;
        }
        .status-btn {
          padding: 11px 10px; border-radius: 9px;
          font-size: 13px; font-weight: 700; cursor: pointer;
          background: #fffdf7; border: 1.5px solid #e8dcc8;
          color: #6a5030; font-family: Georgia, serif;
          transition: all 0.2s; text-align: center; letter-spacing: 0.3px;
        }
        .status-btn:hover { border-color: #e07b00; background: #fff8ee; }
        .status-btn.active {
          color: #fff; border-color: transparent;
          box-shadow: 0 3px 10px rgba(0,0,0,0.15); transform: translateY(-1px);
        }
        .urgent-btn {
          width: 100%; padding: 14px 20px; border-radius: 10px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          background: #fffdf7; border: 1.5px dashed #e8dcc8;
          color: #a07030; font-family: Georgia, serif;
          transition: all 0.25s; letter-spacing: 0.5px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .urgent-btn:hover { border-color: #c0392b; background: #fff5f5; color: #c0392b; }
        .urgent-btn.active {
          background: linear-gradient(135deg, #c0392b, #e74c3c);
          color: #fff; border: 1.5px solid transparent;
          box-shadow: 0 4px 14px rgba(192,57,43,0.35); transform: translateY(-1px);
        }
        .form-actions {
          display: flex; gap: 10px;
          padding: 16px 24px 22px;
          border-top: 1.5px solid #f0d9a0;
        }
        .btn-cancel {
          flex: 1; padding: 12px;
          background: #fff8ee; color: #a07030;
          border: 1.5px solid #e8dcc8; border-radius: 10px;
          font-size: 13px; cursor: pointer;
          font-family: Georgia, serif; font-weight: 600; transition: all 0.18s;
        }
        .btn-cancel:hover { background: #f0d9a0; color: #5a3000; }
        .btn-submit {
          flex: 2; padding: 12px;
          background: linear-gradient(135deg, #e07b00, #f5a623);
          color: #fff; border: none; border-radius: 10px;
          font-size: 14px; cursor: pointer;
          font-family: Georgia, serif; font-weight: 700;
          letter-spacing: 0.8px; transition: all 0.18s;
          box-shadow: 0 4px 14px rgba(224,123,0,0.35);
        }
        .btn-submit:hover:not(:disabled) {
          background: linear-gradient(135deg, #c86d00, #e09010); transform: translateY(-1px);
        }
        .btn-submit:disabled { background: #d0c0a0; cursor: not-allowed; box-shadow: none; }
        .video-hint {
          font-size: 11px; color: #a07030; margin-top: 5px;
          font-family: Georgia, serif; font-style: italic;
        }
        @media (max-width: 540px) {
          .form-grid-2 { grid-template-columns: 1fr; gap: 12px; }
          .form-body { padding: 18px 16px; }
          .form-header { padding: 16px 16px 14px; }
          .form-actions { padding: 14px 16px 18px; }
          .form-title { font-size: 16px; }
        }
      `}</style>

      <div className="form-overlay" onClick={onClose}>
        <div className="form-modal" onClick={e => e.stopPropagation()}>
          <div className="form-top-bar" />

          <div className="form-header">
            <div>
              <h2 className="form-title">
                {event ? '✏️ Edit Project' : '✨ Add New Project'}
              </h2>
              <p className="form-subtitle">
                {event ? 'Update project details' : 'Fill in all the details below'}
              </p>
            </div>
            <button className="close-btn" onClick={onClose} type="button">✕</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-body">

              {/* CLIENT INFO */}
              <div className="section-label">👤 Client Information</div>
              <div className="form-grid-2">
                <div>
                  <label style={labelStyle}>Client Name *</label>
                  <input
                    type="text" name="clientName" value={form.clientName}
                    onChange={handleChange} required
                    onFocus={() => setFocused('clientName')} onBlur={() => setFocused('')}
                    style={inputStyle('clientName')}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number *</label>
                  <input
                    type="tel" name="mobileNumber" value={form.mobileNumber}
                    onChange={handleChange} required
                    onFocus={() => setFocused('mobileNumber')} onBlur={() => setFocused('')}
                    style={inputStyle('mobileNumber')}
                  />
                </div>
              </div>

              {/* EVENT DETAILS */}
              <div className="section-label" style={{ marginTop: '6px' }}>📅 Event Details</div>
              <div className="form-grid-2">
                <div>
                  <label style={labelStyle}>Event Date *</label>
                  <input
                    type="date" name="eventDate" value={form.eventDate}
                    onChange={handleChange} required
                    onFocus={() => setFocused('eventDate')} onBlur={() => setFocused('')}
                    style={inputStyle('eventDate')}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Occasion *</label>
                  <select
                    name="occasionType" value={form.occasionType}
                    onChange={handleChange} required
                    onFocus={() => setFocused('occasionType')} onBlur={() => setFocused('')}
                    style={inputStyle('occasionType')}
                  >
                    <option value="">Select occasion...</option>
                    {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label style={labelStyle}>Location *</label>
                  <input
                    type="text" name="eventLocation" value={form.eventLocation}
                    onChange={handleChange} required
                    onFocus={() => setFocused('eventLocation')} onBlur={() => setFocused('')}
                    style={inputStyle('eventLocation')}
                  />
                </div>
                {/* Right column: empty spacer when neither sheet nor video solo */}
                <div />
              </div>

              {/* ALBUM TYPE */}
              <div className="section-label" style={{ marginTop: '6px' }}>🎞️ Album / Coverage</div>

              {/* Album Type toggle */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Album Type</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {ALBUM_TYPES.map(type => (
                    <button
                      key={type} type="button"
                      onClick={() => setForm(prev => ({ ...prev, albumType: type }))}
                      style={{
                        flex: 1, padding: '10px 8px', borderRadius: '9px',
                        border: '1.5px solid',
                        borderColor: form.albumType === type ? 'transparent' : '#e8dcc8',
                        background: form.albumType === type
                          ? 'linear-gradient(135deg, #e07b00, #f5a623)' : '#fffdf7',
                        color: form.albumType === type ? '#fff' : '#6a5030',
                        fontFamily: 'Georgia, serif', fontSize: '12px', fontWeight: '700',
                        cursor: 'pointer', transition: 'all 0.2s',
                        boxShadow: form.albumType === type
                          ? '0 3px 10px rgba(224,123,0,0.3)' : 'none',
                      }}
                    >{type}</button>
                  ))}
                </div>
              </div>

              {/* Conditional fields */}
              <div className={showSheets && showVideo ? 'form-grid-2' : ''}>
                {showSheets && (
                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>📷 Album Sheets</label>
                    <input
                      type="number" name="albumSheets" value={form.albumSheets}
                      onChange={handleChange} min="0" placeholder="0"
                      onFocus={() => setFocused('albumSheets')} onBlur={() => setFocused('')}
                      style={inputStyle('albumSheets')}
                    />
                  </div>
                )}
                {showVideo && (
                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>🎥 Video Coverage (hrs)</label>
                    <input
                      type="number" name="videoCoverageHours" value={form.videoCoverageHours}
                      onChange={handleChange} min="0" step="0.5" placeholder="0"
                      onFocus={() => setFocused('videoCoverageHours')} onBlur={() => setFocused('')}
                      style={inputStyle('videoCoverageHours')}
                    />
                    <div className="video-hint">e.g. 1.5 = 1 hr 30 min &nbsp;|&nbsp; 1 hr = 60 min</div>
                  </div>
                )}
              </div>

              {/* STATUS */}
              <div className="section-label" style={{ marginTop: '6px' }}>📊 Project Status</div>
              <div className="status-grid">
                {STATUSES.map(s => (
                  <button
                    key={s.value} type="button"
                    className={`status-btn ${form.status === s.value ? 'active' : ''}`}
                    onClick={() => handleStatusSelect(s.value)}
                    style={form.status === s.value ? { background: s.color } : {}}
                  >{s.label}</button>
                ))}
              </div>

              {/* URGENT */}
              <div className="section-label" style={{ marginTop: '6px' }}>🎯 Priority</div>
              <button
                type="button"
                className={`urgent-btn ${form.isUrgent ? 'active' : ''}`}
                onClick={toggleUrgent}
              >
                🔥 {form.isUrgent ? 'Marked as Urgent' : 'Mark as Urgent'}
              </button>

              {/* NOTE */}
              <div className="section-label" style={{ marginTop: '18px' }}>📝 Note</div>
              <div>
                <textarea
                  name="note" value={form.note} onChange={handleChange}
                  placeholder="Optional notes..."
                  onFocus={() => setFocused('note')} onBlur={() => setFocused('')}
                  rows={3}
                  style={{ ...inputStyle('note'), resize: 'vertical', minHeight: '80px' }}
                />
              </div>

            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? '⏳ Saving...' : event ? '✅ Update Project' : '🚀 Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}