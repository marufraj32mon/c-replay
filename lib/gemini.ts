import { DetectedLanguage, getLanguageInstruction } from "./detect-language";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const GEMINI_MODEL = "gemini-2.5-flash-preview-05-20";

interface KnowledgeEntry {
  question: string;
  answer: string;
  category: string;
}

interface GeminiReplyOptions {
  commentText: string;
  senderName: string;
  language: DetectedLanguage;
  knowledgeBase: KnowledgeEntry[];
  systemPrompt: string;
  temperature: number;
}

export async function generateReply(options: GeminiReplyOptions): Promise<string> {
  const {
    commentText,
    senderName,
    language,
    knowledgeBase,
    systemPrompt,
    temperature,
  } = options;

  const languageInstruction = getLanguageInstruction(language);

  let knowledgeContext = "";
  if (knowledgeBase.length > 0) {
    knowledgeContext = `
Here is the knowledge base for this page. Use this information to answer the customer's question:

 ${knowledgeBase
  .map(
    (kb, i) =>
      `Q${i + 1}: ${kb.question}\nA${i + 1}: ${kb.answer} [Category: ${kb.category}]`
  )
  .join("\n\n")}

IMPORTANT RULES:
- Only use the knowledge base above to answer questions.
- NEVER invent, guess, or make up prices, stock, delivery times, or any business information.
- If the customer asks something not covered in the knowledge base, say exactly: "আমাদের টিম খুব দ্রুত আপনাকে সাহায্য করবে 😊"
- If the comment is not a question (e.g., just "nice", "good", "❤️"), respond naturally with a short thank you or acknowledgment.
`;
  } else {
    knowledgeContext = `
No knowledge base entries found. For any question that requires specific business information (prices, stock, delivery, etc.), say exactly: "আমাদের টিম খুব দ্রুত আপনাকে সাহায্য করবে 😊"
For general comments (thanks, greetings, etc.), respond naturally.
`;
  }

  const fullSystemPrompt = `${systemPrompt}

PERSONALITY:
- Sound like a real human, NOT a bot.
- Be friendly, warm, and helpful.
- Use emojis naturally (1-2 per reply, not more).
- Keep replies concise (1-3 sentences max).
- Never use robotic phrases like "As an AI", "I am here to assist", "Thank you for reaching out", etc.
- Never repeat the customer's question back to them.

LANGUAGE RULE:
 ${languageInstruction}
Do NOT mix scripts. If replying in Bangla, use only Bangla script. If replying in Banglish, use only Roman alphabet.

 ${knowledgeContext}
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: fullSystemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Customer name: ${senderName}\nCustomer comment: "${commentText}"`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature,
        maxOutputTokens: 300,
        topP: 0.9,
        topK: 40,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${error}`);
  }

  const data = await response.json();

  const reply =
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "আমাদের টিম খুব দ্রুত আপনাকে সাহায্য করবে 😊";

  return reply;
}