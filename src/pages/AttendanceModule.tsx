import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Employee } from '../types';
import './Dashboard.css';

interface AttendanceRecord {
  employee_id: string;
  attendance_date: string;
  check_in: string | null;
  check_out: string | null;
}

interface EmployeeAttendance extends Employee {
  attendance: AttendanceRecord | null;
}

type ViewType = 'admin' | 'employee';

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTime = (isoString: string | null) => {
  if (!isoString) return '--:--';
  return new Date(isoString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export default function AttendanceModule() {
  const navigate = useNavigate();
  const [viewType, setViewType] = useState<ViewType>('admin');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [employees, setEmployees] = useState<EmployeeAttendance[]>([]);
  const [me, setMe] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadAttendanceData();
  }, [selectedDate, viewType]);

  const loadAttendanceData = async () => {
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

      if (viewType === 'admin') {
        // Load all employees for the company
        const { data: empData, error: empError } = await supabase
          .from('employees')
          .select('*')
          .eq('company_id', userData.company_id)
          .order('first_name', { ascending: true });

        if (empError) throw empError;

        // Load attendance for selected date
        const { data: attData } = await supabase
          .from('attendance')
          .select('*')
          .eq('attendance_date', selectedDate);

        const attMap = new Map<string, AttendanceRecord>();
        (attData ?? []).forEach((record: AttendanceRecord) => {
          attMap.set(record.employee_id, record);
        });

        const empWithAtt = (empData ?? []).map((emp: Employee) => ({
          ...emp,
          attendance: attMap.get(emp.id) ?? null,
        }));

        setEmployees(empWithAtt);
      } else {
        // Employee view - show only this employee's monthly attendance
        const { data: attData } = await supabase
          .from('attendance')
          .select('*')
          .eq('employee_id', userId)
          .order('attendance_date', { ascending: false });

        const empWithAtt: EmployeeAttendance[] = [
          {
            ...userData,
            attendance: (attData ?? []).find((r: AttendanceRecord) => r.attendance_date === selectedDate) ?? null,
          },
        ];

        setEmployees(empWithAtt);
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  const handlePrevDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(formatDate(date));
  };

  const handleNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(formatDate(date));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getStatusColor = (attendance: AttendanceRecord | null) => {
    if (!attendance) return 'yellow';
    if (attendance.check_in && !attendance.check_out) return 'green';
    if (attendance.check_out) return 'yellow';
    return 'yellow';
  };

  const getStatusText = (attendance: AttendanceRecord | null) => {
    if (!attendance) return 'Absent';
    if (attendance.check_in && !attendance.check_out) return 'Present';
    if (attendance.check_out) return 'Checked Out';
    return 'Present';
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
            <p>Loading attendance...</p>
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

          <nav className="dashboard-tabs" aria-label="View tabs">
            <button
              className={`dashboard-tab ${viewType === 'admin' ? 'active' : ''}`}
              type="button"
              onClick={() => setViewType('admin')}
            >
              All Employees
            </button>
            <button
              className={`dashboard-tab ${viewType === 'employee' ? 'active' : ''}`}
              type="button"
              onClick={() => setViewType('employee')}
            >
              My Attendance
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
              <div className="eyebrow">Attendance</div>
              <h1>{viewType === 'admin' ? 'Employee Attendance' : 'Your Attendance'}</h1>
              <p>
                {viewType === 'admin'
                  ? 'View attendance records for all employees on a specific date.'
                  : 'View your monthly attendance summary and daily check-in/out records.'}
              </p>
            </div>

            <div className="toolbar-row">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handlePrevDay}
                  style={{ padding: '0 12px', height: '40px' }}
                >
                  ← Prev
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  style={{
                    height: '40px',
                    padding: '0 12px',
                    border: '1px solid var(--line)',
                    borderRadius: '10px',
                    background: '#f9fcff',
                  }}
                />
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleNextDay}
                  style={{ padding: '0 12px', height: '40px' }}
                >
                  Next →
                </button>
              </div>
            </div>
          </section>

          {error && <p className="dashboard-message error">{error}</p>}

          {viewType === 'admin' && (
            <section className="card-surface" style={{ padding: '28px', overflowX: 'auto' }}>
              <h2 style={{ marginTop: '0' }}>Attendance for {selectedDate}</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(0, 119, 182, 0.2)' }}>
                    <th style={{ textAlign: 'left', padding: '12px', fontWeight: '700', color: 'var(--deep)' }}>Employee</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontWeight: '700', color: 'var(--deep)' }}>Check In</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontWeight: '700', color: 'var(--deep)' }}>Check Out</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontWeight: '700', color: 'var(--deep)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id} style={{ borderBottom: '1px solid rgba(0, 119, 182, 0.1)' }}>
                      <td style={{ padding: '12px', color: 'var(--deep)', fontWeight: '600' }}>
                        {emp.first_name} {emp.last_name}
                      </td>
                      <td style={{ padding: '12px', color: 'var(--ink-700)' }}>
                        {formatTime(emp.attendance?.check_in ?? null)}
                      </td>
                      <td style={{ padding: '12px', color: 'var(--ink-700)' }}>
                        {formatTime(emp.attendance?.check_out ?? null)}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span
                          className={`status-pill ${getStatusColor(emp.attendance)}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                          }}
                        >
                          {getStatusText(emp.attendance)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {viewType === 'employee' && employees.length > 0 && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Daily Record</h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                {employees.map((emp) => (
                  <div key={emp.id} style={{ padding: '16px', background: '#f9fcff', borderRadius: '14px', borderLeft: `3px solid var(--accent)` }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', display: 'block', marginBottom: '4px' }}>
                          Check In
                        </label>
                        <p style={{ margin: '0', fontWeight: '600', color: 'var(--deep)' }}>
                          {formatTime(emp.attendance?.check_in ?? null)}
                        </p>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', display: 'block', marginBottom: '4px' }}>
                          Check Out
                        </label>
                        <p style={{ margin: '0', fontWeight: '600', color: 'var(--deep)' }}>
                          {formatTime(emp.attendance?.check_out ?? null)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
