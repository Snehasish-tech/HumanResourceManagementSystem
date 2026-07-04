import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession, signOut } from '../lib/demoAuth';
import './Dashboard.css';

type Status = 'green' | 'yellow' | 'red';

interface DemoEmployee {
  id: string;
  name: string;
  jobPosition: string;
  department: string;
  email: string;
  status: Status;
}

const INITIAL_EMPLOYEES: DemoEmployee[] = [
  { id: '1', name: 'Riya Das', jobPosition: 'Software Engineer', department: 'Engineering', email: 'riya@hrms.demo', status: 'green' },
  { id: '2', name: 'Amit Roy', jobPosition: 'Product Designer', department: 'Design', email: 'amit@hrms.demo', status: 'green' },
  { id: '3', name: 'Priya Sharma', jobPosition: 'QA Analyst', department: 'Engineering', email: 'priya@hrms.demo', status: 'yellow' },
  { id: '4', name: 'Rahul Ghosh', jobPosition: 'Sales Executive', department: 'Sales', email: 'rahul@hrms.demo', status: 'green' },
  { id: '5', name: 'Sneha Bose', jobPosition: 'HR Associate', department: 'Human Resources', email: 'sneha@hrms.demo', status: 'red' },
  { id: '6', name: 'Vikram Nair', jobPosition: 'DevOps Engineer', department: 'Engineering', email: 'vikram@hrms.demo', status: 'yellow' },
];

type EmployeeForm = {
  fullName: string;
  email: string;
  jobPosition: string;
  department: string;
};

const initialForm: EmployeeForm = { fullName: '', email: '', jobPosition: '', department: '' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const me = getSession();
  const [employees, setEmployees] = useState<DemoEmployee[]>(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState('');
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [employeeForm, setEmployeeForm] = useState(initialForm);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredEmployees = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return employees;
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(needle) ||
        e.department.toLowerCase().includes(needle) ||
        e.jobPosition.toLowerCase().includes(needle),
    );
  }, [employees, search]);

  const presentCount = employees.filter((e) => e.status === 'green').length;

  const handleCreateEmployee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newEmployee: DemoEmployee = {
      id: `${Date.now()}`,
      name: employeeForm.fullName,
      email: employeeForm.email,
      jobPosition: employeeForm.jobPosition || 'New Hire',
      department: employeeForm.department || 'General',
      status: 'yellow',
    };
    setEmployees((current) => [newEmployee, ...current]);
    setSuccessMessage(`Employee ${newEmployee.name} created (demo).`);
    setEmployeeForm(initialForm);
    setShowAddEmployee(false);
  };

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-topbar">
          <Link to="/" className="dashboard-brand">
            <span className="brand-mark">H</span>
            <span>HRMS</span>
          </Link>

          <nav className="dashboard-tabs" aria-label="Main dashboard tabs">
            <button className="dashboard-tab active" type="button">Employees</button>
            <button className="dashboard-tab" type="button" disabled>Attendance</button>
            <button className="dashboard-tab" type="button" disabled>Time Off</button>
          </nav>

          <div className="dashboard-avatar-area">
            <button
              className="avatar-button"
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Open profile menu"
            >
              <span className="avatar-dot green" aria-hidden="true" />
              <span className="avatar-initial">{me?.name?.slice(0, 1) ?? 'A'}</span>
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
            <div>
              <div className="eyebrow">Admin Dashboard</div>
              <h1 className="text-balance">Welcome, {me?.name ?? 'Admin'}</h1>
              <p>
                Manage your workforce from here. {employees.length} employees total,{' '}
                {presentCount} checked in today.
              </p>
            </div>

            <div className="toolbar-row">
              <label className="search-wrap">
                <span>Search</span>
                <input
                  type="search"
                  placeholder="Search by name, role, or department"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>

              <button className="new-button" type="button" onClick={() => setShowAddEmployee(true)}>
                NEW
              </button>
            </div>
          </section>

          {successMessage && (
            <div className="dashboard-message success">
              <strong>{successMessage}</strong>
            </div>
          )}

          <section className="employee-grid">
            {filteredEmployees.map((employee) => (
              <div key={employee.id} className="employee-card card-surface">
                <span
                  className={`status-chip ${employee.status}`}
                  aria-label={`Status: ${employee.status === 'green' ? 'Present' : employee.status === 'yellow' ? 'Not checked in' : 'Checked out'}`}
                >
                  •
                </span>
                <div className="employee-avatar">
                  <span>{employee.name.slice(0, 1)}</span>
                </div>
                <div className="employee-name">{employee.name}</div>
                <div className="employee-meta">{employee.jobPosition}</div>
                <div className="employee-meta">{employee.department}</div>
              </div>
            ))}
          </section>
        </main>
      </div>

      {showAddEmployee && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <form className="modal card-surface" onSubmit={handleCreateEmployee}>
            <div className="modal-head">
              <div>
                <div className="eyebrow">Add Employee</div>
                <h2>New employee (demo)</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setShowAddEmployee(false)} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="form-grid">
              <input
                placeholder="Full name"
                value={employeeForm.fullName}
                onChange={(event) => setEmployeeForm((c) => ({ ...c, fullName: event.target.value }))}
                required
              />
              <input
                placeholder="Work email"
                type="email"
                value={employeeForm.email}
                onChange={(event) => setEmployeeForm((c) => ({ ...c, email: event.target.value }))}
                required
              />
              <input
                placeholder="Job position"
                value={employeeForm.jobPosition}
                onChange={(event) => setEmployeeForm((c) => ({ ...c, jobPosition: event.target.value }))}
              />
              <input
                placeholder="Department"
                value={employeeForm.department}
                onChange={(event) => setEmployeeForm((c) => ({ ...c, department: event.target.value }))}
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setShowAddEmployee(false)}>
                Cancel
              </button>
              <button type="submit" className="primary-button">
                Create Employee
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
