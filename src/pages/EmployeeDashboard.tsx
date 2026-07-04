import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession, signOut } from '../lib/demoAuth';
import {
  applyLeave,
  checkIn,
  checkOut,
  findEmployeeByEmail,
  formatDate,
  formatTime,
  todayRecord,
  updateEmployee,
  useDemoStore,
  type LeaveType,
} from '../lib/demoStore';
import LeaveCalendar from '../components/hrms/LeaveCalendar';
import AttendanceTable from '../components/hrms/AttendanceTable';
import PayrollCard from '../components/hrms/PayrollCard';
import './Dashboard.css';

type Tab = 'overview' | 'profile' | 'attendance' | 'leave' | 'payroll';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'profile', label: 'My Profile' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'leave', label: 'Leave' },
  { id: 'payroll', label: 'Payroll' },
];

const leaveStatusClass: Record<string, string> = {
  Approved: 'ok',
  Pending: 'warn',
  Rejected: 'bad',
};

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const me = getSession();
  const store = useDemoStore();
  const [tab, setTab] = useState<Tab>('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  const employee = findEmployeeByEmail(store, me?.email) ?? store.employees[0];
  const myAttendance = store.attendance.filter((a) => a.employeeId === employee.id);
  const myLeaves = store.leaves.filter((l) => l.employeeId === employee.id);
  const today = todayRecord(store, employee.id);

  // profile edit (limited fields)
  const [editingProfile, setEditingProfile] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // leave form
  const [leaveType, setLeaveType] = useState<LeaveType>('Paid');
  const [leaveFrom, setLeaveFrom] = useState('');
  const [leaveTo, setLeaveTo] = useState('');
  const [leaveRemarks, setLeaveRemarks] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  const startEditProfile = () => {
    setPhone(employee.phone);
    setAddress(employee.address);
    setEditingProfile(true);
  };

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateEmployee(employee.id, { phone, address });
    setEditingProfile(false);
    setMessage('Profile updated.');
  };

  const submitLeave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!leaveFrom || !leaveTo || leaveTo < leaveFrom) {
      setMessage('Please choose a valid date range.');
      return;
    }
    applyLeave(employee.id, leaveType, leaveFrom, leaveTo, leaveRemarks);
    setLeaveFrom('');
    setLeaveTo('');
    setLeaveRemarks('');
    setMessage('Leave request submitted. Status: Pending.');
  };

  const status: 'green' | 'yellow' | 'red' = !today?.checkIn
    ? 'yellow'
    : today.checkOut
      ? 'red'
      : 'green';

  const statusText = !today?.checkIn
    ? 'Not checked in yet'
    : today.checkOut
      ? `Checked out at ${formatTime(today.checkOut)}`
      : `Checked in at ${formatTime(today.checkIn)}`;

  const recentActivity = [
    ...myLeaves.slice(0, 3).map((l) => ({
      id: l.id,
      text: `${l.type} leave (${formatDate(l.from)} – ${formatDate(l.to)})`,
      badge: l.status,
      badgeClass: leaveStatusClass[l.status],
    })),
    ...(today?.checkIn
      ? [
          {
            id: 'today-att',
            text: `Checked in today at ${formatTime(today.checkIn)}`,
            badge: 'Attendance',
            badgeClass: 'info',
          },
        ]
      : []),
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-topbar">
          <Link to="/" className="dashboard-brand">
            <span className="brand-mark">H</span>
            <span>HRMS</span>
          </Link>

          <nav className="dashboard-tabs" aria-label="Employee dashboard sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`dashboard-tab ${tab === t.id ? 'active' : ''}`}
                type="button"
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="dashboard-avatar-area">
            <button
              className="avatar-button"
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open profile menu"
            >
              <span className={`avatar-dot ${status}`} aria-hidden="true" />
              <span className="avatar-initial">{employee.name.slice(0, 1)}</span>
            </button>
            {menuOpen && (
              <div className="avatar-menu">
                <button type="button" onClick={() => { setTab('profile'); setMenuOpen(false); }}>
                  My Profile
                </button>
                <button type="button" onClick={handleLogout}>Log Out</button>
              </div>
            )}
          </div>
        </header>

        <main className="dashboard-main">
          {message && (
            <div className="dashboard-message success" role="status">
              <strong>{message}</strong>
              <button type="button" className="dismiss-button" onClick={() => setMessage(null)} aria-label="Dismiss">
                ✕
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <>
              <section className="dashboard-hero card-surface">
                <div className="profile-shell">
                  <div className="employee-avatar large">
                    <span>{employee.name.slice(0, 1)}</span>
                  </div>
                  <div>
                    <div className="eyebrow">Employee Dashboard</div>
                    <h2 className="text-balance">Welcome, {employee.name}</h2>
                    <p className="helper-copy">
                      {employee.jobPosition} · {employee.department} · {employee.employeeCode}
                    </p>
                    <div className="inline-status" style={{ marginTop: 10 }}>
                      <span className={`status-pill ${status}`}>{statusText}</span>
                      {!today?.checkIn ? (
                        <button className="primary-button" type="button" onClick={() => checkIn(employee.id)}>
                          Check In
                        </button>
                      ) : !today.checkOut ? (
                        <button className="primary-button" type="button" onClick={() => checkOut(employee.id)}>
                          Check Out
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>

              <section className="quick-grid">
                <button type="button" className="quick-card card-surface" onClick={() => setTab('profile')}>
                  <span className="quick-icon" aria-hidden="true">☰</span>
                  <strong>My Profile</strong>
                  <span className="helper-copy">Personal, job &amp; documents</span>
                </button>
                <button type="button" className="quick-card card-surface" onClick={() => setTab('attendance')}>
                  <span className="quick-icon" aria-hidden="true">◔</span>
                  <strong>Attendance</strong>
                  <span className="helper-copy">Daily &amp; weekly view</span>
                </button>
                <button type="button" className="quick-card card-surface" onClick={() => setTab('leave')}>
                  <span className="quick-icon" aria-hidden="true">✈</span>
                  <strong>Leave Requests</strong>
                  <span className="helper-copy">Apply &amp; track status</span>
                </button>
                <button type="button" className="quick-card card-surface" onClick={() => setTab('payroll')}>
                  <span className="quick-icon" aria-hidden="true">₹</span>
                  <strong>Payroll</strong>
                  <span className="helper-copy">Salary structure</span>
                </button>
                <button type="button" className="quick-card card-surface danger" onClick={handleLogout}>
                  <span className="quick-icon" aria-hidden="true">⏻</span>
                  <strong>Logout</strong>
                  <span className="helper-copy">End demo session</span>
                </button>
              </section>

              <section className="dashboard-hero card-surface">
                <div>
                  <div className="eyebrow">Recent Activity &amp; Alerts</div>
                  {recentActivity.length === 0 ? (
                    <p className="helper-copy">No recent activity yet.</p>
                  ) : (
                    <ul className="activity-list">
                      {recentActivity.map((item) => (
                        <li key={item.id}>
                          <span>{item.text}</span>
                          <span className={`badge ${item.badgeClass}`}>{item.badge}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </>
          )}

          {tab === 'profile' && (
            <section className="dashboard-hero card-surface">
              <div className="profile-shell">
                <div className="employee-avatar large">
                  <span>{employee.name.slice(0, 1)}</span>
                </div>
                <div>
                  <div className="eyebrow">My Profile</div>
                  <h2>{employee.name}</h2>
                  <p className="helper-copy">{employee.jobPosition} · {employee.department}</p>
                </div>
              </div>

              {!editingProfile ? (
                <>
                  <div className="detail-grid">
                    <div><span className="detail-label">Employee Code</span><strong>{employee.employeeCode}</strong></div>
                    <div><span className="detail-label">Email</span><strong>{employee.email}</strong></div>
                    <div><span className="detail-label">Phone</span><strong>{employee.phone || '—'}</strong></div>
                    <div><span className="detail-label">Address</span><strong>{employee.address || '—'}</strong></div>
                    <div><span className="detail-label">Department</span><strong>{employee.department}</strong></div>
                    <div><span className="detail-label">Job Position</span><strong>{employee.jobPosition}</strong></div>
                    <div><span className="detail-label">Join Date</span><strong>{formatDate(employee.joinDate)}</strong></div>
                  </div>

                  <div>
                    <div className="eyebrow">Documents</div>
                    {employee.documents.length === 0 ? (
                      <p className="helper-copy">No documents uploaded.</p>
                    ) : (
                      <ul className="doc-list">
                        {employee.documents.map((doc) => (
                          <li key={doc.name}>
                            <span>{doc.name}</span>
                            <span className="badge info">{doc.type}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="toolbar-row">
                    <p className="helper-copy">You can edit your phone number and address.</p>
                    <button className="secondary-button" type="button" onClick={startEditProfile}>
                      Edit Contact Info
                    </button>
                  </div>
                </>
              ) : (
                <form className="form-stack" onSubmit={saveProfile}>
                  <label className="field">
                    <span>Phone</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
                  </label>
                  <label className="field">
                    <span>Address</span>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" />
                  </label>
                  <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={() => setEditingProfile(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="primary-button">Save Changes</button>
                  </div>
                </form>
              )}
            </section>
          )}

          {tab === 'attendance' && (
            <>
              <section className="dashboard-hero card-surface">
                <div>
                  <div className="eyebrow">Today</div>
                  <div className="inline-status">
                    <span className={`status-pill ${status}`}>{statusText}</span>
                    {!today?.checkIn ? (
                      <button className="primary-button" type="button" onClick={() => checkIn(employee.id)}>
                        Check In
                      </button>
                    ) : !today.checkOut ? (
                      <button className="primary-button" type="button" onClick={() => checkOut(employee.id)}>
                        Check Out
                      </button>
                    ) : (
                      <button className="secondary-button" type="button" disabled>
                        Done for today
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <section className="dashboard-hero card-surface">
                <div>
                  <div className="eyebrow">My Attendance (Recent)</div>
                  <AttendanceTable records={myAttendance} limit={10} />
                </div>
              </section>
            </>
          )}

          {tab === 'leave' && (
            <>
              <section className="dashboard-hero card-surface">
                <div>
                  <div className="eyebrow">Apply for Leave</div>
                  <form className="form-stack" onSubmit={submitLeave}>
                    <div className="form-grid three">
                      <label className="field">
                        <span>Leave Type</span>
                        <select value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)}>
                          <option value="Paid">Paid</option>
                          <option value="Sick">Sick</option>
                          <option value="Unpaid">Unpaid</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>From</span>
                        <input type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} required />
                      </label>
                      <label className="field">
                        <span>To</span>
                        <input type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} required />
                      </label>
                    </div>
                    <label className="field">
                      <span>Remarks</span>
                      <input
                        value={leaveRemarks}
                        onChange={(e) => setLeaveRemarks(e.target.value)}
                        placeholder="Reason for leave"
                      />
                    </label>
                    <div className="modal-actions">
                      <button type="submit" className="primary-button">Submit Request</button>
                    </div>
                  </form>
                </div>
              </section>

              <div className="two-col">
                <section className="dashboard-hero card-surface">
                  <div>
                    <div className="eyebrow">My Leave Requests</div>
                    {myLeaves.length === 0 ? (
                      <p className="helper-copy">No leave requests yet.</p>
                    ) : (
                      <ul className="activity-list">
                        {myLeaves.map((l) => (
                          <li key={l.id}>
                            <div>
                              <strong>{l.type}</strong>{' '}
                              <span className="helper-copy">
                                {formatDate(l.from)} – {formatDate(l.to)}
                              </span>
                              {l.remarks && <div className="helper-copy">“{l.remarks}”</div>}
                              {l.adminComment && (
                                <div className="helper-copy admin-comment">HR: {l.adminComment}</div>
                              )}
                            </div>
                            <span className={`badge ${leaveStatusClass[l.status]}`}>{l.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>

                <section className="dashboard-hero card-surface">
                  <div>
                    <div className="eyebrow">Monthly Calendar</div>
                    <LeaveCalendar attendance={myAttendance} leaves={myLeaves} />
                  </div>
                </section>
              </div>
            </>
          )}

          {tab === 'payroll' && (
            <section className="dashboard-hero card-surface">
              <div>
                <div className="eyebrow">My Payroll (Read-only)</div>
                <h2>Salary Structure</h2>
                <p className="helper-copy">
                  Contact HR for any corrections. Payroll is managed by the admin team.
                </p>
              </div>
              <PayrollCard salary={employee.salary} />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
