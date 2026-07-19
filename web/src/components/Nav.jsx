import { Link, useNavigate } from "react-router-dom";
import { clearSession, getUser } from "../state/session";

export function Nav() {
  const navigate = useNavigate();
  const user = getUser();

  function handleSignOut() {
    clearSession();
    navigate("/login");
  }

  return (
    <header className="nav">
      <Link to="/" className="nav-brand">BorderPilot</Link>
      <nav className="nav-links">
        <Link to="/">New shipment</Link>
        <Link to="/shipments">My shipments</Link>
        {user && user.name && <span className="nav-user">{user.name}</span>}
        <button className="nav-signout" onClick={handleSignOut}>Sign out</button>
      </nav>
    </header>
  );
}
