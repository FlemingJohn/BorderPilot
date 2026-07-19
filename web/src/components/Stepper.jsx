import { Icon } from "./Icons";

export function Stepper({ steps, current, analyzed, onGoto }) {
  return (
    <div className="stepper">
      {steps.map((label, i) => {
        const classes = ["step"];
        if (i === current) classes.push("active");
        else if (i < current) classes.push("done");
        const reachable = analyzed || i === 0;
        if (reachable) classes.push("clickable");
        return (
          <div key={label} className={classes.join(" ")} onClick={reachable ? () => onGoto(i) : undefined}>
            <div className="step-dot">{i < current ? <Icon name="check" size={15} stroke={2.6} /> : i + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        );
      })}
    </div>
  );
}
