import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listShipments } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Loader } from "../components/Loader";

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

  if (loading) {
    return (
      <div className="page">
        <Loader label="Loading your shipments" />
      </div>
    );
  }

  return (
    <div className="page">
      <section className="panel">
        <h1 className="page-title">My shipments</h1>
        {shipments.length === 0 ? (
          <p className="muted">No shipments saved yet. Plan one from the New shipment page.</p>
        ) : (
          <div className="shipment-list">
            {shipments.map((shipment) => (
              <button
                key={shipment.id}
                className="shipment-card"
                onClick={() => navigate("/shipments/" + shipment.id)}
              >
                <span className="shipment-product">{shipment.product_desc}</span>
                <span className="shipment-route">
                  {shipment.origin_country} to {shipment.destination_country}
                </span>
                <span className="shipment-meta">
                  HS {shipment.hs_code || "n/a"} - {shipment.status}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
