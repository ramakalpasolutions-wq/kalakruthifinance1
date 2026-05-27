'use client';

import { useState, useEffect, useCallback } from 'react';
import EventForm from '@/components/EventForm';

const OCCASIONS = [
  'Wedding', 'Haldi', 'Engagement', 'Reception',
  'Birthday', 'Pre-Wedding', 'Other Functions'
];

const statusColors = {
  'Active':     '#27ae60',
  'Pending':    '#e67e22',
  'Processing': '#2980b9',
  'Completed':  '#16a085',
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function formatHours(hrs) {
  if (!hrs || hrs === 0) return '—';
  const h = Math.floor(hrs);
  const m = Math.round((hrs - h) * 60);
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}hr`;
  return `${h}hr ${m}min`;
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [search, setSearch] = useState('');
  const [occasionFilter, setOccasionFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (occasionFilter) params.append('occasion', occasionFilter);
      if (dateFilter) params.append('date', dateFilter);
      const res = await fetch(`/api/events?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) setEvents(data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    }
    setLoading(false);
  }, [search, occasionFilter, dateFilter]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleEdit = (event) => {
    setEditEvent(event);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    setEditEvent(null);
    fetchEvents();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditEvent(null);
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }

        .page-wrap {
          padding: 28px 24px;
          font-family: Georgia, serif;
          background: #fdf8f0;
          min-height: 100vh;
        }

        .page-header {
          display: flex; align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
          flex-wrap: wrap; gap: 12px;
        }
        .page-title {
          font-size: 26px; font-weight: 700;
          color: #3a2000; margin: 0 0 4px;
          letter-spacing: 1px;
        }
        .page-subtitle {
          font-size: 13px; color: #b08040;
          margin: 0; letter-spacing: 0.5px;
        }
        .btn-new {
          padding: 11px 22px;
          background: linear-gradient(135deg, #e07b00, #f5a623);
          color: #fff; border: none; border-radius: 10px;
          font-size: 14px; font-weight: 700;
          cursor: pointer; letter-spacing: 1px;
          font-family: Georgia, serif;
          box-shadow: 0 4px 14px rgba(224,123,0,0.35);
          transition: all 0.2s;
        }
        .btn-new:hover {
          background: linear-gradient(135deg, #c86d00, #e09010);
          transform: translateY(-1px);
        }

        .filter-bar {
          display: flex; gap: 10px;
          flex-wrap: wrap; margin-bottom: 18px;
          padding: 14px 16px;
          background: #fff8ee;
          border: 1.5px solid #f0d9a0;
          border-radius: 12px;
        }
        .filter-input, .filter-select, .filter-date {
          padding: 9px 13px;
          border: 1.5px solid #e8dcc8;
          border-radius: 8px;
          font-size: 13px; color: #3a2000;
          background: #fffdf7;
          outline: none;
          font-family: Georgia, serif;
          transition: border 0.2s;
          flex: 1; min-width: 140px;
        }
        .filter-input:focus, .filter-select:focus, .filter-date:focus {
          border-color: #e07b00;
          box-shadow: 0 0 0 3px rgba(224,123,0,0.1);
        }
        .filter-select { max-width: 180px; }
        .filter-date   { max-width: 160px; }

        .table-wrapper {
          background: #fff;
          border: 1.5px solid #f0d9a0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(180,100,0,0.08);
        }
        .table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }

        .events-table {
          width: 100%;
          border-collapse: collapse;
          font-family: Georgia, serif;
          font-size: 13px;
          min-width: 1100px;
        }

        .events-table thead tr {
          background: linear-gradient(135deg, #fff3d6, #ffeab8);
          border-bottom: 2px solid #f0d9a0;
        }
        .events-table thead th {
          padding: 13px 12px;
          text-align: left;
          font-size: 10px;
          font-weight: 700;
          color: #a07030;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          white-space: nowrap;
        }
        .events-table thead th:first-child { padding-left: 20px; }
        .events-table thead th:last-child  { text-align: center; padding-right: 20px; }

        .events-table tbody tr {
          border-bottom: 1px solid #f5ead0;
          transition: background 0.15s;
        }
        .events-table tbody tr:last-child { border-bottom: none; }
        .events-table tbody tr:hover { background: #fffbf0; }

        .events-table tbody td {
          padding: 13px 12px;
          color: #3a2000;
          vertical-align: middle;
        }
        .events-table tbody td:first-child { padding-left: 20px; }
        .events-table tbody td:last-child  { padding-right: 20px; text-align: center; }

        .td-serial {
          color: #6a5030;
          font-size: 14px;
          font-weight: 600;
          width: 36px;
        }

        .td-name {
          font-size: 14px;
          font-weight: 700;
          color: #3a2000;
        }
        .td-name-small {
          font-size: 12px;
          font-weight: 500;
          color: #a07030;
          margin-left: 4px;
        }
        .urgent-tag {
          display: inline-block;
          margin-left: 6px;
          padding: 2px 7px;
          font-size: 9px;
          font-weight: 700;
          background: #c0392b;
          color: #fff;
          border-radius: 4px;
          letter-spacing: 0.5px;
          vertical-align: middle;
        }

        .td-phone, .td-date, .td-location {
          color: #6a5030;
          font-size: 13px;
          white-space: nowrap;
          font-family: 'Arial', sans-serif;
          font-weight: 500;
        }
        .td-location {
          max-width: 160px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .occasion-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 600;
          color: #8A5F41;
          white-space: nowrap;
          letter-spacing: 0.3px;
        }

        /* Album type pill */
        .album-type-pill {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          letter-spacing: 0.3px;
        }
        .album-type-photo  { background: #fff3e0; color: #e07b00; }
        .album-type-video  { background: #e8f4fd; color: #2980b9; }
        .album-type-both   { background: #f0fdf4; color: #16a085; }

        /* Sheets / video value */
        .td-coverage {
          font-size: 13px;
          font-weight: 600;
          color: #3a2000;
          font-family: 'Arial', sans-serif;
          text-align: center;
        }
        .td-coverage-nil {
          color: #d0c0a0;
          font-weight: 400;
        }

        /* Plain status text */
        .status-text {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.3px;
          white-space: nowrap;
        }

        .btn-update {
          padding: 7px 18px;
          background: linear-gradient(135deg, #e07b00, #f5a623);
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: Georgia, serif;
          letter-spacing: 0.5px;
          transition: all 0.18s;
          box-shadow: 0 2px 8px rgba(224,123,0,0.3);
          white-space: nowrap;
        }
        .btn-update:hover {
          background: linear-gradient(135deg, #c86d00, #e09010);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(224,123,0,0.4);
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }
        .empty-text {
          color: #c8a060;
          font-size: 15px;
        }

        .mobile-cards { display: none; }

        @media (max-width: 760px) {
          .page-wrap { padding: 18px 12px; }
          .page-title { font-size: 22px; }
          .table-wrapper { display: none; }
          .mobile-cards { display: flex; flex-direction: column; gap: 12px; }

          .m-card {
            background: #fff;
            border: 1.5px solid #f0d9a0;
            border-radius: 12px;
            padding: 14px;
            box-shadow: 0 2px 10px rgba(180,100,0,0.06);
            display: flex; flex-direction: column; gap: 12px;
          }
          .m-card-top {
            display: flex; align-items: flex-start; gap: 10px;
          }
          .m-serial-num {
            font-size: 14px;
            font-weight: 700;
            color: #6a5030;
            min-width: 22px;
            padding-top: 2px;
          }
          .m-name-wrap { flex: 1; min-width: 0; }
          .m-name {
            font-size: 15px; font-weight: 700;
            color: #3a2000;
            margin: 0;
            word-break: break-word;
            line-height: 1.4;
          }
          .m-name-small {
            font-size: 12px;
            font-weight: 500;
            color: #a07030;
            margin-left: 4px;
          }

          .m-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px 12px;
            padding: 10px 0;
            border-top: 1px dashed #f0d9a0;
            border-bottom: 1px dashed #f0d9a0;
          }
          .m-info-item { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
          .m-info-label {
            font-size: 9px;
            color: #c8a060;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 700;
          }
          .m-info-value {
            font-size: 13px;
            color: #3a2000;
            font-weight: 500;
            word-break: break-word;
            font-family: 'Arial', sans-serif;
          }
          .m-bottom {
            display: flex; align-items: center; justify-content: flex-end;
          }
          .m-update-btn {
            padding: 9px 24px;
            background: linear-gradient(135deg, #e07b00, #f5a623);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            font-family: Georgia, serif;
            letter-spacing: 0.5px;
            box-shadow: 0 2px 8px rgba(224,123,0,0.3);
          }
          .m-update-btn:active { transform: scale(0.97); }
        }
      `}</style>

      <div className="page-wrap">

        <div className="page-header">
          <div>
            <h1 className="page-title">Projects</h1>
            <p className="page-subtitle">
              {events.length} project{events.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <button
            className="btn-new"
            onClick={() => { setEditEvent(null); setShowForm(true); }}
          >
            + Add Project
          </button>
        </div>

        <div className="filter-bar">
          <input
            type="text"
            className="filter-input"
            placeholder="Search by name, phone, location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="filter-select"
            value={occasionFilter}
            onChange={e => setOccasionFilter(e.target.value)}
          >
            <option value="">All Occasions</option>
            {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <input
            type="date"
            className="filter-date"
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="table-wrapper">
            <div className="empty-state">
              <p className="empty-text">Loading projects...</p>
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="table-wrapper">
            <div className="empty-state">
              <p className="empty-text">No projects found</p>
            </div>
          </div>
        ) : (
          <>
            {/* ── DESKTOP TABLE ── */}
            <div className="table-wrapper">
              <div className="table-scroll">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Client Name</th>
                      <th>Phone</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Occasion</th>
                      <th>Album Type</th>
                      <th style={{ textAlign: 'center' }}>Sheets</th>
                      <th style={{ textAlign: 'center' }}>Video</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event, index) => {
                      const currentStatus = event.status || 'Pending';
                      const statusColor   = statusColors[currentStatus] || '#888';
                      const albumType     = event.albumType || 'Photo Sheet';
                      const showSheets    = albumType === 'Photo Sheet' || albumType === 'Both';
                      const showVideo     = albumType === 'Video Sheet'  || albumType === 'Both';
                      // Support both old field (photoSheets) and new field (albumSheets)
                      const sheetsCount   = event.albumSheets || event.photoSheets || 0;

                      const albumPillClass =
                        albumType === 'Photo Sheet' ? 'album-type-photo' :
                        albumType === 'Video Sheet' ? 'album-type-video' :
                        'album-type-both';

                      return (
                        <tr key={event._id}>
                          <td className="td-serial">{index + 1}</td>

                          <td>
                            <span className="td-name">{event.clientName}</span>
                            {event.isUrgent && (
                              <span className="urgent-tag">🔥 URGENT</span>
                            )}
                          </td>

                          <td className="td-phone">{event.mobileNumber}</td>

                          <td className="td-date">{formatDate(event.eventDate)}</td>

                          <td className="td-location">
                            {event.eventLocation || <span style={{ color: '#ccc' }}>—</span>}
                          </td>

                          <td>
                            <span className="occasion-badge">{event.occasionType}</span>
                          </td>

                          {/* Album Type */}
                          <td>
                            <span className={`album-type-pill ${albumPillClass}`}>
                              {albumType}
                            </span>
                          </td>

                          {/* Sheets */}
                          <td className="td-coverage" style={{ textAlign: 'center' }}>
                            {showSheets
                              ? sheetsCount
                              : <span className="td-coverage-nil">—</span>
                            }
                          </td>

                          {/* Video */}
                          <td className="td-coverage" style={{ textAlign: 'center' }}>
                            {showVideo
                              ? formatHours(Number(event.videoCoverageHours))
                              : <span className="td-coverage-nil">—</span>
                            }
                          </td>

                          <td>
                            <span className="status-text" style={{ color: statusColor }}>
                              {currentStatus}
                            </span>
                          </td>

                          <td>
                            <button className="btn-update" onClick={() => handleEdit(event)}>
                              Update
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── MOBILE CARDS ── */}
            <div className="mobile-cards">
              {events.map((event, index) => {
                const currentStatus = event.status || 'Pending';
                const statusColor   = statusColors[currentStatus] || '#888';
                const albumType     = event.albumType || 'Photo Sheet';
                const showSheets    = albumType === 'Photo Sheet' || albumType === 'Both';
                const showVideo     = albumType === 'Video Sheet'  || albumType === 'Both';

                return (
                  <div key={event._id} className="m-card">
                    <div className="m-card-top">
                      <span className="m-serial-num">{index + 1}.</span>
                      <div className="m-name-wrap">
                        <h3 className="m-name">
                          {event.clientName}
                          {event.isUrgent && (
                            <span className="urgent-tag">🔥 URGENT</span>
                          )}
                        </h3>
                      </div>
                    </div>

                    <div className="m-info">
                      <div className="m-info-item">
                        <span className="m-info-label">Phone</span>
                        <span className="m-info-value">{event.mobileNumber}</span>
                      </div>
                      <div className="m-info-item">
                        <span className="m-info-label">Date</span>
                        <span className="m-info-value">{formatDate(event.eventDate)}</span>
                      </div>
                      <div className="m-info-item">
                        <span className="m-info-label">Location</span>
                        <span className="m-info-value">{event.eventLocation || '—'}</span>
                      </div>
                      <div className="m-info-item">
                        <span className="m-info-label">Occasion</span>
                        <span className="occasion-badge">{event.occasionType}</span>
                      </div>
                      <div className="m-info-item">
                        <span className="m-info-label">Album Type</span>
                        <span className="m-info-value">{albumType}</span>
                      </div>
                      {showSheets && (
                        <div className="m-info-item">
                          <span className="m-info-label">📷 Sheets</span>
                          <span className="m-info-value">{event.albumSheets ?? 0}</span>
                        </div>
                      )}
                      {showVideo && (
                        <div className="m-info-item">
                          <span className="m-info-label">🎥 Video</span>
                          <span className="m-info-value">
                            {formatHours(Number(event.videoCoverageHours))}
                          </span>
                        </div>
                      )}
                      <div className="m-info-item">
                        <span className="m-info-label">Status</span>
                        <span className="status-text" style={{ color: statusColor }}>
                          {currentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="m-bottom">
                      <button className="m-update-btn" onClick={() => handleEdit(event)}>
                        Update
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

      </div>

      {showForm && (
        <EventForm
          event={editEvent}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}
    </>
  );
}