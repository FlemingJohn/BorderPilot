export function ProgressRing({ pct }) {
  const circumference = 2 * Math.PI * 42;
  return (
    <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
      <circle className="ring-track" cx="50" cy="50" r="42" />
      <circle
        className="ring-fill"
        cx="50"
        cy="50"
        r="42"
        transform="rotate(-90 50 50)"
        style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - pct / 100) }}
      />
      <text className="ring-num" x="50" y="57" textAnchor="middle">{pct}%</text>
    </svg>
  );
}
