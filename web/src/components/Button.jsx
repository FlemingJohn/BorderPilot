export function Button({ children, onClick, type = "button", disabled = false, variant = "primary" }) {
  return (
    <button type={type} className={"button button-" + variant} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
