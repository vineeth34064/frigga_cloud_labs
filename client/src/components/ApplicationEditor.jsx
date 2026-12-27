import { useEffect, useRef, useState } from 'react';
import { Check, LoaderCircle, Trash2, X } from 'lucide-react';
import { blank, statuses } from '../lib/applications.js';

export default function Editor({ application, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(
    application
      ? Object.fromEntries(
          Object.keys(blank).map((key) => [key, application[key] || '']),
        )
      : { ...blank },
  );
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
    dialog.current.querySelector('input[name="company"]').focus();
  }, []);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFields({});
    try {
      await onSave(form, application?._id);
    } catch (e) {
      setError(e.message);
      setFields(e.fields || {});
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    try {
      await onDelete(application._id);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  const field = (name, label, type = 'text', extra = {}) => (
    <label className="field">
      {label}
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={update}
        aria-invalid={!!fields[name]}
        {...extra}
      />
      {fields[name] && <small className="field-error">{fields[name][0]}</small>}
    </label>
  );
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby="editor-title"
    >
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">YOUR NEXT OPPORTUNITY</span>
            <h2 id="editor-title">
              {application ? 'Application details' : 'Add an application'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close dialog"
          >
            <X size={21} />
          </button>
        </div>
        <p className="muted">
          Keep the details in one place. Make your next move count.
        </p>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <div className="form-grid">
          {field('company', 'Company *', 'text', {
            required: true,
            maxLength: 100,
            placeholder: 'e.g. Frigga Cloud',
            autoFocus: true,
          })}
          {field('role', 'Role *', 'text', {
            required: true,
            maxLength: 150,
            placeholder: 'e.g. Software Developer Intern',
          })}
          {field('location', 'Location', 'text', {
            maxLength: 100,
            placeholder: 'e.g. Remote',
          })}
          <label className="field">
            Status
            <select
              name="status"
              aria-label="Status"
              value={form.status}
              onChange={update}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {field('appliedDate', 'Date applied', 'date')}
          {field('followUpDate', 'Follow-up date', 'date')}
        </div>
        {field('url', 'Job posting URL', 'url', {
          maxLength: 1000,
          placeholder: 'https://...',
        })}
        <label className="field">
          Notes
          <textarea
            name="notes"
            aria-label="Notes"
            value={form.notes}
            onChange={update}
            maxLength={5000}
            rows={4}
            placeholder="Interview prep, contacts, or something to remember…"
          />
        </label>
        {confirmDelete && (
          <div className="delete-confirm">
            <p>Delete this application? This cannot be undone.</p>
            <button
              className="danger-button"
              type="button"
              disabled={busy}
              onClick={remove}
            >
              Yes, delete
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => setConfirmDelete(false)}
            >
              Keep application
            </button>
          </div>
        )}
        <div className="dialog-footer">
          {application && (
            <button
              className="icon-button delete"
              type="button"
              aria-label="Delete application"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={18} />
            </button>
          )}
          <div className="footer-actions">
            <button
              type="button"
              className="secondary-button"
              disabled={busy}
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="primary-button" disabled={busy}>
              {busy ? (
                <LoaderCircle className="spin" size={17} />
              ) : (
                <Check size={17} />
              )}{' '}
              {busy ? 'Saving…' : 'Save application'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
