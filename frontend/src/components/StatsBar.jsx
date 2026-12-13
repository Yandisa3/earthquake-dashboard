function StatsBar({ quakes, connected }) {
  const strongest = quakes
    .filter((q) => q.magnitude !== null)
    .reduce((best, q) => (best === null || q.magnitude > best.magnitude ? q : best), null);

  const latest = quakes[0];

  return (
    <div className="stats">
      <div className="card">
        <span className="label">Stored</span>
        <span className="value">{quakes.length}</span>
        <span className="sub">earthquakes in the database</span>
      </div>

      <div className="card">
        <span className="label">Strongest</span>
        <span className="value">{strongest ? `M${strongest.magnitude}` : "-"}</span>
        <span className="sub">{strongest?.place}</span>
      </div>

      <div className="card">
        <span className="label">Latest</span>
        <span className="value">
          {latest ? new Date(latest.time).toLocaleTimeString() : "-"}
        </span>
        <span className="sub">{latest?.place}</span>
      </div>

      <div className="card">
        <span className="label">Connection</span>
        <span className="value">
          <span className={connected ? "dot on" : "dot off"}></span>
          {connected ? "Live" : "Offline"}
        </span>
        <span className="sub">WebSocket status</span>
      </div>
    </div>
  );
}

export default StatsBar;