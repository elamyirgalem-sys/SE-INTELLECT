import { useState } from 'react';
import { CheckCircle2, Clock3, CreditCard, HandCoins, Mail, Smartphone, Trash2 } from 'lucide-react';
import { api } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { formatDateTime, formatRelative, formatUGX, titleCase } from '../../../lib/format.js';
import { ConfirmDialog } from '../../../components/Modal.jsx';
import { EmptyState, ErrorBlock, LoadingBlock } from '../../../components/Ui.jsx';

const STATUSES = ['pledged', 'confirmed', 'cancelled'];

export default function DonationsTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/donations');
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const items = data?.items || [];
  const summary = data?.summary || null;

  const changeStatus = async (item, status) => {
    if (status === item.status) return;
    setBusyId(item.id);
    try {
      await api.patch(`/admin/donations/${item.id}`, { status });
      toast.success(`${item.reference} marked as ${status}.`);
      reload();
    } catch (err) {
      toast.error(err.message || 'The donation could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/donations/${deleteTarget.id}`);
      toast.success(`${deleteTarget.reference} removed.`);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'The donation could not be removed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>
            <HandCoins size={18} /> Donations
          </h2>
          <p>
            Donation pledges recorded from the Donate page. Mark a pledge as confirmed once the money is received on{' '}
            <strong>{summary?.donationNumber || '0701160820'}</strong>.
          </p>
        </div>
      </div>

      {summary && (
        <div className="admin-mini-stats">
          <div className="admin-mini-stat">
            <span className="admin-mini-icon tone-green">
              <CheckCircle2 size={17} />
            </span>
            <div>
              <strong>{formatUGX(summary.confirmedTotal)}</strong>
              <span>Confirmed donations ({summary.confirmedCount})</span>
            </div>
          </div>
          <div className="admin-mini-stat">
            <span className="admin-mini-icon tone-soft">
              <Clock3 size={17} />
            </span>
            <div>
              <strong>{summary.pledgedCount}</strong>
              <span>Pledges awaiting confirmation ({formatUGX(summary.pledgedTotal)})</span>
            </div>
          </div>
          <div className="admin-mini-stat">
            <span className="admin-mini-icon tone-soft">
              <Smartphone size={17} />
            </span>
            <div>
              <strong>{summary.airtelCount}</strong>
              <span>Airtel Mobile Money pledges</span>
            </div>
          </div>
          <div className="admin-mini-stat">
            <span className="admin-mini-icon tone-soft">
              <CreditCard size={17} />
            </span>
            <div>
              <strong>{summary.mastercardCount}</strong>
              <span>Mastercard pledges</span>
            </div>
          </div>
        </div>
      )}

      {loading && !data && <LoadingBlock label="Loading donations…" />}
      {error && <ErrorBlock error={error} onRetry={reload} title="We could not load donations" />}

      {data && items.length === 0 && (
        <EmptyState icon={HandCoins} title="No donations yet">
          When a student or visitor uses the Donate page, their pledge appears here with its reference, amount and chosen method.
        </EmptyState>
      )}

      {data && items.length > 0 && (
        <div className="table-wrap">
          <table className="data admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Donor</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Note</th>
                <th>Pledged</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id}>
                  <td>
                    <code className="mono-id">{d.reference}</code>
                  </td>
                  <td>
                    <strong style={{ display: 'block' }}>{d.name}</strong>
                    <a href={`mailto:${d.email}`} className="link-btn">
                      <Mail size={13} /> {d.email}
                    </a>
                  </td>
                  <td>
                    <span className={`badge ${d.method === 'airtel' ? 'badge-soft' : 'badge-info'}`}>
                      {d.method === 'airtel' ? <Smartphone size={12} /> : <CreditCard size={12} />} {d.methodLabel}
                    </span>
                  </td>
                  <td>
                    <strong className="donation-amount">{formatUGX(d.amount)}</strong>
                  </td>
                  <td>{d.note ? <span className="small">{d.note}</span> : <span className="muted">—</span>}</td>
                  <td title={formatDateTime(d.createdAt)}>{formatRelative(d.createdAt)}</td>
                  <td>
                    <select
                      className={`select select-sm donation-status is-${d.status}`}
                      value={d.status}
                      onChange={(e) => changeStatus(d, e.target.value)}
                      disabled={busyId === d.id}
                      aria-label={`Change status for donation ${d.reference}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {titleCase(s)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDeleteTarget(d)}
                      aria-label={`Delete donation ${d.reference}`}
                      title="Delete pledge"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onCancel={() => (deleting ? null : setDeleteTarget(null))}
        onConfirm={confirmDelete}
        title="Delete this donation pledge?"
        message={
          deleteTarget
            ? `${deleteTarget.reference} — ${formatUGX(deleteTarget.amount)} from ${deleteTarget.name} will be permanently removed from the donation records.`
            : ''
        }
        confirmLabel={deleting ? 'Deleting…' : 'Delete pledge'}
        loading={deleting}
      />
    </div>
  );
}
