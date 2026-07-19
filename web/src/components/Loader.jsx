export function Loader({ label }) {
  return (
    <div className="loader">
      <span className="loader-dot" />
      <span className="loader-text">{label || "Working"}</span>
    </div>
  );
}
