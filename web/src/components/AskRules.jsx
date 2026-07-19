import { useState } from "react";
import { askRules } from "../api/rag";
import { useToast } from "./Toast";
import { Button } from "./Button";
import { Loader } from "./Loader";

export function AskRules() {
  const { showError } = useToast();
  const [question, setQuestion] = useState("What does the ISRT transit document require?");
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState([]);
  const [busy, setBusy] = useState(false);

  async function handleAsk() {
    if (!question.trim()) {
      showError("Type a question first.");
      return;
    }
    setBusy(true);
    setAnswer("");
    setCitations([]);
    try {
      const result = await askRules(question);
      if (!result.answer) {
        throw new Error("No answer came back. Please try again.");
      }
      setAnswer(result.answer);
      setCitations(result.citations);
    } catch (error) {
      showError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="ask-hint">Answers come from the official AfCFTA, ECOWAS and Nigeria Customs documents, with citations.</p>
      <div className="ask-input">
        <input
          value={question}
          placeholder="Ask about the trade rules for this route"
          onChange={(e) => setQuestion(e.target.value)}
        />
        <Button icon="search" onClick={handleAsk} disabled={busy}>{busy ? "Asking" : "Ask"}</Button>
      </div>
      {busy && <Loader label="Searching the documents" />}
      {answer && (
        <div className="ask-answer">
          <p className="ask-text">{answer}</p>
          {citations.length > 0 && (
            <div className="ask-cites">
              <b>Sources</b>
              {citations.map((citation, index) => (
                <span className="ask-cite" key={index}>
                  {citation.file}{citation.page ? " p" + citation.page : ""}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
