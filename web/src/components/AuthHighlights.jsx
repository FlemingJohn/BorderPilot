import { Icon } from "./Icons";

const points = [
  { icon: "box", text: "Every required document, mapped to the route" },
  { icon: "file", text: "A rules of origin certificate, drafted for you" },
  { icon: "route", text: "Track each document to the border" }
];

export function AuthHighlights() {
  return (
    <ul className="auth-points">
      {points.map((point) => (
        <li key={point.text}>
          <span className="auth-point-ic"><Icon name={point.icon} size={16} /></span>
          <span>{point.text}</span>
        </li>
      ))}
    </ul>
  );
}
