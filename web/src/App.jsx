import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Nav } from "./components/Nav";
import { isLoggedIn } from "./state/session";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { NewShipment } from "./pages/NewShipment";
import { Shipments } from "./pages/Shipments";
import { ShipmentDetail } from "./pages/ShipmentDetail";

function ProtectedLayout() {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div className="app">
      <Nav />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<NewShipment />} />
        <Route path="/shipments" element={<Shipments />} />
        <Route path="/shipments/:id" element={<ShipmentDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
