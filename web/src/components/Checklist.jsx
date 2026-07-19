import { Icon } from "./Icons";

const phases = ["Origin", "Transit", "Destination"];
const phaseSub = {
  Origin: "Origin · Côte d'Ivoire",
  Transit: "Transit · Ghana, Togo, Benin",
  Destination: "Destination · Nigeria"
};
const phasePin = { Origin: "var(--ph1)", Transit: "var(--ph2)", Destination: "var(--ph3)" };
const agencyHints = ["NAFDAC", "Standards Organisation", "Plant Protection", "Ministry of Agriculture", "SON"];

function isAgency(body) {
  return agencyHints.some((hint) => (body || "").includes(hint));
}

export function Checklist({ items, onToggle }) {
  if (!items || items.length === 0) {
    return <p className="muted">No documents yet.</p>;
  }
  const interactive = Boolean(onToggle);

  return (
    <div>
      {phases.map((phase) => {
        const group = items.filter((item) => (item.phase || "Origin") === phase);
        if (group.length === 0) return null;
        const doneCount = group.filter((item) => item.done).length;
        return (
          <div className="phase-group" key={phase}>
            <div className="phase-head">
              <span className="phase-name">
                <span className="phase-pin" style={{ background: phasePin[phase] }} />
                {phaseSub[phase]}
              </span>
              <span className="phase-count">{doneCount}/{group.length}</span>
            </div>
            {group.map((item, index) => {
              const agency = isAgency(item.issuing_body);
              return (
                <div
                  key={item.id != null ? item.id : index}
                  className={"cl-row" + (item.done ? " on" : "")}
                  role={interactive ? "checkbox" : undefined}
                  aria-checked={interactive ? Boolean(item.done) : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  onClick={interactive ? () => onToggle(item) : undefined}
                  onKeyDown={
                    interactive
                      ? (event) => {
                          if (event.key === " " || event.key === "Enter") {
                            event.preventDefault();
                            onToggle(item);
                          }
                        }
                      : undefined
                  }
                  style={interactive ? { cursor: "pointer" } : undefined}
                >
                  <span className="cl-check"><Icon name="check" size={14} stroke={2.6} /></span>
                  <span className="cl-main">
                    <span className="cl-name">{item.document_name}</span>
                    <span className="cl-body">{item.issuing_body}</span>
                  </span>
                  <span className={"tag " + (agency ? "agency" : "req")}>
                    {agency ? "Agency permit" : item.is_mandatory ? "Required" : "Optional"}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
