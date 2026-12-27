export function Badge({ status }) {
  return (
    <span className={`badge ${status.toLowerCase()}`}>
      <span />
      {status}
    </span>
  );
}
export function CompanyMark({ company }) {
  return (
    <span className={`company-mark color-${company.charCodeAt(0) % 5}`}>
      {company.slice(0, 1).toUpperCase()}
    </span>
  );
}
