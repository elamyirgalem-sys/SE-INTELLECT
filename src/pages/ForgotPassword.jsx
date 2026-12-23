import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldQuestion } from 'lucide-react';
import { api } from '../lib/api.js';
import { usePageTitle } from '../lib/hooks.js';
import AuthShell from '../components/AuthShell.jsx';
import { Spinner } from '../components/Ui.jsx';

export default function ForgotPassword() {
  usePageTitle('Reset your password');
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const findQuestion = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post('/auth/forgot/question', { email: email.trim() });
      setQuestion(res.securityQuestion);
      setStep('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (answer.trim().length < 2) {
      setError('Please enter your security answer.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Your new password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (newPassword !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/auth/forgot/reset', { email: email.trim(), securityAnswer: answer.trim(), newPassword });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const points = ['Use your security question to reset your password', 'All other devices are signed out after a reset', 'Choose a new password you have not used before'];

  return (
    <AuthShell
      title={step === 'done' ? 'Password reset complete' : 'Reset your password'}
      subtitle={step === 'email' ? 'Enter your account email and we will show you your security question.' : step === 'reset' ? 'Answer your security question and choose a new password.' : 'You can now sign in with your new password.'}
      points={points}
      footer={
        <p>
          <Link to="/login" className="strong row" style={{ display: 'inline-flex', gap: 6 }}>
            <ArrowLeft size={15} /> Back to sign in
          </Link>
        </p>
      }
    >
      {step === 'email' && (
        <form className="stack" style={{ '--gap': '16px' }} onSubmit={findQuestion} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} /> <span>{error}</span>
            </div>
          )}
          <div className="field">
            <label className="label" htmlFor="fp-email">
              Email address
            </label>
            <div className="input-wrap">
              <Mail size={17} className="input-icon" />
              <input id="fp-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
            {busy ? <Spinner /> : <ShieldQuestion size={18} />} {busy ? 'Checking…' : 'Find my security question'}
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form className="stack" style={{ '--gap': '16px' }} onSubmit={resetPassword} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} /> <span>{error}</span>
            </div>
          )}
          <div className="alert alert-info">
            <ShieldQuestion size={18} />
            <div>
              <span className="tiny strong" style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.75 }}>
                Security question for {email}
              </span>
              <strong>{question}</strong>
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="fp-answer">
              Your answer
            </label>
            <input id="fp-answer" className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your security answer" autoComplete="off" required />
          </div>
          <div className="field">
            <label className="label" htmlFor="fp-new">
              New password
            </label>
            <div className="input-wrap">
              <Lock size={17} className="input-icon" />
              <input
                id="fp-new"
                className="input has-action"
                type={showPw ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters, letter and number"
                autoComplete="new-password"
                required
              />
              <button type="button" className="input-action" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="fp-confirm">
              Confirm new password
            </label>
            <div className="input-wrap">
              <Lock size={17} className="input-icon" />
              <input
                id="fp-confirm"
                className={`input${confirm && confirm !== newPassword ? ' has-error' : ''}`}
                type={showPw ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>
          <div className="row wrap" style={{ '--gap': '10px' }}>
            <button type="submit" className="btn btn-primary btn-lg grow" disabled={busy}>
              {busy ? <Spinner /> : <KeyRound size={18} />} {busy ? 'Resetting…' : 'Reset password'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setStep('email');
                setError('');
              }}
              disabled={busy}
            >
              Use another email
            </button>
          </div>
        </form>
      )}

      {step === 'done' && (
        <div className="stack" style={{ '--gap': '16px' }}>
          <div className="alert">
            <CheckCircle2 size={18} />
            <span>Your password has been reset. For your security, all other sessions have been signed out.</span>
          </div>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => navigate('/login', { replace: true })}>
            Sign in with your new password
          </button>
        </div>
      )}
    </AuthShell>
  );
}
