import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Employee } from '../types';
import './Dashboard.css';

interface LeaveBalance {
  leave_type: string;
  available: number;
  used: number;
  total: number;
}

interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

type ViewType = 'balance' | 'calendar' | 'request';

const leaveTypes = ['Sick Leave', 'Casual Leave', 'Earned Leave', 'Unpaid Leave'];

const defaultLeaveBalances: LeaveBalance[] = [
  { leave_type: 'Sick Leave', available: 10, used: 2, total: 12 },
  { leave_type: 'Casual Leave', available: 8, used: 1, total: 9 },
  { leave_type: 'Earned Leave', available: 15, used: 5, total: 20 },
];

export default function LeaveModule() {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState<ViewType>('balance');
  const [me, setMe] = useState<Employee | null>(null);
  const [leaveBalances] = useState<LeaveBalance[]>(defaultLeaveBalances);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [formData, setFormData] = useState({
    leaveType: 'Casual Leave',
    startDate: '',
    endDate: '',
    reason: '',
  });

  useEffect(() => {
    loadLeaveData();
  }, []);

  const loadLeaveData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;

      if (!userId) {
        throw new Error('Not authenticated');
      }

      const { data: userData } = await supabase
        .from('employees')
        .select('*')
        .eq('id', userId)
        .single();

      if (!userData) {
        throw new Error('User profile not found');
      }

      setMe(userData);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load leave data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitLeaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.startDate || !formData.endDate) {
        throw new Error('Please fill in all fields');
      }

      const newRequest: LeaveRequest = {
        id: `req-${Date.now()}`,
        employee_id: me?.id ?? '',
        leave_type: formData.leaveType,
        start_date: formData.startDate,
        end_date: formData.endDate,
        reason: formData.reason,
        status: 'pending',
        created_at: new Date().toISOString(),
      };

      setLeaveRequests([...leaveRequests, newRequest]);
      setFormData({
        leaveType: 'Casual Leave',
        startDate: '',
        endDate: '',
        reason: '',
      });
      setShowRequestForm(false);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to submit request');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(selectedMonth);
    const firstDay = getFirstDayOfMonth(selectedMonth);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} style={{ background: '#f0f0f0', borderRadius: '8px', padding: '8px', textAlign: 'center' }}></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isLeaveDay = leaveRequests.some(
        (req) => req.status === 'approved' && new Date(req.start_date) <= new Date(dateStr) && new Date(req.end_date) >= new Date(dateStr),
      );

      days.push(
        <div
          key={day}
          style={{
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            fontWeight: '700',
            background: isLeaveDay ? '#fef3c7' : '#f9fcff',
            borderLeft: isLeaveDay ? '3px solid #f59e0b' : '1px solid #e5e7eb',
            cursor: 'pointer',
          }}
        >
          {day}
        </div>,
      );
    }

    return days;
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-shell">
          <header className="dashboard-topbar">
            <Link to="/" className="dashboard-brand">
              <span className="brand-mark">H</span>
              <span>HRMS</span>
            </Link>
          </header>
          <main className="dashboard-main">
            <p>Loading leave data...</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-topbar">
          <Link to="/" className="dashboard-brand">
            <span className="brand-mark">H</span>
            <span>HRMS</span>
          </Link>

          <nav className="dashboard-tabs" aria-label="Leave tabs">
            <button
              className={`dashboard-tab ${activeView === 'balance' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveView('balance')}
            >
              Balance
            </button>
            <button
              className={`dashboard-tab ${activeView === 'calendar' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveView('calendar')}
            >
              Calendar
            </button>
            <button
              className={`dashboard-tab ${activeView === 'request' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveView('request')}
            >
              Requests
            </button>
          </nav>

          <div className="dashboard-avatar-area">
            <button className="avatar-button" type="button" onClick={() => setMenuOpen((value) => !value)} aria-label="Open profile menu">
              <span className="avatar-dot green" aria-hidden="true" />
              <span className="avatar-initial">{me?.first_name?.slice(0, 1) ?? 'A'}</span>
            </button>

            {menuOpen && (
              <div className="avatar-menu">
                <button type="button" onClick={() => navigate(`/profile/${me?.id ?? ''}`, { state: { isViewOnly: false } })}>My Profile</button>
                <button type="button" onClick={handleLogout}>Log Out</button>
              </div>
            )}
          </div>
        </header>

        <main className="dashboard-main">
          <section className="dashboard-hero card-surface">
            <div>
              <div className="eyebrow">Time Off & Leave</div>
              <h1>Leave Management</h1>
              <p>Manage your leave balance, view the calendar, and submit new leave requests.</p>
            </div>
          </section>

          {error && <p className="dashboard-message error">{error}</p>}

          {/* Leave Balance View */}
          {activeView === 'balance' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Leave Balance</h2>
              <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                {leaveBalances.map((balance) => (
                  <div
                    key={balance.leave_type}
                    style={{
                      padding: '16px',
                      background: '#f9fcff',
                      borderRadius: '14px',
                      borderLeft: '3px solid var(--accent)',
                    }}
                  >
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: 'var(--deep)' }}>{balance.leave_type}</h3>
                    <div style={{ display: 'grid', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--ink-700)', fontWeight: '600' }}>Available</span>
                        <span style={{ fontWeight: '700', color: 'var(--deep)' }}>{balance.available}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--ink-700)', fontWeight: '600' }}>Used</span>
                        <span style={{ fontWeight: '700', color: '#ef4444' }}>{balance.used}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid rgba(0, 119, 182, 0.1)' }}>
                        <span style={{ color: 'var(--ink-700)', fontWeight: '600' }}>Total</span>
                        <span style={{ fontWeight: '700', color: 'var(--deep)' }}>{balance.total}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="primary-button"
                onClick={() => setShowRequestForm(true)}
                style={{ marginTop: '20px', width: '100%' }}
              >
                Request Leave
              </button>
            </section>
          )}

          {/* Calendar View */}
          {activeView === 'calendar' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: '0' }}>
                  {selectedMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1))}
                    style={{ padding: '0 12px', height: '40px' }}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1))}
                    style={{ padding: '0 12px', height: '40px' }}
                  >
                    Next →
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '20px' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} style={{ textAlign: 'center', fontWeight: '700', color: 'var(--deep)', padding: '8px' }}>
                    {day}
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>{renderCalendar()}</div>

              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid rgba(0, 119, 182, 0.1)' }}>
                <p style={{ margin: '0 0 12px 0', color: 'var(--ink-700)', fontWeight: '600' }}>Legend:</p>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '16px', height: '16px', background: '#fef3c7', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--ink-700)' }}>Approved Leave</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Leave Requests View */}
          {activeView === 'request' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: '0' }}>Leave Requests</h2>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setShowRequestForm(true)}
                  style={{ padding: '0 16px', height: '40px' }}
                >
                  New Request
                </button>
              </div>

              {leaveRequests.length === 0 ? (
                <p style={{ color: 'var(--ink-700)', textAlign: 'center', padding: '40px 20px' }}>No leave requests yet</p>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {leaveRequests.map((request) => (
                    <div key={request.id} style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '12px' }}>
                        <div>
                          <h3 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: 'var(--deep)' }}>{request.leave_type}</h3>
                          <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--ink-700)' }}>
                            {new Date(request.start_date).toLocaleDateString()} → {new Date(request.end_date).toLocaleDateString()}
                          </p>
                          <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--ink-700)' }}>{request.reason}</p>
                        </div>
                        <span
                          className={`status-pill ${request.status === 'approved' ? 'green' : request.status === 'rejected' ? 'red' : 'yellow'}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '4px 10px',
                            fontSize: '0.8rem',
                            textTransform: 'capitalize',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {request.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>

        {/* Leave Request Form Modal */}
        {showRequestForm && (
          <div className="modal-overlay" role="dialog" aria-modal="true">
            <form className="modal card-surface" onSubmit={handleSubmitLeaveRequest}>
              <div className="modal-head">
                <div>
                  <div className="eyebrow">Request Leave</div>
                  <h2>Submit a new leave request</h2>
                </div>
                <button type="button" className="icon-button" onClick={() => setShowRequestForm(false)}>
                  ✕
                </button>
              </div>

              <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Leave Type
                  </label>
                  <select
                    value={formData.leaveType}
                    onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                    style={{
                      width: '100%',
                      height: '48px',
                      padding: '0 14px',
                      borderRadius: '10px',
                      border: '1px solid var(--line)',
                      background: '#f9fcff',
                      cursor: 'pointer',
                    }}
                  >
                    {leaveTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Reason
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Enter reason for leave"
                    style={{
                      width: '100%',
                      minHeight: '100px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1px solid var(--line)',
                      background: '#f9fcff',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                    }}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowRequestForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
