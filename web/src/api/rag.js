import { callApi, readGeminiText, readObject } from "./client";

export async function askRules(question) {
  const data = await callApi("ask-rules", { question }, true);
  return {
    answer: readGeminiText(data),
    citations: readCitations(data)
  };
}

function readCitations(data) {
  const holder = readObject(data);
  const found = [];
  try {
    const parts = holder.candidates[0].content.parts;
    parts.forEach((part) => {
      const annotations = part.annotations || [];
      annotations.forEach((note) => {
        if (note.file_name) {
          found.push({ file: note.file_name, page: note.page_number });
        }
      });
    });
  } catch (error) {
    console.log("no citations in response");
  }
  return found;
}
