const cities = [
  { name: "Abidjan", x: 60, tag: "Origin" },
  { name: "Accra", x: 300, tag: "" },
  { name: "Lomé", x: 520, tag: "" },
  { name: "Cotonou", x: 645, tag: "" },
  { name: "Lagos", x: 940, tag: "Destination" }
];
const borders = [180, 410, 582, 792];
const total = 880;

export function RouteMap({ progress = null, truck = false, legend = true }) {
  const y = 82;
  const tx = progress != null ? 60 + (total * progress) / 100 : null;

  return (
    <div className="routewrap">
      <svg className="routemap" viewBox="0 0 1000 150" role="img" aria-label="Abidjan to Lagos route">
        <line x1="60" y1={y} x2="940" y2={y} stroke="var(--p100)" strokeWidth="5" strokeLinecap="round" />
        {progress != null ? (
          <line
            className="route-travelled"
            x1="60"
            y1={y}
            x2="940"
            y2={y}
            stroke="var(--acid-dark)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={total}
            strokeDashoffset={total * (1 - progress / 100)}
          />
        ) : (
          <line
            className="route-idle"
            x1="60"
            y1={y}
            x2="940"
            y2={y}
            stroke="var(--acid-dark)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="1 10"
            opacity="0.55"
          />
        )}
        {borders.map((bx, i) => (
          <line key={i} x1={bx} y1={y - 11} x2={bx} y2={y + 11} stroke="var(--ink-3)" strokeWidth="1.5" strokeDasharray="3 3" />
        ))}
        {cities.map((c, i) => {
          const end = c.tag !== "";
          const r = end ? 8 : 5.5;
          return (
            <g key={i}>
              <circle cx={c.x} cy={y} r={r} fill={end ? "var(--acid)" : "var(--surface)"} stroke="var(--acid-dark)" strokeWidth="2.5" />
              <text x={c.x} y={y - 19} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--ink-1)" fontFamily="var(--sans)">{c.name}</text>
              {c.tag && (
                <text x={c.x} y={y + 29} textAnchor="middle" fontSize="10" letterSpacing="1.4" fill="var(--ink-3)" fontFamily="var(--sans)">{c.tag.toUpperCase()}</text>
              )}
            </g>
          );
        })}
        {truck && tx != null && (
          <g className="route-truck" style={{ transform: `translate(${tx - 12}px, ${y - 31}px)` }}>
            <rect x="0" y="6" width="16" height="11" rx="2" fill="var(--acid-dark)" />
            <rect x="16" y="9" width="7" height="8" rx="1.5" fill="var(--acid-dark)" />
            <circle cx="5" cy="19" r="2.6" fill="var(--ink-1)" />
            <circle cx="18" cy="19" r="2.6" fill="var(--ink-1)" />
          </g>
        )}
      </svg>
      {legend && (
        <div className="route-legend">
          <span><i className="dotk" style={{ background: "var(--acid-dark)" }} />Route travelled</span>
          <span><i className="dotk" style={{ background: "var(--ink-3)" }} />Border crossing</span>
        </div>
      )}
    </div>
  );
}
