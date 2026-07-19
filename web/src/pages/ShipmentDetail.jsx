import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getChecklist, toggleChecklistItem } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Loader } from "../components/Loader";
import { Checklist } from "../components/Checklist";
import { RouteMap } from "../components/RouteMap";
import { ProgressRing } from "../components/ProgressRing";
import { Icon } from "../components/Icons";

const phases = ["Origin", "Transit", "Destination"];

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
    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, done: nextDone } : row)));
    try {
      await toggleChecklistItem(item.id, nextDone);
      showSuccess(nextDone ? "Marked as ready." : "Marked as not ready.");
    } catch (error) {
      setItems((current) => current.map((row) => (row.id === item.id ? { ...row, done: item.done } : row)));
      showError(error.message);
    }
  }

  const donePct = items.length ? Math.round((items.filter((item) => item.done).length / items.length) * 100) : 0;
  const phaseStatus = phases.map((phase) => {
    const group = items.filter((item) => (item.phase || "Origin") === phase);
    const dc = group.filter((item) => item.done).length;
    return { phase, dc, total: group.length, complete: group.length > 0 && dc === group.length };
  });

  return (
    <div className="stack">
      <section className="panel">
        <Link to="/shipments" className="back-link"><Icon name="arrowLeft" size={15} /> Back to shipments</Link>
        <h1 className="h1">Shipment documents</h1>
        {loading ? (
          <Loader label="Loading documents" />
        ) : (
          <>
            <RouteMap progress={donePct} truck />
            <div className="ring-wrap" style={{ marginTop: 22 }}>
              <ProgressRing pct={donePct} />
              <div className="phase-status">
                {phaseStatus.map((status) => (
                  <div className="ps-row" key={status.phase}>
                    <span
                      className="ps-badge"
                      style={{
                        background: status.complete ? "var(--acid)" : "var(--line)",
                        color: status.complete ? "var(--ink)" : "var(--ink-3)"
                      }}
                    >
                      {status.complete ? <Icon name="check" size={12} stroke={2.6} /> : status.dc}
                    </span>
                    <b>{status.phase}</b> <span className="muted">— {status.dc}/{status.total} ready</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
      {!loading && (
        <section className="panel">
          <h2 className="h2">Documents</h2>
          <Checklist items={items} onToggle={handleToggle} />
        </section>
      )}
    </div>
  );
}
