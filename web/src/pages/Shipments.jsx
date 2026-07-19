import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listShipments } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Loader } from "../components/Loader";
import { Button } from "../components/Button";

export function Shipments() {
  const navigate = useNavigate();
  const { showError } = useToast();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await listShipments();
        if (active) setShipments(rows);
      } catch (error) {
        showError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [showError]);

  return (
    <section className="panel">
      <h1 className="h1">My shipments</h1>
      {loading ? (
        <Loader label="Loading your shipments" />
      ) : shipments.length === 0 ? (
        <div style={{ marginTop: 10 }}>
          <p className="muted" style={{ marginBottom: 14 }}>No shipments saved yet. Map your first one.</p>
          <Button iconRight="arrowRight" onClick={() => navigate("/app")}>New shipment</Button>
        </div>
      ) : (
        <div className="ship-grid" style={{ marginTop: 14 }}>
          {shipments.map((shipment) => (
            <button key={shipment.id} className="ship-card" onClick={() => navigate("/shipments/" + shipment.id)}>
              <div className="ship-top">
                <span className="ship-p">{shipment.product_desc}</span>
                <span className="badge">{shipment.status || "draft"}</span>
              </div>
              <span className="ship-r">
                {shipment.origin_country} → {shipment.destination_country} · HS {shipment.hs_code || "—"}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
