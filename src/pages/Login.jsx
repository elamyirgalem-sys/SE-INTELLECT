import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../lib/hooks.js';
import AuthShell from '../components/AuthShell.jsx';
import { LoadingBlock, Spinner } from '../components/Ui.jsx';

export default function Login() {
  usePageTitle('Login');
  const { user, loading, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // While the saved session is being verified, avoid flashing the login form to
  // someone who already has a valid session — take them straight to their dashboard.
  if (loading) return <LoadingBlock label="Checking your session…" />;
  if (user && !submitting) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password, remember);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'We could not sign you in.');
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your revision, practice and progress."
      points={[
        'Pick up exactly where you left off',
        'Track completed topics and scores over time',
        'Save notes and bookmark questions',
      ]}
      footer={
        <p>
          New to SE-INTELLECT? <Link to="/register" className="strong">Create a free account</Link>
        </p>
      }
    >
      <form className="stack" style={{ '--gap': '16px' }} onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="login-email">
            Email address
          </label>
          <div className="input-wrap">
            <Mail size={17} className="input-icon" />
            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div className="field">
          <div className="row between">
            <label className="label" htmlFor="login-password">
              Password
            </label>
            <Link to="/forgot-password" className="tiny strong">
              Forgot password?
            </Link>
          </div>
          <div className="input-wrap">
            <Lock size={17} className="input-icon" />
            <input
              id="login-password"
              className={`input has-action${showPw ? '' : ''}`}
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <button type="button" className="input-action" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
              {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <label className="checkbox-row">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Remember me on this device for 30 days</span>
        </label>

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
          {submitting ? <Spinner /> : <LogIn size={18} />} {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}
