export default function StatCard({ label, value, cls = "" }) {
  return (
    <div className={`stat-card ${cls}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}
