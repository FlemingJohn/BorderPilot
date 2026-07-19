import { Icon } from "./Icons";

export function Button({ children, onClick, type = "button", disabled = false, variant = "primary", icon, iconRight }) {
  const className = "btn" + (variant !== "primary" ? " " + variant : "");
  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={17} />}
      {children}
      {iconRight && <Icon name={iconRight} size={17} />}
    </button>
  );
}
