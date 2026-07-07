export default function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card" style={accent ? { borderColor: accent } : undefined}>
      <div className="stat-value" style={accent ? { color: accent } : undefined}>
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
