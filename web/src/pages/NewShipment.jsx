import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { classifyProduct, getClearanceDocs, draftCertificate } from "../api/clearance";
import { saveShipment, addChecklistItem } from "../api/shipments";
import { useToast } from "../components/Toast";
import { Field } from "../components/Field";
import { Button } from "../components/Button";
import { Loader } from "../components/Loader";
import { WorkflowGraph } from "../components/WorkflowGraph";
import { Checklist } from "../components/Checklist";
import { AskRules } from "../components/AskRules";
import { originCountry, destinationOptions } from "../config";

export function NewShipment() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [productDesc, setProductDesc] = useState("");
  const [destination, setDestination] = useState(destinationOptions[0]);
  const [busyLabel, setBusyLabel] = useState("");
  const [result, setResult] = useState(null);
  const [certificate, setCertificate] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAnalyze(event) {
    event.preventDefault();
    if (!productDesc.trim()) {
      showError("Please describe the product you want to ship.");
      return;
    }

    setResult(null);
    setCertificate("");

    try {
      setBusyLabel("Classifying the product");
      const classification = await classifyProduct(productDesc);
      if (!classification.hs_chapter) {
        throw new Error("Could not classify this product. Try a clearer description.");
      }

      setBusyLabel("Finding the required documents");
      const documents = await getClearanceDocs(originCountry, destination, classification.hs_chapter);
      if (documents.length === 0) {
        throw new Error("No documents were found for this route yet.");
      }

      setBusyLabel("Drafting the certificate");
      const certificateText = await draftCertificate({
        product_desc: productDesc,
        hs_code: classification.hs_code,
        origin_country: originCountry,
        destination_country: destination
      });

      setResult({ classification, documents });
      setCertificate(certificateText);
      showSuccess("Clearance plan ready.");
    } catch (error) {
      showError(error.message);
    } finally {
      setBusyLabel("");
    }
  }

  async function handleSave() {
    if (!result) return;
    setSaving(true);
    try {
      const saved = await saveShipment({
        product_desc: productDesc,
        hs_code: result.classification.hs_code,
        hs_chapter: result.classification.hs_chapter,
        origin_country: originCountry,
        destination_country: destination,
        certificate_draft: { text: certificate },
        status: "draft"
      });

      if (!saved.id) {
        throw new Error("The shipment was not saved. Please try again.");
      }

      await saveDocuments(saved.id, result.documents);
      showSuccess("Shipment saved.");
      navigate("/shipments/" + saved.id);
    } catch (error) {
      showError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveDocuments(shipmentId, documents) {
    for (const doc of documents) {
      await addChecklistItem({
        shipment_id: shipmentId,
        document_name: doc.document_name,
        issuing_body: doc.issuing_body,
        phase: doc.phase,
        step_order: doc.step_order,
        is_mandatory: doc.is_mandatory,
        done: false
      });
    }
  }

  function copyCertificate() {
    navigator.clipboard.writeText(certificate).then(
      () => showSuccess("Certificate copied."),
      () => showError("Could not copy the certificate.")
    );
  }

  return (
    <div className="page">
      <section className="panel">
        <h1 className="page-title">Plan a shipment</h1>
        <p className="page-subtitle">
          Describe your product and we map every document you need for the Abidjan to Lagos route.
        </p>
        <form onSubmit={handleAnalyze} className="shipment-form">
          <Field label="What are you shipping?">
            <textarea
              rows={3}
              placeholder="For example: roasted cocoa beans in 50kg bags"
              value={productDesc}
              onChange={(e) => setProductDesc(e.target.value)}
            />
          </Field>
          <div className="row">
            <Field label="From">
              <input value={originCountry} readOnly />
            </Field>
            <Field label="To">
              <select value={destination} onChange={(e) => setDestination(e.target.value)}>
                {destinationOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </Field>
          </div>
          <Button type="submit" disabled={Boolean(busyLabel)}>
            {busyLabel ? "Working" : "Analyze route"}
          </Button>
        </form>
        {busyLabel && <Loader label={busyLabel} />}
      </section>

      {result && (
        <>
          <section className="panel">
            <div className="result-head">
              <div>
                <h2 className="panel-title">Classification</h2>
                <p className="muted">{result.classification.product_category || "Product"}</p>
              </div>
              <div className="hs-badge">
                <span className="hs-label">HS code</span>
                <span className="hs-value">{result.classification.hs_code || "n/a"}</span>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title">Border workflow</h2>
            <WorkflowGraph documents={result.documents} />
          </section>

          <section className="panel">
            <h2 className="panel-title">Document checklist</h2>
            <Checklist items={result.documents} />
          </section>

          <section className="panel">
            <div className="result-head">
              <h2 className="panel-title">Rules of origin certificate</h2>
              <Button variant="ghost" onClick={copyCertificate}>Copy</Button>
            </div>
            <textarea
              className="certificate"
              rows={12}
              value={certificate}
              onChange={(e) => setCertificate(e.target.value)}
            />
          </section>

          <section className="panel">
            <h2 className="panel-title">Ask about the rules</h2>
            <AskRules />
          </section>

          <div className="page-actions">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving shipment" : "Save shipment"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
