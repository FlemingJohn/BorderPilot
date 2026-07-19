import { useState } from "react";
import { askRules } from "../api/rag";
import { useToast } from "./Toast";
import { Button } from "./Button";
import { Loader } from "./Loader";

export function AskRules() {
  const { showError } = useToast();
  const [question, setQuestion] = useState("");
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
    <div className="ask">
      <p className="ask-hint">Ask about the trade rules for this route. Answers are grounded in the official AfCFTA, ECOWAS and Nigeria Customs documents.</p>
      <div className="ask-input">
        <input
          value={question}
          placeholder="For example: what does the ISRT transit document require?"
          onChange={(e) => setQuestion(e.target.value)}
        />
        <Button onClick={handleAsk} disabled={busy}>
          {busy ? "Asking" : "Ask"}
        </Button>
      </div>
      {busy && <Loader label="Searching the documents" />}
      {answer && (
        <div className="ask-answer">
          <p className="ask-text">{answer}</p>
          {citations.length > 0 && (
            <div className="ask-citations">
              <span className="ask-citations-title">Sources</span>
              {citations.map((citation, index) => (
                <span className="ask-citation" key={index}>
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
