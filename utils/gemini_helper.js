const { GoogleGenerativeAI } = require("@google/generative-ai");

async function generateQuestions({ topic, syllabus, numQuestions }) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
      Generate exactly ${numQuestions} multiple-choice questions.

      STRICT RULES:
      - DO NOT USE code blocks like \`\`\`json or \`\`\`
      - Respond ONLY with a JSON array.
      - Format:
      [
        {
          "text": "question text",
          "options": ["opt1", "opt2", "opt3", "opt4"],
          "correctIndex": 0
        }
      ]

      Topic: ${topic}
      Syllabus: ${syllabus}
    `;

    const result = await model.generateContent(prompt);
    let text = result.response.text();

    // ---------- CLEAN RESPONSE ----------
    // Remove code fences if Gemini still adds them
    text = text.replace(/```json/gi, "");
    text = text.replace(/```/g, "");
    text = text.trim();
    // -----------------------------------

    const parsed = JSON.parse(text);
    return parsed;

  } catch (err) {
    console.error("Gemini failed:", err);

    // fallback dummy generator
    const fallback = [];
    for (let i = 0; i < numQuestions; i++) {
      fallback.push({
        text: `Sample fallback question ${i + 1} about ${topic}`,
        options: [
          "Option A",
          "Option B",
          "Option C",
          "Option D"
        ],
        correctIndex: 0
      });
    }
    return fallback;
  }
}

module.exports = { generateQuestions };
