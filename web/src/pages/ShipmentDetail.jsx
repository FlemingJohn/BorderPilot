import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getChecklist, toggleChecklistItem } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Loader } from "../components/Loader";
import { Checklist } from "../components/Checklist";

export function ShipmentDetail() {
  const { id } = useParams();
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await getChecklist(id);
        if (active) setItems(rows);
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
  }, [id, showError]);

  async function handleToggle(item) {
    const nextDone = !item.done;
    setItems((current) =>
      current.map((row) => (row.id === item.id ? { ...row, done: nextDone } : row))
    );
    try {
      await toggleChecklistItem(item.id, nextDone);
      showSuccess(nextDone ? "Marked as ready." : "Marked as not ready.");
    } catch (error) {
      setItems((current) =>
        current.map((row) => (row.id === item.id ? { ...row, done: item.done } : row))
      );
      showError(error.message);
    }
  }

  return (
    <div className="page">
      <section className="panel">
        <Link to="/shipments" className="back-link">Back to shipments</Link>
        <h1 className="page-title">Shipment documents</h1>
        {loading ? (
          <Loader label="Loading documents" />
        ) : (
          <Checklist items={items} onToggle={handleToggle} />
        )}
      </section>
    </div>
  );
}
