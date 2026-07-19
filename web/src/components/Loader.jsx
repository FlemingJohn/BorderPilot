export function Loader({ label }) {
  return (
    <div className="loader">
      <span className="loader-dot" />
      <span>{label || "Working"}</span>
    </div>
  );
}
