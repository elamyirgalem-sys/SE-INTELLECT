import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, KeyRound, Save, ShieldCheck, User } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../lib/icons.js';
import { formatDate } from '../lib/format.js';
import { Spinner, Avatar } from '../components/Ui.jsx';

export default function Profile() {
  usePageTitle('My profile');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { data: meta } = useApi('/meta');
  const { data: subjectsData } = useApi('/subjects');

  const [form, setForm] = useState({ fullName: '', curriculumId: '', qualificationId: '', subjects: [], securityQuestion: '', securityAnswer: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      fullName: user.fullName || '',
      curriculumId: user.curriculumId ? String(user.curriculumId) : '',
      qualificationId: user.qualificationId ? String(user.qualificationId) : '',
      subjects: user.subjectSlugs || [],
      securityQuestion: '',
      securityAnswer: '',
    });
  }, [user]);

  const curricula = meta?.curricula || [];
  const questions = meta?.securityQuestions || [];
  const subjects = subjectsData?.subjects || [];
  const curriculum = useMemo(() => curricula.find((c) => String(c.id) === String(form.curriculumId)), [curricula, form.curriculumId]);
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  if (!user) return null;

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.curriculumId || !form.qualificationId) {
      setError('Please choose your curriculum and qualification.');
      return;
    }
    if (form.subjects.length === 0) {
      setError('Please keep at least one subject selected.');
      return;
    }
    if (form.securityQuestion && form.securityAnswer.trim().length < 2) {
      setError('Please provide an answer for your new security question, or leave the question unchanged.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        curriculumId: Number(form.curriculumId),
        qualificationId: Number(form.qualificationId),
        subjects: form.subjects,
      };
      if (form.securityQuestion) {
        payload.securityQuestion = form.securityQuestion;
        payload.securityAnswer = form.securityAnswer.trim();
      }
      const res = await api.patch('/profile', payload);
      setUser(res.user);
      update({ securityQuestion: '', securityAnswer: '' });
      toast.success('Your profile has been updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pw.currentPassword || !pw.newPassword) {
      setPwError('Please fill in your current and new password.');
      return;
    }
    if (pw.newPassword.length < 8 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) {
      setPwError('Your new password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (pw.newPassword !== pw.confirmPassword) {
      setPwError('The new passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      const res = await api.post('/profile/password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success(res.message || 'Password updated.');
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">Account</span>
          <h1>My profile</h1>
          <p className="lead">Keep your details, curriculum and subjects up to date so SE-INTELLECT stays organised around what you study.</p>
        </header>

        <div className="profile-grid">
          <form className="card card-pad-lg stack" style={{ '--gap': '20px' }} onSubmit={saveProfile} noValidate>
            <div>
              <h2 className="h-sm">Personal &amp; study details</h2>
              <p className="hint">Your email address is used to sign in and cannot be changed here.</p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} /> <span>{error}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="pf-name">
                  Full name
                </label>
                <input id="pf-name" className="input" value={form.fullName} onChange={(e) => update({ fullName: e.target.value })} required />
              </div>
              <div className="field">
                <label className="label" htmlFor="pf-email">
                  Email address
                </label>
                <input id="pf-email" className="input" value={user.email} disabled />
              </div>
              <div className="field">
                <label className="label" htmlFor="pf-curriculum">
                  Curriculum
                </label>
                <select id="pf-curriculum" className="select" value={form.curriculumId} onChange={(e) => update({ curriculumId: e.target.value, qualificationId: '' })}>
                  <option value="">Choose a curriculum…</option>
                  {curricula.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="pf-qualification">
                  Qualification
                </label>
                <select id="pf-qualification" className="select" value={form.qualificationId} onChange={(e) => update({ qualificationId: e.target.value })} disabled={!curriculum}>
                  <option value="">{curriculum ? 'Choose a qualification…' : 'Choose a curriculum first'}</option>
                  {(curriculum?.qualifications || []).map((qq) => (
                    <option key={qq.id} value={qq.id}>
                      {qq.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <div className="row between">
                <span className="label">Subjects</span>
                <span className="badge badge-soft">{form.subjects.length} selected</span>
              </div>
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
            </div>

            <div className="divider" />

            <div>
              <h3 className="h-sm">
                <ShieldCheck size={17} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                Security question
              </h3>
              <p className="hint">
                {user.hasSecurity ? 'A security question is set for password recovery. Enter a new question and answer below to change it.' : 'Set a security question so you can reset your password if you forget it.'}
              </p>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="pf-question">
                  New security question <span className="optional">optional</span>
                </label>
                <select id="pf-question" className="select" value={form.securityQuestion} onChange={(e) => update({ securityQuestion: e.target.value })}>
                  <option value="">Keep my current question</option>
                  {questions.map((qq) => (
                    <option key={qq} value={qq}>
                      {qq}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="pf-answer">
                  New answer
                </label>
                <input
                  id="pf-answer"
                  className="input"
                  value={form.securityAnswer}
                  onChange={(e) => update({ securityAnswer: e.target.value })}
                  placeholder="Only needed if changing the question"
                  disabled={!form.securityQuestion}
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="row between wrap">
              <span className="hint">Member since {formatDate(user.createdAt)}</span>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <Spinner /> : <Save size={16} />} {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>

          <aside className="stack" style={{ '--gap': '18px' }}>
            <div className="card card-pad">
              <div className="row" style={{ '--gap': '14px' }}>
                <Avatar name={user.fullName} size="lg" />
                <div className="grow">
                  <strong style={{ display: 'block', fontSize: '1.02rem' }}>{user.fullName}</strong>
                  <span className="muted small">{user.email}</span>
                  <div className="row wrap mt-1" style={{ '--gap': '6px' }}>
                    {user.studentCode && <span className="badge badge-soft">{user.studentCode}</span>}
                  </div>
                </div>
              </div>
              <div className="profile-facts">
                <div>
                  <span>Curriculum</span>
                  <strong>{user.curriculum?.name || 'Not set'}</strong>
                </div>
                <div>
                  <span>Qualification</span>
                  <strong>{user.qualification?.name || 'Not set'}</strong>
                </div>
                <div>
                  <span>Subjects</span>
                  <strong>{user.subjects?.length || 0}</strong>
                </div>
                <div>
                  <span>Last sign-in</span>
                  <strong>{user.lastLoginAt ? formatDate(user.lastLoginAt) : '—'}</strong>
                </div>
              </div>
            </div>

            <form className="card card-pad stack" style={{ '--gap': '14px' }} onSubmit={savePassword} noValidate>
              <div>
                <h3 className="h-sm">
                  <KeyRound size={17} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  Change password
                </h3>
                <p className="hint">Changing your password signs out your other devices.</p>
              </div>
              {pwError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={17} /> <span>{pwError}</span>
                </div>
              )}
              <div className="field">
                <label className="label" htmlFor="pw-current">
                  Current password
                </label>
                <input id="pw-current" className="input" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" />
              </div>
              <div className="field">
                <label className="label" htmlFor="pw-new">
                  New password
                </label>
                <input id="pw-new" className="input" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" placeholder="8+ characters, letter and number" />
              </div>
              <div className="field">
                <label className="label" htmlFor="pw-confirm">
                  Confirm new password
                </label>
                <input id="pw-confirm" className="input" type="password" value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} autoComplete="new-password" />
              </div>
              <button type="submit" className="btn btn-secondary btn-block" disabled={pwSaving}>
                {pwSaving ? <Spinner /> : <CheckCircle2 size={16} />} {pwSaving ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
