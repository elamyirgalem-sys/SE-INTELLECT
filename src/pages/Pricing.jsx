import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Copy,
  CreditCard,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Library,
  Server,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { firstName, formatUGX } from '../lib/format.js';
import Modal from '../components/Modal.jsx';
import { Spinner } from '../components/Ui.jsx';

const PRESET_AMOUNTS = [2000, 5000, 10000, 20000, 50000];
const FALLBACK_NUMBER = '0701160820';

const METHODS = [
  { id: 'airtel', label: 'Airtel Mobile Money', icon: Smartphone, hint: 'Send from any Airtel line' },
  { id: 'mastercard', label: 'Debit / Credit Card (Mastercard)', icon: CreditCard, hint: 'Secure payment link by email' },
];

const FAQS = [
  {
    q: 'Is SE-INTELLECT really free?',
    a: 'Yes. There are no premium plans and no paywalls — every subject, revision note, practice paper, worksheet and exam question is free for every registered student. Donations are completely optional and never unlock extra content.',
  },
  {
    q: 'How do I donate with Airtel Mobile Money?',
    a: 'Dial *185# on your Airtel line, choose Send Money, enter 0701 160 820, enter the amount you wish to give and confirm with your Airtel Money PIN. You can also use the Donate button on this page to record your pledge and get a reference to quote.',
  },
  {
    q: 'Can I donate with a debit or credit card (Mastercard)?',
    a: 'Yes. Choose Debit / Credit Card (Mastercard) in the donation form and record your pledge. Our team will send a secure Mastercard payment link to the email address you provide, and card donations are received on the SE-INTELLECT line 0701 160 820. We never collect card numbers, PINs or one-time codes on this website.',
  },
  {
    q: 'Do I need an account to donate?',
    a: 'No. Anyone can donate. Signing in first simply fills in your name and email so you do not have to type them again.',
  },
  {
    q: 'Is a pledge the same as a payment?',
    a: 'A pledge records your intent to donate and gives you a reference such as SEI-D-0001. Your donation is complete once the money is received on 0701 160 820. Keep your reference — it helps us confirm your donation and thank you properly.',
  },
];

function prettyNumber(raw) {
  const value = String(raw || '').trim();
  const compact = value.replace(/[\s-]+/g, '');
  const match = compact.match(/^0(\d{3})(\d{3})(\d{3})$/);
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : value;
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

export default function Pricing() {
  usePageTitle('Donate');
  const { user } = useAuth();
  const { data: site } = useApi('/site-settings');
  const number = site?.donationNumber || FALLBACK_NUMBER;
  const display = prettyNumber(number);

  const [copied, setCopied] = useState('');

  const copyNumber = async (key) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? '' : c)), 2200);
    } catch {
      setCopied('');
    }
  };

  // ---------- Donation modal ----------
  const [donateOpen, setDonateOpen] = useState(false);
  const [method, setMethod] = useState('airtel');
  const [preset, setPreset] = useState(5000);
  const [custom, setCustom] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const selectedAmount = useCustom ? Number(custom) : preset;
  const amountValid = Number.isInteger(selectedAmount) && selectedAmount >= 500;

  const openDonate = (chosen) => {
    setMethod(chosen || 'airtel');
    setPreset(5000);
    setCustom('');
    setUseCustom(false);
    setForm({ name: user?.fullName || '', email: user?.email || '', note: '' });
    setError('');
    setReceipt(null);
    setDonateOpen(true);
  };

  const closeDonate = () => {
    if (submitting) return;
    setDonateOpen(false);
  };

  const submitDonation = async (e) => {
    e.preventDefault();
    if (!amountValid) {
      setError('Please enter a donation amount of at least UGX 500.');
      return;
    }
    if (form.name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!validateEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/donations', {
        name: form.name.trim(),
        email: form.email.trim(),
        amount: selectedAmount,
        method,
        note: form.note.trim(),
      });
      setReceipt(res);
    } catch (err) {
      setError(err.message || 'Your donation could not be recorded. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page donate-page">
      <div className="container">
        <header className="page-head text-center donate-hero" style={{ alignItems: 'center' }}>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>
            Donate
          </span>
          <h1>Free for every student. Supported by people like you.</h1>
          <p className="lead" style={{ margin: '0 auto' }}>
            There are no premium plans and no paywalls on SE-INTELLECT — every subject, revision note, practice paper and exam question stays
            free. If the platform helps you, you can support it with a donation to <strong className="donate-inline-number">{display}</strong>.
          </p>
          <div className="row wrap center donate-hero-actions" style={{ '--gap': '12px' }}>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => openDonate('airtel')}>
              <HeartHandshake size={18} /> Donate now
            </button>
            <a href="#donate-methods" className="btn btn-secondary btn-lg">
              See donation methods <ArrowRight size={17} />
            </a>
          </div>
          <p className="donate-hero-note">
            <BadgeCheck size={15} />
            <span>Airtel Mobile Money · Debit / Credit Card (Mastercard) · Always optional</span>
          </p>
        </header>

        <section id="donate-methods" className="donate-methods" aria-label="Donation methods">
          <article className="card donate-method">
            <div className="donate-method-head">
              <span className="donate-method-icon">
                <Smartphone size={24} />
              </span>
              <div>
                <span className="donate-method-tag">Mobile Money</span>
                <h2>Airtel Mobile Money</h2>
              </div>
            </div>
            <p>Give in seconds from any Airtel line in Uganda. Send your donation directly to the SE-INTELLECT number below.</p>

            <div className="donate-number">
              <div>
                <span className="donate-number-label">Send to</span>
                <strong className="donate-number-value">{display}</strong>
              </div>
              <button
                type="button"
                className={`btn btn-sm donate-copy${copied === 'airtel' ? ' is-copied' : ''}`}
                onClick={() => copyNumber('airtel')}
                aria-label="Copy the Airtel Mobile Money donation number"
              >
                {copied === 'airtel' ? <Check size={15} /> : <Copy size={15} />} {copied === 'airtel' ? 'Copied' : 'Copy number'}
              </button>
            </div>

            <ol className="donate-steps">
              <li>
                <span className="donate-step-num">1</span>
                <span>
                  Dial <strong>*185#</strong> on your Airtel line (or open the Airtel Money app).
                </span>
              </li>
              <li>
                <span className="donate-step-num">2</span>
                <span>
                  Choose <strong>Send Money</strong> and enter <strong>{display}</strong>.
                </span>
              </li>
              <li>
                <span className="donate-step-num">3</span>
                <span>Enter the amount you want to give and confirm with your Airtel Money PIN.</span>
              </li>
              <li>
                <span className="donate-step-num">4</span>
                <span>Use your SE-INTELLECT pledge reference as the reason so we can confirm your donation.</span>
              </li>
            </ol>

            <button type="button" className="btn btn-primary btn-block btn-lg donate-method-cta" onClick={() => openDonate('airtel')}>
              Donate with Airtel Money <ArrowRight size={17} />
            </button>
          </article>

          <article className="card donate-method">
            <div className="donate-method-head">
              <span className="donate-method-icon">
                <CreditCard size={24} />
              </span>
              <div>
                <span className="donate-method-tag">Card</span>
                <h2>
                  Debit / Credit Card <span className="donate-method-sub">(Mastercard)</span>
                </h2>
              </div>
            </div>
            <p>
              Prefer to give with your Mastercard? Record your pledge, choose your amount, and we will send you a secure Mastercard payment link.
              Card donations are received on the same SE-INTELLECT line below.
            </p>

            <div className="donate-number">
              <div>
                <span className="donate-number-label">Received on</span>
                <strong className="donate-number-value">{display}</strong>
              </div>
              <button
                type="button"
                className={`btn btn-sm donate-copy${copied === 'mastercard' ? ' is-copied' : ''}`}
                onClick={() => copyNumber('mastercard')}
                aria-label="Copy the Mastercard donation number"
              >
                {copied === 'mastercard' ? <Check size={15} /> : <Copy size={15} />} {copied === 'mastercard' ? 'Copied' : 'Copy number'}
              </button>
            </div>

            <ol className="donate-steps">
              <li>
                <span className="donate-step-num">1</span>
                <span>
                  Choose <strong>Donate with Mastercard</strong> and pick your amount.
                </span>
              </li>
              <li>
                <span className="donate-step-num">2</span>
                <span>Tell us your name and email so we can send your secure payment link.</span>
              </li>
              <li>
                <span className="donate-step-num">3</span>
                <span>
                  Complete the payment with your Mastercard — funds are received on <strong>{display}</strong>.
                </span>
              </li>
              <li>
                <span className="donate-step-num">4</span>
                <span>SE-INTELLECT never asks for your card number, PIN or OTP on this website.</span>
              </li>
            </ol>

            <button type="button" className="btn btn-primary btn-block btn-lg donate-method-cta" onClick={() => openDonate('mastercard')}>
              Donate with Mastercard <ArrowRight size={17} />
            </button>
          </article>
        </section>

        <section className="section-sm">
          <div className="section-head" style={{ marginBottom: 18 }}>
            <div>
              <span className="eyebrow">Why donate</span>
              <h2>Where your donation goes</h2>
            </div>
          </div>
          <div className="donate-uses">
            <div className="card donate-use">
              <span className="donate-use-icon">
                <Library size={20} />
              </span>
              <strong>Keeping everything free</strong>
              <p>No premium tier and no locked papers — every student gets the full library.</p>
            </div>
            <div className="card donate-use">
              <span className="donate-use-icon">
                <GraduationCap size={20} />
              </span>
              <strong>New papers and notes</strong>
              <p>Donations fund new original practice papers, mark schemes and revision notes.</p>
            </div>
            <div className="card donate-use">
              <span className="donate-use-icon">
                <Server size={20} />
              </span>
              <strong>Hosting and storage</strong>
              <p>They keep the site fast and the PDF library online for the next student.</p>
            </div>
          </div>
          <p className="donate-note">
            Donations are voluntary and do not unlock extra content — everything on SE-INTELLECT is already free. Please only give what you can
            comfortably spare.
          </p>
        </section>

        <section className="section-sm">
          <div className="section-head" style={{ marginBottom: 18 }}>
            <div>
              <span className="eyebrow">Questions</span>
              <h2>Donation FAQ</h2>
            </div>
          </div>
          <div className="faq-list">
            {FAQS.map((f) => (
              <details key={f.q} className="faq-item card">
                <summary>
                  <HelpCircle size={18} /> <span>{f.q}</span>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <Modal
        open={donateOpen}
        onClose={closeDonate}
        title={receipt ? 'Thank you for supporting SE-INTELLECT' : 'Donate to SE-INTELLECT'}
        subtitle={receipt ? null : 'Choose an amount and how you would like to give. It only takes a moment.'}
        size="sm"
        footer={
          receipt ? (
            <button type="button" className="btn btn-primary" onClick={() => setDonateOpen(false)}>
              Done
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-ghost" onClick={closeDonate} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" form="donate-form" className="btn btn-primary" disabled={submitting}>
                {submitting ? <Spinner /> : <HeartHandshake size={16} />}{' '}
                {submitting ? 'Recording…' : `Donate ${amountValid ? formatUGX(selectedAmount) : ''}`.trim()}
              </button>
            </>
          )
        }
      >
        {receipt ? (
          <div className="donate-done">
            <span className="donate-done-icon">
              <HeartHandshake size={30} />
            </span>
            <h4>Thank you, {firstName(receipt.donation.name)}.</h4>
            <p className="muted">Your donation pledge has been recorded. Complete it using the steps below.</p>

            <div className="donate-ref-row">
              <div>
                <span className="donate-number-label">Your reference</span>
                <code className="donate-ref">{receipt.donation.reference}</code>
              </div>
              <div className="row wrap" style={{ '--gap': '6px' }}>
                <span className="badge badge-soft">{formatUGX(receipt.donation.amount)}</span>
                <span className="badge badge-outline">{receipt.donation.methodLabel}</span>
              </div>
            </div>

            {receipt.donation.method === 'airtel' ? (
              <div className="donate-instructions">
                <p className="donate-instructions-title">
                  <Smartphone size={16} />
                  <span>
                    Send with Airtel Mobile Money to <strong>{prettyNumber(receipt.donationNumber)}</strong>
                  </span>
                </p>
                <ol className="donate-steps">
                  <li>
                    <span className="donate-step-num">1</span>
                    <span>
                      Dial <strong>*185#</strong> on your Airtel line.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">2</span>
                    <span>
                      Choose <strong>Send Money</strong> and enter <strong>{prettyNumber(receipt.donationNumber)}</strong>.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">3</span>
                    <span>
                      Enter <strong>{formatUGX(receipt.donation.amount)}</strong> and confirm with your Airtel Money PIN.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">4</span>
                    <span>
                      Quote <strong>{receipt.donation.reference}</strong> as the reason so we can confirm your donation.
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="donate-instructions">
                <p className="donate-instructions-title">
                  <CreditCard size={16} />
                  <span>
                    Pay with your Mastercard — received on <strong>{prettyNumber(receipt.donationNumber)}</strong>
                  </span>
                </p>
                <ol className="donate-steps">
                  <li>
                    <span className="donate-step-num">1</span>
                    <span>
                      Keep your reference <strong>{receipt.donation.reference}</strong> safe.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">2</span>
                    <span>
                      Our team will send a secure Mastercard payment link to <strong>{receipt.donation.email}</strong>.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">3</span>
                    <span>
                      Card donations are received on the SE-INTELLECT line <strong>{prettyNumber(receipt.donationNumber)}</strong>.
                    </span>
                  </li>
                  <li>
                    <span className="donate-step-num">4</span>
                    <span>SE-INTELLECT never asks for your card number, PIN or OTP on this website.</span>
                  </li>
                </ol>
              </div>
            )}

            <p className="hint">
              A pledge records your intent to donate — your donation is complete once the transfer is received. Keep your reference for
              confirmation.
            </p>
          </div>
        ) : (
          <form id="donate-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submitDonation} noValidate>
            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <div className="field">
              <span className="label">Donation amount (UGX)</span>
              <div className="donate-amounts" role="group" aria-label="Donation amount">
                {PRESET_AMOUNTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`donate-amount-chip${!useCustom && preset === value ? ' is-active' : ''}`}
                    aria-pressed={!useCustom && preset === value}
                    onClick={() => {
                      setPreset(value);
                      setUseCustom(false);
                    }}
                  >
                    {value.toLocaleString('en-US')}
                  </button>
                ))}
                <button
                  type="button"
                  className={`donate-amount-chip${useCustom ? ' is-active' : ''}`}
                  aria-pressed={useCustom}
                  onClick={() => setUseCustom(true)}
                >
                  Other
                </button>
              </div>
              {useCustom && (
                <div className="donate-custom">
                  <span>UGX</span>
                  <input
                    id="donate-custom-amount"
                    className="input"
                    type="number"
                    inputMode="numeric"
                    min="500"
                    step="500"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                    placeholder="Enter an amount (min 500)"
                    aria-label="Custom donation amount in Ugandan Shillings"
                  />
                </div>
              )}
            </div>

            <div className="field">
              <span className="label">How would you like to give?</span>
              <div className="donate-picks" role="group" aria-label="Donation method">
                {METHODS.map((m) => {
                  const MethodIcon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`donate-pick${method === m.id ? ' is-active' : ''}`}
                      aria-pressed={method === m.id}
                      onClick={() => setMethod(m.id)}
                    >
                      <span className="donate-pick-icon">
                        <MethodIcon size={19} />
                      </span>
                      <span>
                        <strong>{m.label}</strong>
                        <span className="hint">{m.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="hint">
                Both methods go to <strong>{display}</strong>.
              </span>
            </div>

            <div className="donate-form-grid">
              <div className="field">
                <label className="label" htmlFor="donate-name">
                  Your name
                </label>
                <input
                  id="donate-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Amina Okello"
                  required
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="donate-email">
                  Email address
                </label>
                <input
                  id="donate-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  maxLength={160}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="donate-note">
                Message <span className="optional">optional</span>
              </label>
              <textarea
                id="donate-note"
                className="textarea"
                rows={2}
                maxLength={500}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="e.g. Thank you for the free Mathematics papers!"
              />
            </div>

            <p className="donate-secure">
              <ShieldCheck size={15} /> SE-INTELLECT never collects card numbers, PINs or one-time codes on this website. A pledge records only
              your name, email, amount and chosen method.
            </p>
          </form>
        )}
      </Modal>
    </div>
  );
}
