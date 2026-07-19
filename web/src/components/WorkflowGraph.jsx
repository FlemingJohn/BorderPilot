const phaseOrder = ["Origin", "Transit", "Destination"];

const phaseTitle = {
  Origin: "Origin country",
  Transit: "Transit",
  Destination: "Destination country"
};

export function WorkflowGraph({ documents }) {
  const groups = groupByPhase(documents);

  return (
    <div className="workflow">
      {phaseOrder.map((phase, phaseIndex) => (
        <div className="workflow-column" key={phase}>
          <div className="workflow-phase">{phaseTitle[phase] || phase}</div>
          <div className="workflow-nodes">
            {groups[phase].map((doc, index) => (
              <div className="workflow-node" key={phase + index}>
                <div className="workflow-node-name">{doc.document_name}</div>
                <div className="workflow-node-body">{doc.issuing_body}</div>
              </div>
            ))}
            {groups[phase].length === 0 && <div className="workflow-empty">No steps</div>}
          </div>
          {phaseIndex < phaseOrder.length - 1 && <div className="workflow-arrow">-&gt;</div>}
        </div>
      ))}
    </div>
  );
}

function groupByPhase(documents) {
  const groups = { Origin: [], Transit: [], Destination: [] };
  const ordered = [...documents].sort((a, b) => Number(a.step_order) - Number(b.step_order));
  ordered.forEach((doc) => {
    const phase = groups[doc.phase] ? doc.phase : "Origin";
    groups[phase].push(doc);
  });
  return groups;
}
