import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { isDark, toggleTheme } from "../state/theme";
import { isLoggedIn } from "../state/session";
import { Icon, BrandMark } from "../components/Icons";
import { Button } from "../components/Button";
import { HexHalo } from "../components/HexHalo";
import { RouteMap } from "../components/RouteMap";

const features = [
  { icon: "box", title: "Map every document", text: "Describe your product and get the exact customs documents for the route, grouped by border phase." },
  { icon: "file", title: "Draft the certificate", text: "A rules of origin certificate drafted from the official AfCFTA manual, ready to edit and download." },
  { icon: "search", title: "Ask the rules", text: "Ask questions and get answers grounded in the real ECOWAS and Nigeria Customs documents, with citations." },
  { icon: "route", title: "Track to the border", text: "Tick documents off and watch progress move along the corridor from Abidjan to Lagos." }
];

export function Landing() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(isDark());
  const start = isLoggedIn() ? "/app" : "/signup";

  function onToggleTheme() {
    toggleTheme();
    setDark(isDark());
  }

  return (
    <div className="landing">
      <header className="lnav">
        <div className="brand"><BrandMark /> BorderPilot</div>
        <div className="lnav-right">
          <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle theme">
            {dark ? <Icon name="sun" size={17} /> : <Icon name="moon" size={17} />}
          </button>
          <Button variant="plain" onClick={() => navigate("/login")}>Sign in</Button>
          <Button onClick={() => navigate(start)}>Get started</Button>
        </div>
      </header>

      <section className="hero">
        <HexHalo />
        <div className="hero-fade" />
        <div className="hero-inner">
          <p className="eyebrow">AfCFTA · Abidjan → Lagos corridor</p>
          <h1 className="hero-title">Clear the border without the paperwork guesswork.</h1>
          <p className="hero-sub">
            A single cross border shipment can need up to 240 documents across 30 agencies. BorderPilot turns a plain product
            description into the exact documents, a drafted certificate, and live tracking to the border.
          </p>
          <div className="hero-cta">
            <Button iconRight="arrowRight" onClick={() => navigate(start)}>Start free</Button>
            <Button variant="ghost" onClick={() => navigate("/login")}>Sign in</Button>
          </div>
        </div>
      </section>

      <section className="corridor">
        <p className="eyebrow">The route</p>
        <h2 className="corridor-title">One corridor, three border phases</h2>
        <p className="corridor-sub">From Abidjan through Ghana, Togo and Benin to Lagos — every document mapped to where it is needed.</p>
        <div className="corridor-map"><RouteMap /></div>
      </section>

      <section className="features">
        {features.map((feature) => (
          <div className="feature" key={feature.title}>
            <div className="feature-ic"><Icon name={feature.icon} size={20} /></div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </div>
        ))}
      </section>

      <section className="cta-band">
        <div className="cta-inner">
          <h2>From product to border, in minutes.</h2>
          <p>Built for small exporters on the Abidjan to Lagos corridor. Sign up and map your first shipment.</p>
          <Button iconRight="arrowRight" onClick={() => navigate(start)}>Get started</Button>
        </div>
      </section>

      <footer className="lfoot">BorderPilot · Powered by LingoQL, Sub0 and Gemini</footer>
    </div>
  );
}
