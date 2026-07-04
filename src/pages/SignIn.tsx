import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn } from '../lib/demoAuth';
import './Auth.css';

const SignIn = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const user = signIn(username, password);

    if (!user) {
      setError('Invalid credentials. Try admin/admin123 or employee/employee123.');
      return;
    }

    navigate(user.role === 'admin' ? '/admin' : '/employee');
  };

  const fillDemo = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-intro">
          <Link className="brand auth-brand" to="/">
            <span className="brand-badge">H</span>
            <span>HRMS</span>
          </Link>
          <h1>Welcome back to your <span>team&apos;s hub</span></h1>
          <p>Sign in with a demo account to access your dashboard.</p>
          <div className="demo-credentials">
            <p><strong>Demo accounts:</strong></p>
            <button type="button" className="demo-chip" onClick={() => fillDemo('admin', 'admin123')}>
              Admin — admin / admin123
            </button>
            <button type="button" className="demo-chip" onClick={() => fillDemo('employee', 'employee123')}>
              Employee — employee / employee123
            </button>
          </div>
        </section>

        <section className="auth-panel">
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="admin or employee"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="auth-button">
              Sign in
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default SignIn;
