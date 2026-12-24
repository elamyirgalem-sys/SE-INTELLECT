import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePageTitle } from '../../lib/hooks.js';
import { LogoMark, Wordmark } from '../../components/Logo.jsx';
import { LoadingBlock, Spinner } from '../../components/Ui.jsx';

export default function AdminLogin() {
  usePageTitle('Administrator Portal');
  const { admin, loading, login } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingBlock label="Verifying administrator session…" />;
  if (admin && !busy) return <Navigate to="/admin/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password, remember);
      toast.success('Signed in to the Administrator Portal.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-top">
        <Link to="/" className="link-btn">
          <ArrowLeft size={15} /> Back to SE-INTELLECT
        </Link>
      </div>

      <div className="admin-login-card card">
        <div className="admin-login-brand">
          <LogoMark size={64} />
          <Wordmark size={64} className="admin-login-word" />
        </div>

        <div className="admin-login-title">
          <span className="admin-lock">
            <ShieldCheck size={18} /> Private access
          </span>
          <h1>Administrator Portal</h1>
          <p>Restricted area for authorised SE-INTELLECT administrators. Every sign-in attempt is recorded.</p>
        </div>

        <form className="stack" style={{ '--gap': '16px' }} onSubmit={submit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="field">
            <label className="label" htmlFor="admin-email">
              Administrator email
            </label>
            <div className="input-wrap">
              <Mail size={17} className="input-icon" />
              <input
                id="admin-email"
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@your-school.org"
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="admin-password">
              Password
            </label>
            <div className="input-wrap">
              <Lock size={17} className="input-icon" />
              <input
                id="admin-password"
                className="input has-action"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your administrator password"
                required
              />
              <button type="button" className="input-action" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <label className="checkbox-row">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Remember this session on this device for 30 days</span>
          </label>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
            {busy ? <Spinner /> : <ShieldCheck size={18} />} {busy ? 'Verifying access…' : 'Sign in securely'}
          </button>
        </form>

        <p className="admin-login-note">
          Students sign in through the main SE-INTELLECT site. Administrator accounts are created with the secure server command
          <code> npm run admin:create</code> or invited by an existing administrator. Passwords are never stored in application code.
        </p>
      </div>

      <p className="admin-login-foot">© {new Date().getFullYear()} SE-INTELLECT · Administrator Portal · All activity is audited.</p>
    </div>
  );
}
