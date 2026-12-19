// Counts computed from the bugs returned by the API
export default function StatsCards({ bugs }) {
  const count = (pred) => bugs.filter(pred).length;
  const stats = [
    { key: 'total', label: 'Total bugs', value: bugs.length },
    { key: 'open', label: 'Open', value: count((b) => b.status === 'Open') },
    { key: 'progress', label: 'In progress', value: count((b) => b.status === 'In Progress') },
    { key: 'resolved', label: 'Resolved', value: count((b) => b.status === 'Resolved') },
    { key: 'high', label: 'High priority', value: count((b) => b.priority === 'High') },
  ];

  return (
    <div className="stats">
      {stats.map((s) => (
        <div key={s.key} className={`stat stat-${s.key}`}>
          <p className="stat-label">{s.label}</p>
          <p className="stat-value">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
