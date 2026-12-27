export const statuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'];
export const blank = {
  company: '',
  role: '',
  location: '',
  status: 'Saved',
  url: '',
  appliedDate: '',
  followUpDate: '',
  notes: '',
};
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const dateLabel = (value) =>
  value
    ? new Date(value + 'T12:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : '—';
