export function Checklist({ items, onToggle }) {
  if (!items || items.length === 0) {
    return <p className="muted">No documents yet.</p>;
  }

  const ordered = [...items].sort((a, b) => Number(a.step_order) - Number(b.step_order));
  const doneCount = ordered.filter((item) => item.done).length;

  return (
    <div className="checklist">
      <div className="checklist-progress">
        {doneCount} of {ordered.length} documents ready
      </div>
      {ordered.map((item, index) => (
        <label className="checklist-row" key={item.id || index}>
          <input
            type="checkbox"
            checked={Boolean(item.done)}
            onChange={() => onToggle && onToggle(item)}
          />
          <span className="checklist-main">
            <span className="checklist-name">{item.document_name}</span>
            <span className="checklist-body">{item.issuing_body}</span>
          </span>
          <span className={item.is_mandatory ? "tag tag-required" : "tag tag-optional"}>
            {item.is_mandatory ? "Required" : "Optional"}
          </span>
        </label>
      ))}
    </div>
  );
}
