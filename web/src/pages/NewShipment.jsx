import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { classifyProduct, getClearanceDocs, draftCertificate } from "../api/clearance";
import { saveShipment, addChecklistItem } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Field } from "../components/Field";
import { Button } from "../components/Button";
import { Loader } from "../components/Loader";
import { Stepper } from "../components/Stepper";
import { RouteMap } from "../components/RouteMap";
import { ProgressRing } from "../components/ProgressRing";
import { Checklist } from "../components/Checklist";
import { AskRules } from "../components/AskRules";
import { Icon } from "../components/Icons";
import { originCountry, destinationOptions } from "../config";

const steps = ["Describe", "Documents", "Certificate", "Track"];
const phases = ["Origin", "Transit", "Destination"];
const agencyHints = ["NAFDAC", "Standards Organisation", "Plant Protection", "Ministry of Agriculture", "SON"];

function isAgency(body) {
  return agencyHints.some((hint) => (body || "").includes(hint));
}

export function NewShipment() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [step, setStep] = useState(0);
  const [analyzed, setAnalyzed] = useState(false);
  const [productDesc, setProductDesc] = useState("");
  const [destination, setDestination] = useState(destinationOptions[0]);
  const [busyLabel, setBusyLabel] = useState("");
  const [classification, setClassification] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [certificate, setCertificate] = useState("");
  const [saving, setSaving] = useState(false);

  function goto(index) {
    if (index > 0 && !analyzed) return;
    setStep(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function analyze(event) {
    event.preventDefault();
    if (!productDesc.trim()) {
      showError("Please describe the product you want to ship.");
      return;
    }
    try {
      setBusyLabel("Classifying the product");
      const result = await classifyProduct(productDesc);
      if (!result.hs_chapter) {
        throw new Error("Could not classify this product. Try a clearer description.");
      }

      setBusyLabel("Mapping the corridor documents");
      const docs = await getClearanceDocs(originCountry, destination, result.hs_chapter);
      if (docs.length === 0) {
        throw new Error("No documents were found for this route yet.");
      }

      setBusyLabel("Drafting the certificate");
      const cert = await draftCertificate({
        product_desc: productDesc,
        hs_code: result.hs_code,
        origin_country: originCountry,
        destination_country: destination
      });

      setClassification(result);
      setDocuments(docs.map((doc) => ({ ...doc, done: false })));
      setCertificate(cert);
      setAnalyzed(true);
      showSuccess("Clearance plan ready.");
      setStep(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      showError(error.message);
    } finally {
      setBusyLabel("");
    }
  }

  function toggleDoc(item) {
    setDocuments((current) => current.map((doc) => (doc === item ? { ...doc, done: !doc.done } : doc)));
  }

  function copyCertificate() {
    navigator.clipboard.writeText(certificate).then(
      () => showSuccess("Certificate copied."),
      () => showError("Could not copy the certificate.")
    );
  }

  function downloadCertificate() {
    const blob = new Blob([certificate], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rules-of-origin-certificate.txt";
    link.click();
    URL.revokeObjectURL(url);
    showSuccess("Certificate downloaded.");
  }

  async function handleSave() {
    setSaving(true);
    try {
      const saved = await saveShipment({
        product_desc: productDesc,
        hs_code: classification.hs_code,
        hs_chapter: classification.hs_chapter,
        origin_country: originCountry,
        destination_country: destination,
        certificate_draft: { text: certificate },
        status: "draft"
      });
      if (!saved.id) {
        throw new Error("The shipment was not saved. Please try again.");
      }
      for (const doc of documents) {
        await addChecklistItem({
          shipment_id: saved.id,
          document_name: doc.document_name,
          issuing_body: doc.issuing_body,
          phase: doc.phase,
          step_order: doc.step_order,
          is_mandatory: doc.is_mandatory,
          done: doc.done
        });
      }
      showSuccess("Shipment saved.");
      navigate("/shipments/" + saved.id);
    } catch (error) {
      showError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const donePct = documents.length
    ? Math.round((documents.filter((doc) => doc.done).length / documents.length) * 100)
    : 0;
  const agencyCount = documents.filter((doc) => isAgency(doc.issuing_body)).length;
  const phaseStatus = phases.map((phase) => {
    const group = documents.filter((doc) => (doc.phase || "Origin") === phase);
    const dc = group.filter((doc) => doc.done).length;
    return { phase, dc, total: group.length, complete: group.length > 0 && dc === group.length };
  });

  return (
    <>
      <Stepper steps={steps} current={step} analyzed={analyzed} onGoto={goto} />

      {step === 0 && (
        <section className="panel">
          <p className="eyebrow">Abidjan → Lagos trade corridor</p>
          <h1 className="h1">Where are your goods headed?</h1>
          <p className="sub">
            Describe your product. BorderPilot maps every customs document you need along the route, drafts your certificate,
            and tracks it to the border.
          </p>
          <RouteMap />
          <div style={{ height: 20 }} />
          <form onSubmit={analyze}>
            <Field label="What are you shipping?">
              <textarea
                rows={2}
                placeholder="For example: roasted cocoa beans in 50kg bags"
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
              />
            </Field>
            <div className="row">
              <Field label="From"><input value={originCountry} readOnly /></Field>
              <Field label="To">
                <select value={destination} onChange={(e) => setDestination(e.target.value)}>
                  {destinationOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="actions">
              <span />
              <Button type="submit" disabled={Boolean(busyLabel)} iconRight="arrowRight">
                {busyLabel ? "Working" : "Find my documents"}
              </Button>
            </div>
          </form>
          {busyLabel && <Loader label={busyLabel} />}
        </section>
      )}

      {step === 1 && (
        <div className="stack">
          <section className="panel">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <p className="eyebrow">{classification && classification.product_category ? classification.product_category : "Product"}</p>
                <h1 className="h1" style={{ marginBottom: 2 }}>Your clearance map</h1>
              </div>
              <div className="stat" style={{ textAlign: "right" }}>
                <div className="stat-n" style={{ color: "var(--acid-dark)" }}>HS {classification && classification.hs_code ? classification.hs_code : "—"}</div>
                <div className="stat-l">classified by Gemini</div>
              </div>
            </div>
            <div style={{ marginTop: 8 }}><RouteMap progress={0} /></div>
            <div className="stats" style={{ marginTop: 18 }}>
              <div className="stat"><div className="stat-n">{documents.length}</div><div className="stat-l">documents</div></div>
              <div className="stat"><div className="stat-n">3</div><div className="stat-l">border phases</div></div>
              <div className="stat flag"><div className="stat-n">{agencyCount}</div><div className="stat-l">agency permits</div></div>
              <div className="stat"><div className="stat-n">~9d</div><div className="stat-l">typical lead time</div></div>
            </div>
          </section>
          <section className="panel">
            <h2 className="h2">Documents by phase</h2>
            <Checklist items={documents} />
          </section>
          <div className="actions">
            <Button variant="plain" icon="arrowLeft" onClick={() => goto(0)}>Back</Button>
            <Button iconRight="arrowRight" onClick={() => goto(2)}>Continue to certificate</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="stack">
          <section className="panel">
            <p className="eyebrow">Grounded in the AfCFTA Rules of Origin Manual</p>
            <h1 className="h1">Rules of origin certificate</h1>
            <p className="sub">Drafted from the official manual via Gemini File Search. Edit the placeholders, then copy or download.</p>
            <textarea className="certificate" rows={14} value={certificate} onChange={(e) => setCertificate(e.target.value)} />
            <div className="actions" style={{ marginTop: 16 }}>
              <Button variant="ghost" icon="copy" onClick={copyCertificate}>Copy text</Button>
              <Button variant="ghost" icon="download" onClick={downloadCertificate}>Download</Button>
            </div>
          </section>
          <section className="panel">
            <h2 className="h2">Ask about the rules</h2>
            <AskRules />
          </section>
          <div className="actions">
            <Button variant="plain" icon="arrowLeft" onClick={() => goto(1)}>Back</Button>
            <Button iconRight="arrowRight" onClick={() => goto(3)}>Continue to tracking</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="stack">
          <section className="panel">
            <p className="eyebrow">Live progress</p>
            <h1 className="h1">Track to the border</h1>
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
          </section>
          <section className="panel">
            <h2 className="h2">Documents</h2>
            <Checklist items={documents} onToggle={toggleDoc} />
          </section>
          <div className="actions">
            <Button variant="plain" icon="arrowLeft" onClick={() => goto(1)}>Documents</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving shipment" : "Save shipment"}</Button>
          </div>
        </div>
      )}
    </>
  );
}
