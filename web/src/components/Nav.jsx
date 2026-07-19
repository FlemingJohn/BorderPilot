import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearSession, getUser } from "../state/session";
import { isDark, toggleTheme } from "../state/theme";
import { Icon, BrandMark } from "./Icons";

export function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const [dark, setDark] = useState(isDark());

  function onToggleTheme() {
    toggleTheme();
    setDark(isDark());
  }

  function signOut() {
    clearSession();
    navigate("/login");
  }

  const onShipments = location.pathname.startsWith("/shipments");

  return (
    <header className="nav">
      <Link to="/app" className="brand"><BrandMark a="#b8f52f" b="#f4c94f" /> BorderPilot</Link>
      <div className="nav-right">
        <nav className="nav-links">
          <Link to="/app" className={"nav-link" + (!onShipments ? " active" : "")}>
            <Icon name="plus" size={16} /><span className="lbl">New shipment</span>
          </Link>
          <Link to="/shipments" className={"nav-link" + (onShipments ? " active" : "")}>
            <Icon name="box" size={16} /><span className="lbl">My shipments</span>
          </Link>
        </nav>
        {user && user.name && <span className="nav-user">{user.name}</span>}
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle theme">
          {dark ? <Icon name="sun" size={17} /> : <Icon name="moon" size={17} />}
        </button>
        <button className="signout" onClick={signOut}>Sign out</button>
      </div>
    </header>
  );
}
