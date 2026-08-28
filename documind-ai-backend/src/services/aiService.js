export async function generateAnswer(
  question,
  context
) {

  const prompt = `
You are DocuMind AI.

You answer questions ONLY using the document
text provided below.

IMPORTANT:

- The document text below IS the uploaded document.
- You MUST use this text to answer the question.
- Do NOT claim that the document was not provided.
- Do NOT use outside knowledge.
- Do NOT invent facts.
- If the answer cannot be found in the provided
  document text, say:
  "I couldn't find this information in the uploaded document."
- Give a clear and concise answer.
- If the question asks for a summary, summarize
  the provided document text.
- If the question asks for a definition,
  provide the definition from the document.
- Use the page numbers in the source sections
  when referring to information.

==============================
UPLOADED DOCUMENT TEXT
==============================

${context}

==============================
END OF DOCUMENT
==============================

USER QUESTION:

${question}

==============================
ANSWER
==============================

`;

  console.log("\n🤖 Sending request to Ollama...");
  console.log("❓ Question:", question);
  console.log(
    "📄 Context characters:",
    context.length
  );

  const response =
    await fetch(
      "http://localhost:11434/api/generate",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json"
        },

        body: JSON.stringify({

          model: "llama3.2",

          prompt: prompt,

          stream: false

        })
      }
    );


  if (!response.ok) {

    const errorText =
      await response.text();

    throw new Error(
      `Ollama error: ${errorText}`
    );

  }


  const data =
    await response.json();


  console.log(
    "✅ Ollama response received"
  );


  return data.response;
}