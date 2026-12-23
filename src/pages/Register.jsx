import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Lock, Mail, User, UserPlus, X } from 'lucide-react';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../lib/icons.js';
import AuthShell from '../components/AuthShell.jsx';
import { LoadingBlock, Spinner } from '../components/Ui.jsx';

const EMPTY = {
  fullName: '', email: '', password: '', confirmPassword: '', curriculumId: '', qualificationId: '', subjects: [], securityQuestion: '', securityAnswer: '',
};

export default function Register() {
  usePageTitle('Create your account');
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: meta, loading: metaLoading } = useApi('/meta');
  const { data: subjectsData } = useApi('/subjects');
  const { data: site } = useApi('/site-settings');
  const [form, setForm] = useState(EMPTY);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const curricula = meta?.curricula || [];
  const questions = meta?.securityQuestions || [];
  const subjects = subjectsData?.subjects || [];
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const curriculum = useMemo(() => curricula.find((c) => String(c.id) === String(form.curriculumId)), [curricula, form.curriculumId]);
  const rules = useMemo(
    () => [
      { ok: form.password.length >= 8, label: 'At least 8 characters' },
      { ok: /[A-Za-z]/.test(form.password), label: 'Contains a letter' },
      { ok: /\d/.test(form.password), label: 'Contains a number' },
    ],
    [form.password]
  );

  if (user && !submitting) return <Navigate to="/dashboard" replace />;

  if (site && site.allowRegistrations === false) {
    return (
      <AuthShell title="Registrations are paused" subtitle="New student accounts are temporarily closed.">
        <div className="alert alert-warning">
          <AlertCircle size={18} />
          <span>We are not accepting new registrations right now. If you already have an account, you can still sign in.</span>
        </div>
        <Link to="/login" className="btn btn-primary btn-block mt-2">
          Go to sign in
        </Link>
      </AuthShell>
    );
  }

  const validate = () => {
    const errs = [];
    if (form.fullName.trim().length < 2) errs.push('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.push('Please enter a valid email address.');
    if (!rules.every((r) => r.ok)) errs.push('Your password must be at least 8 characters and include a letter and a number.');
    if (form.password !== form.confirmPassword) errs.push('The two passwords do not match.');
    if (!form.curriculumId) errs.push('Please choose your curriculum.');
    if (!form.qualificationId) errs.push('Please choose your qualification.');
    if (form.subjects.length === 0) errs.push('Please select at least one subject.');
    if (!form.securityQuestion) errs.push('Please choose a security question.');
    if (form.securityAnswer.trim().length < 2) errs.push('Please provide a security answer (at least 2 characters).');
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length) {
      document.getElementById('register-errors')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        curriculumId: Number(form.curriculumId),
        qualificationId: Number(form.qualificationId),
        subjects: form.subjects,
        securityQuestion: form.securityQuestion,
        securityAnswer: form.securityAnswer.trim(),
      });
      toast.success('Welcome to SE-INTELLECT! Your account is ready.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const list = err.data?.errors?.length ? err.data.errors : [err.message || 'We could not create your account.'];
      setErrors(list);
      setSubmitting(false);
      document.getElementById('register-errors')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (metaLoading && !meta) {
    return (
      <div className="page">
        <LoadingBlock label="Preparing registration…" />
      </div>
    );
  }

  return (
    <AuthShell
      wide
      title="Create your free account"
      subtitle="It takes about a minute. You can change your curriculum and subjects later in your profile."
      asideTitle="Your whole revision life, organised around your curriculum."
      asideText="Tell us what you study and SE-INTELLECT arranges every note, question, paper and resource around it."
      points={['Choose Cambridge International or UNEB', 'Pick your qualification and subjects', 'Progress, saved notes and results in one dashboard']}
      footer={
        <p>
          Already have an account? <Link to="/login" className="strong">Sign in</Link>
        </p>
      }
    >
      <form className="stack" style={{ '--gap': '22px' }} onSubmit={submit} noValidate>
        {errors.length > 0 && (
          <div id="register-errors" className="alert alert-error" role="alert">
            <AlertCircle size={17} />
            <div>
              <strong>Please fix the following:</strong>
              <ul style={{ marginTop: 4, paddingLeft: 18, listStyle: 'disc' }}>
                {errors.map((er) => (
                  <li key={er}>{er}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 1. Details */}
        <section className="reg-section">
          <h2 className="reg-title">
            <span className="reg-num">1</span> Your details
          </h2>
          <div className="form-grid">
            <div className="field span-2">
              <label className="label" htmlFor="reg-name">
                Full name
              </label>
              <div className="input-wrap">
                <User size={17} className="input-icon" />
                <input id="reg-name" className="input" value={form.fullName} onChange={(e) => update({ fullName: e.target.value })} placeholder="e.g. Amina Nakato" autoComplete="name" required />
              </div>
            </div>
            <div className="field span-2">
              <label className="label" htmlFor="reg-email">
                Email address
              </label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" />
                <input id="reg-email" className="input" type="email" value={form.email} onChange={(e) => update({ email: e.target.value })} placeholder="you@example.com" autoComplete="email" required />
              </div>
              <span className="hint">You will use this email to sign in and to recover your password.</span>
            </div>
            <div className="field">
              <label className="label" htmlFor="reg-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="reg-password"
                  className="input has-action"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => update({ password: e.target.value })}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />
                <button type="button" className="input-action" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <div className="pw-rules">
                {rules.map((r) => (
                  <span key={r.label} className={r.ok ? 'ok' : ''}>
                    {r.ok ? <Check size={13} /> : <X size={13} />} {r.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="field">
              <label className="label" htmlFor="reg-confirm">
                Confirm password
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="reg-confirm"
                  className={`input${form.confirmPassword && form.confirmPassword !== form.password ? ' has-error' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => update({ confirmPassword: e.target.value })}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                />
              </div>
              {form.confirmPassword && form.confirmPassword !== form.password && <span className="error-text">Passwords do not match yet.</span>}
            </div>
          </div>
        </section>

        {/* 2. Curriculum */}
        <section className="reg-section">
          <h2 className="reg-title">
            <span className="reg-num">2</span> Your curriculum &amp; qualification
          </h2>
          <div className="choice-grid">
            {curricula.map((c) => {
              const active = String(form.curriculumId) === String(c.id);
              return (
                <button
                  key={c.code}
                  type="button"
                  className={`choice-card${active ? ' active' : ''}`}
                  onClick={() => update({ curriculumId: String(c.id), qualificationId: '' })}
                  aria-pressed={active}
                >
                  <span className="choice-radio">{active && <Check size={13} />}</span>
                  <span className="grow">
                    <span className="choice-title">{c.name}</span>
                    <span className="choice-sub">{c.qualifications.map((qq) => qq.name).join(' · ')}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {curriculum && (
            <div className="field mt-2">
              <span className="label">Qualification</span>
              <div className="row wrap" style={{ '--gap': '8px' }}>
                {curriculum.qualifications.map((qq) => {
                  const active = String(form.qualificationId) === String(qq.id);
                  return (
                    <button
                      key={qq.code}
                      type="button"
                      className={`chip${active ? ' active' : ''}`}
                      onClick={() => update({ qualificationId: String(qq.id) })}
                      aria-pressed={active}
                    >
                      {qq.name}
                    </button>
                  );
                })}
              </div>
              <span className="hint">Choose the qualification you are preparing for. You can change this later.</span>
            </div>
          )}
        </section>

        {/* 3. Subjects */}
        <section className="reg-section">
          <div className="row between wrap">
            <h2 className="reg-title" style={{ marginBottom: 0 }}>
              <span className="reg-num">3</span> Your subjects
            </h2>
            <span className="badge badge-soft">{form.subjects.length} selected</span>
          </div>
          <p className="hint">Select every subject you are studying. You can add or remove subjects at any time.</p>
          <div className="subject-pick-grid">
            {subjects.map((s) => {
              const active = form.subjects.includes(s.slug);
              return (
                <button
                  key={s.slug}
                  type="button"
                  className={`subject-pick${active ? ' active' : ''}`}
                  style={{ '--sc': s.color }}
                  onClick={() => update({ subjects: active ? form.subjects.filter((x) => x !== s.slug) : [...form.subjects, s.slug] })}
                  aria-pressed={active}
                  aria-label={`${active ? 'Remove' : 'Add'} ${s.name}`}
                >
                  <span className="subject-icon subject-icon-sm">
                    <Icon name={s.icon} size={18} />
                  </span>
                  <span className="grow">{s.name}</span>
                  <span className="pick-check">{active ? <Check size={13} /> : null}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Recovery */}
        <section className="reg-section">
          <h2 className="reg-title">
            <span className="reg-num">4</span> Account recovery
          </h2>
          <div className="form-grid">
            <div className="field span-2">
              <label className="label" htmlFor="reg-question">
                Security question
              </label>
              <select id="reg-question" className="select" value={form.securityQuestion} onChange={(e) => update({ securityQuestion: e.target.value })} required>
                <option value="">Choose a question…</option>
                {questions.map((qq) => (
                  <option key={qq} value={qq}>
                    {qq}
                  </option>
                ))}
              </select>
              <span className="hint">If you forget your password, we will ask you this question to reset it.</span>
            </div>
            <div className="field span-2">
              <label className="label" htmlFor="reg-answer">
                Your answer
              </label>
              <input id="reg-answer" className="input" value={form.securityAnswer} onChange={(e) => update({ securityAnswer: e.target.value })} placeholder="Type an answer you will remember" autoComplete="off" required />
              <span className="hint">Answers are not case-sensitive.</span>
            </div>
          </div>
        </section>

        <div className="stack" style={{ '--gap': '10px' }}>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? <Spinner /> : <UserPlus size={18} />} {submitting ? 'Creating your account…' : 'Create my free account'}
          </button>
          <p className="hint text-center">
            By creating an account you agree to use SE-INTELLECT respectfully and to keep your login details private.
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
