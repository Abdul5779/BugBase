// Coloured pill for a bug's priority or status
export default function Badge({ value }) {
  const modifier = String(value || '').toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-${modifier}`}>{value}</span>;
}
