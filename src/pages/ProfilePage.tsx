import { useEffect, useState } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Employee } from '../types';
import './Dashboard.css';

type TabType = 'personal' | 'professional' | 'private' | 'documents';

export default function ProfilePage() {
  const { employeeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('personal');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await supabase.from('employees').select('*').eq('id', employeeId ?? '').single();
        setEmployee(data ?? null);
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, [employeeId]);

  const isViewOnly = Boolean((location.state as { isViewOnly?: boolean } | null)?.isViewOnly);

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
            <p>Loading profile...</p>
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
          <div className="dashboard-tabs" aria-label="Profile tabs">
            <button
              type="button"
              className={`dashboard-tab ${activeTab === 'personal' ? 'active' : ''}`}
              onClick={() => setActiveTab('personal')}
            >
              Personal
            </button>
            <button
              type="button"
              className={`dashboard-tab ${activeTab === 'professional' ? 'active' : ''}`}
              onClick={() => setActiveTab('professional')}
            >
              Professional
            </button>
            <button
              type="button"
              className={`dashboard-tab ${activeTab === 'private' ? 'active' : ''}`}
              onClick={() => setActiveTab('private')}
            >
              Private Info
            </button>
            <button
              type="button"
              className={`dashboard-tab ${activeTab === 'documents' ? 'active' : ''}`}
              onClick={() => setActiveTab('documents')}
            >
              Documents
            </button>
          </div>
          {!isViewOnly && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate('/dashboard')}
              style={{ height: '40px', padding: '0 12px' }}
            >
              Back
            </button>
          )}
        </header>

        <main className="dashboard-main">
          {/* Header Section */}
          <section className="card-surface" style={{ padding: '28px' }}>
            <div className="profile-shell">
              <div className="employee-avatar large">
                {employee?.profile_picture_url ? (
                  <img src={employee.profile_picture_url} alt={employee.first_name} />
                ) : (
                  <span>{employee?.first_name?.slice(0, 1) ?? 'E'}</span>
                )}
              </div>
              <div>
                <h1 style={{ margin: '0 0 8px 0' }}>{employee ? `${employee.first_name} ${employee.last_name}` : 'Employee'}</h1>
                <p style={{ margin: '0 0 4px 0', color: 'var(--ink-700)' }}>{employee?.job_position || 'Job Position'}</p>
                <p style={{ margin: '0 0 4px 0', color: 'var(--ink-700)' }}>{employee?.email}</p>
                <p style={{ margin: '0', color: 'var(--ink-700)' }}>ID: {employee?.login_id}</p>
              </div>
            </div>
          </section>

          {/* Tab Content */}
          {activeTab === 'personal' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Personal Information</h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Full Name
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {employee?.first_name} {employee?.last_name}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Email
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {employee?.email}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Phone
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {employee?.phone || 'Not provided'}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Date of Joining
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {new Date(employee?.date_of_joining || '').toLocaleDateString()}
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'professional' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Professional Information</h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Job Position
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {employee?.job_position || 'Not specified'}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Department
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    {employee?.department || 'Not specified'}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Employment Status
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)', textTransform: 'capitalize' }}>
                    {employee?.status}
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'private' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Private Information</h2>
              <p style={{ color: 'var(--ink-700)', marginBottom: '16px' }}>Personal and banking details</p>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Bank Account Number
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    Not configured
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    Bank Name
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    Not configured
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--ink-700)', marginBottom: '6px' }}>
                    IFSC Code
                  </label>
                  <div style={{ padding: '12px', background: '#f9fcff', borderRadius: '10px', borderLeft: '3px solid var(--accent)' }}>
                    Not configured
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'documents' && (
            <section className="card-surface" style={{ padding: '28px' }}>
              <h2 style={{ marginTop: '0' }}>Documents</h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ padding: '16px', background: '#f9fcff', borderRadius: '14px', borderLeft: '3px solid var(--accent)', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 8px 0', fontWeight: '700', color: 'var(--deep)' }}>Resume</p>
                  <button
                    type="button"
                    className="secondary-button"
                    style={{ height: '36px', padding: '0 12px', fontSize: '0.85rem' }}
                    disabled
                  >
                    Upload
                  </button>
                </div>
                <div style={{ padding: '16px', background: '#f9fcff', borderRadius: '14px', borderLeft: '3px solid var(--accent)', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 8px 0', fontWeight: '700', color: 'var(--deep)' }}>Certificates</p>
                  <button
                    type="button"
                    className="secondary-button"
                    style={{ height: '36px', padding: '0 12px', fontSize: '0.85rem' }}
                    disabled
                  >
                    Upload
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
