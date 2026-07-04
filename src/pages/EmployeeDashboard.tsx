import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession, signOut } from '../lib/demoAuth';
import './Dashboard.css';

interface Attendance {
  checkIn: string | null;
  checkOut: string | null;
}

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const me = getSession();
  const [attendance, setAttendance] = useState<Attendance>({ checkIn: null, checkOut: null });
  const [menuOpen, setMenuOpen] = useState(false);

  const handleCheckIn = () => {
    console.log('[v0] handleCheckIn fired');
    setAttendance({ checkIn: new Date().toISOString(), checkOut: null });
  };

  const handleCheckOut = () => {
    setAttendance((current) => ({ ...current, checkOut: new Date().toISOString() }));
  };

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const status: 'green' | 'yellow' | 'red' = !attendance.checkIn
    ? 'yellow'
    : attendance.checkOut
      ? 'red'
      : 'green';

  const statusText = !attendance.checkIn
    ? 'Not started yet'
    : attendance.checkOut
      ? `Checked out at ${formatTime(attendance.checkOut)}`
      : `Checked in at ${formatTime(attendance.checkIn)}`;

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-topbar">
          <Link to="/" className="dashboard-brand">
            <span className="brand-mark">H</span>
            <span>HRMS</span>
          </Link>

          <nav className="dashboard-tabs" aria-label="Main dashboard tabs">
            <button className="dashboard-tab active" type="button">My Dashboard</button>
          </nav>

          <div className="dashboard-avatar-area">
            <button
              className="avatar-button"
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Open profile menu"
            >
              <span className={`avatar-dot ${status}`} aria-hidden="true" />
              <span className="avatar-initial">{me?.name?.slice(0, 1) ?? 'E'}</span>
            </button>

            {menuOpen && (
              <div className="avatar-menu">
                <button type="button" onClick={handleLogout}>Log Out</button>
              </div>
            )}
          </div>
        </header>

        <main className="dashboard-main">
          <section className="dashboard-hero card-surface">
            <div className="profile-shell">
              <div className="employee-avatar large">
                <span>{me?.name?.slice(0, 1) ?? 'E'}</span>
              </div>
              <div>
                <div className="eyebrow">Employee Dashboard</div>
                <h2 className="text-balance">Welcome, {me?.name ?? 'Employee'}</h2>
                <p className="helper-copy">{me?.jobPosition} · {me?.department}</p>
                <p className="helper-copy">{me?.email}</p>
              </div>
            </div>
          </section>

          <section className="dashboard-hero card-surface">
            <div>
              <div className="eyebrow">Today&apos;s Attendance</div>
              <div className="inline-status">
                <span className={`status-pill ${status}`}>{statusText}</span>
              </div>
            </div>

            <div className="form-grid">
              <div>
                <p className="helper-copy"><strong>Check In:</strong> {formatTime(attendance.checkIn)}</p>
              </div>
              <div>
                <p className="helper-copy"><strong>Check Out:</strong> {formatTime(attendance.checkOut)}</p>
              </div>
            </div>

            <div className="toolbar-row">
              {!attendance.checkIn ? (
                <button className="primary-button check-button" type="button" onClick={handleCheckIn}>
                  Check In
                </button>
              ) : !attendance.checkOut ? (
                <button className="primary-button check-button" type="button" onClick={handleCheckOut}>
                  Check Out
                </button>
              ) : (
                <button className="secondary-button check-button" type="button" disabled>
                  Already checked out today
                </button>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
