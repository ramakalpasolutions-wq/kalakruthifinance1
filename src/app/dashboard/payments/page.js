'use client';

import { useState, useEffect, useCallback } from 'react';

const STATUSES = ['Pending',  'Completed'];

const statusColors = {
  Pending:   '#e67e22',
  // Partial:   '#2980b9',
  Completed: '#27ae60',
};

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editPayment, setEditPayment] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Edit form state
  const [form, setForm] = useState({
    totalAmount: '',
    advancePaid: '',
    paymentStatus: 'Pending',
  });
  const [saving, setSaving] = useState(false);
  const [focused, setFocused] = useState('');

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      const res = await fetch(`/api/payments?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) setPayments(data);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  // Open edit modal
  const handleEdit = (payment) => {
    setEditPayment(payment);
    setForm({
      totalAmount:   payment.totalAmount   || '',
      advancePaid:   payment.advancePaid   || '',
      paymentStatus: payment.paymentStatus || 'Pending',
    });
  };

  const handleClose = () => {
    setEditPayment(null);
    setForm({ totalAmount: '', advancePaid: '', paymentStatus: 'Pending' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/payments/${editPayment._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalAmount: Number(form.totalAmount) || 0,
          advancePaid: Number(form.advancePaid) || 0,
          paymentStatus: form.paymentStatus,
        }),
      });
      if (res.ok) {
        handleClose();
        fetchPayments();
      } else {
        const data = await res.json();
        alert(data.error || 'Something went wrong');
      }
    } catch {
      alert('Failed to save payment');
    }
    setSaving(false);
  };

  // Summary
  const totalAmount    = payments.reduce((acc, p) => acc + (p.totalAmount || 0), 0);
  const totalAdvance   = payments.reduce((acc, p) => acc + (p.advancePaid || 0), 0);
  const totalRemaining = payments.reduce((acc, p) => acc + (p.remainingAmount || 0), 0);
  const pendingCount   = payments.filter(p => p.paymentStatus !== 'Completed').length;

  const summaryCards = [
    { label: 'Total Amount',   value: formatCurrency(totalAmount),    color: '#3a2000' },
    { label: 'Total Received', value: formatCurrency(totalAdvance),   color: '#27ae60' },
    { label: 'Total Pending',  value: formatCurrency(totalRemaining), color: '#e67e22' },
    { label: 'Unpaid Clients', value: pendingCount,                   color: '#c0392b' },
  ];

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
    fontFamily: 'Arial, sans-serif',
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
          margin-bottom: 22px;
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

        /* Summary */
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .summary-card {
          background: #fff;
          border: 1.5px solid #f0d9a0;
          border-radius: 12px;
          padding: 18px;
          text-align: center;
          box-shadow: 0 2px 10px rgba(180,100,0,0.06);
        }
        .summary-value {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 4px;
          font-family: Arial, sans-serif;
        }
        .summary-label {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #a07030;
          font-weight: 600;
        }

        /* Filters */
        .filter-bar {
          display: flex; gap: 10px;
          flex-wrap: wrap; margin-bottom: 18px;
          padding: 14px 16px;
          background: #fff8ee;
          border: 1.5px solid #f0d9a0;
          border-radius: 12px;
        }
        .filter-input, .filter-select {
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
        .filter-input:focus, .filter-select:focus {
          border-color: #e07b00;
          box-shadow: 0 0 0 3px rgba(224,123,0,0.1);
        }
        .filter-select { max-width: 180px; }

        /* Table */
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
          min-width: 850px;
        }
        .events-table thead tr {
          background: linear-gradient(135deg, #fff3d6, #ffeab8);
          border-bottom: 2px solid #f0d9a0;
        }
        .events-table thead th {
          padding: 13px 14px;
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
          padding: 14px 14px;
          color: #3a2000;
          vertical-align: middle;
        }
        .events-table tbody td:first-child { padding-left: 20px; }
        .events-table tbody td:last-child  { padding-right: 20px; text-align: center; }

        .td-serial {
          color: #6a5030;
          font-size: 14px;
          font-weight: 600;
          width: 40px;
        }
        .td-name {
          font-size: 14px;
          font-weight: 700;
          color: #3a2000;
          display: inline-block;
        }
        .td-phone {
          font-size: 12px;
          font-weight: 500;
          color: #8A5F41;
          margin-left: 6px;
          font-family: Arial, sans-serif;
        }
        .td-occasion {
          font-size: 13px;
          font-weight: 600;
          color: #8A5F41;
        }
        .td-amount {
          font-size: 14px;
          font-weight: 600;
          color: #3a2000;
          font-family: Arial, sans-serif;
          white-space: nowrap;
        }
        .td-received {
          color: #27ae60;
          font-weight: 700;
        }
        .td-remaining {
          color: #e67e22;
          font-weight: 700;
        }
        .td-status {
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .btn-update {
          padding: 7px 20px;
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

        /* Modal */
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
          width: 100%; max-width: 480px;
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
          color: #3a2000;
        }
        .form-subtitle {
          margin: 4px 0 0; font-size: 12px;
          color: #b08040;
        }
        .close-btn {
          width: 34px; height: 34px;
          border-radius: 50%; border: 1.5px solid #e8dcc8;
          background: #fff8ee; color: #b08040;
          font-size: 14px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .close-btn:hover {
          background: #e07b00; color: #fff;
          border-color: #e07b00;
        }
        .form-body { padding: 22px 24px; }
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
          font-family: Georgia, serif; font-weight: 600;
          transition: all 0.18s;
        }
        .btn-cancel:hover {
          background: #f0d9a0; color: #5a3000;
        }
        .btn-submit {
          flex: 2; padding: 12px;
          background: linear-gradient(135deg, #e07b00, #f5a623);
          color: #fff; border: none; border-radius: 10px;
          font-size: 14px; cursor: pointer;
          font-family: Georgia, serif; font-weight: 700;
          letter-spacing: 0.8px;
          transition: all 0.18s;
          box-shadow: 0 4px 14px rgba(224,123,0,0.35);
        }
        .btn-submit:hover:not(:disabled) {
          background: linear-gradient(135deg, #c86d00, #e09010);
          transform: translateY(-1px);
        }
        .btn-submit:disabled {
          background: #d0c0a0; cursor: not-allowed;
          box-shadow: none;
        }

        /* Mobile */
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
            font-size: 14px; font-weight: 700;
            color: #6a5030; min-width: 22px;
            padding-top: 2px;
          }
          .m-name-wrap { flex: 1; min-width: 0; }
          .m-name {
            font-size: 15px; font-weight: 700;
            color: #3a2000; margin: 0;
            word-break: break-word;
            line-height: 1.3;
          }
          .m-name-phone {
            font-size: 12px;
            color: #8A5F41;
            font-weight: 500;
            margin-left: 6px;
            font-family: Arial, sans-serif;
          }
          .m-occasion-line {
            font-size: 12px;
            color: #8A5F41;
            font-weight: 600;
            margin-top: 4px;
          }
          .m-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px 12px;
            padding: 10px 0;
            border-top: 1px dashed #f0d9a0;
            border-bottom: 1px dashed #f0d9a0;
          }
          .m-info-item { display: flex; flex-direction: column; gap: 3px; }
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
            font-weight: 600;
            font-family: Arial, sans-serif;
          }
          .m-bottom {
            display: flex; align-items: center; justify-content: flex-end;
          }
          .m-update-btn {
            padding: 9px 24px;
            background: linear-gradient(135deg, #e07b00, #f5a623);
            color: #fff; border: none; border-radius: 8px;
            font-size: 12px; font-weight: 700;
            cursor: pointer; font-family: Georgia, serif;
            letter-spacing: 0.5px;
            box-shadow: 0 2px 8px rgba(224,123,0,0.3);
          }

          .summary-grid {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }
          .summary-card { padding: 14px; }
          .summary-value { font-size: 16px; }
        }

        @media (max-width: 400px) {
          .m-name-phone {
            display: block;
            margin-left: 0;
            margin-top: 2px;
          }
        }
      `}</style>

      <div className="page-wrap">

        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track all customer payments</p>
        </div>

        {/* Summary */}
        <div className="summary-grid">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="summary-card"
              style={{ borderTop: `3px solid ${card.color}` }}
            >
              <div className="summary-value" style={{ color: card.color }}>
                {card.value}
              </div>
              <div className="summary-label">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <input
            type="text"
            className="filter-input"
            placeholder="Search by customer name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="filter-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="table-wrapper">
            <div className="empty-state">
              <p className="empty-text">Loading payments...</p>
            </div>
          </div>
        ) : payments.length === 0 ? (
          <div className="table-wrapper">
            <div className="empty-state">
              <p className="empty-text">No payments found</p>
            </div>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="table-wrapper">
              <div className="table-scroll">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Customer Name</th>
                      <th>Occasion</th>
                      <th>Total</th>
                      <th>Received</th>
                      <th>Remaining</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment, index) => (
                      <tr key={payment._id}>
                        <td className="td-serial">{index + 1}</td>
                        <td>
                          <span className="td-name">
                            {payment.customerName}
                          </span>
                          {payment.phoneNumber && (
                            <span className="td-phone">
                              - {payment.phoneNumber}
                            </span>
                          )}
                        </td>
                        <td className="td-occasion">
                          {payment.occasion}
                        </td>
                        <td className="td-amount">
                          {formatCurrency(payment.totalAmount)}
                        </td>
                        <td className="td-amount td-received">
                          {formatCurrency(payment.advancePaid)}
                        </td>
                        <td className="td-amount td-remaining">
                          {formatCurrency(payment.remainingAmount)}
                        </td>
                        <td
                          className="td-status"
                          style={{ color: statusColors[payment.paymentStatus] || '#888' }}
                        >
                          {payment.paymentStatus}
                        </td>
                        <td>
                          <button
                            className="btn-update"
                            onClick={() => handleEdit(payment)}
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE CARDS */}
            <div className="mobile-cards">
              {payments.map((payment, index) => (
                <div key={payment._id} className="m-card">
                  <div className="m-card-top">
                    <span className="m-serial-num">{index + 1}.</span>
                    <div className="m-name-wrap">
                      <h3 className="m-name">
                        {payment.customerName}
                        {payment.phoneNumber && (
                          <span className="m-name-phone">
                            - {payment.phoneNumber}
                          </span>
                        )}
                      </h3>
                      <div className="m-occasion-line">
                        {payment.occasion}
                      </div>
                    </div>
                  </div>

                  <div className="m-info">
                    <div className="m-info-item">
                      <span className="m-info-label">Total</span>
                      <span className="m-info-value">
                        {formatCurrency(payment.totalAmount)}
                      </span>
                    </div>
                    <div className="m-info-item">
                      <span className="m-info-label">Received</span>
                      <span className="m-info-value" style={{ color: '#27ae60' }}>
                        {formatCurrency(payment.advancePaid)}
                      </span>
                    </div>
                    <div className="m-info-item">
                      <span className="m-info-label">Remaining</span>
                      <span className="m-info-value" style={{ color: '#e67e22' }}>
                        {formatCurrency(payment.remainingAmount)}
                      </span>
                    </div>
                    <div className="m-info-item">
                      <span className="m-info-label">Status</span>
                      <span
                        className="m-info-value"
                        style={{ color: statusColors[payment.paymentStatus] }}
                      >
                        {payment.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="m-bottom">
                    <button
                      className="m-update-btn"
                      onClick={() => handleEdit(payment)}
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      </div>

      {/* ── Edit Modal ── */}
      {editPayment && (
        <div className="form-overlay" onClick={handleClose}>
          <div className="form-modal" onClick={e => e.stopPropagation()}>

            <div className="form-top-bar" />

            <div className="form-header">
              <div>
                <h2 className="form-title">Edit Payment</h2>
                <p className="form-subtitle">
                  {editPayment.customerName}
                  {editPayment.phoneNumber && ` - ${editPayment.phoneNumber}`}
                  {' — '}{editPayment.occasion}
                </p>
              </div>
              <button className="close-btn" onClick={handleClose} type="button">✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-body">

                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Total Amount (₹)</label>
                  <input
                    type="number"
                    name="totalAmount"
                    value={form.totalAmount}
                    onChange={handleChange}
                    placeholder="0"
                    onFocus={() => setFocused('totalAmount')}
                    onBlur={() => setFocused('')}
                    required
                    min="0"
                    style={inputStyle('totalAmount')}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Advance Paid (₹)</label>
                  <input
                    type="number"
                    name="advancePaid"
                    value={form.advancePaid}
                    onChange={handleChange}
                    placeholder="0"
                    onFocus={() => setFocused('advancePaid')}
                    onBlur={() => setFocused('')}
                    min="0"
                    style={inputStyle('advancePaid')}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Payment Status</label>
                  <select
                    name="paymentStatus"
                    value={form.paymentStatus}
                    onChange={handleChange}
                    onFocus={() => setFocused('paymentStatus')}
                    onBlur={() => setFocused('')}
                    style={inputStyle('paymentStatus')}
                  >
                    {STATUSES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleClose}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Update Payment'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}