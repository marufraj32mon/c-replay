export type DetectedLanguage = "bangla" | "banglish" | "english";

/**
 * Simple rule-based language detection.
 * Bangla: Contains Bangla Unicode characters
 * Banglish: Roman alphabet with Banglish patterns
 * English: Everything else
 */
export function detectLanguage(text: string): DetectedLanguage {
  // Check for Bangla Unicode range (অ-হ, ক-জ, ট-ধ, ন-শ, ষ-ঞ)
  const banglaRegex = /[\u0980-\u09FF]/;
  if (banglaRegex.test(text)) {
    return "bangla";
  }

  // Common Banglish patterns
  const banglishPatterns = [
    /\b(ki|kivabe|kothay|keno|karo|kar|kichu|ekhane|tar|amar|tumi|apni|tai|hobe|nochhe|achen|bolen|dita|parben|korben|lagbe|dekhun|bhai|vai|apnar|tomar|ei|sei|ar|bar|ta|ti|gulo|r|er)\b/i,
    /\b(valo|bhalo|kharap|dhoron|problm|problem|plz|pls|thnks|thanks|sry|sorry|nmbr|number|price|kortesi|korchi|chen|jani|janina)\b/i,
  ];

  const banglishScore = banglishPatterns.reduce((score, pattern) => {
    const matches = text.match(pattern);
    return score + (matches ? matches.length : 0);
  }, 0);

  if (banglishScore >= 2) {
    return "banglish";
  }

  return "english";
}

export function getLanguageInstruction(lang: DetectedLanguage): string {
  switch (lang) {
    case "bangla":
      return "You MUST reply in Bengali (Bangla) script only. Use বাংলা হরফ.";
    case "banglish":
      return "You MUST reply in Banglish (Bengali written in Roman/English alphabet). Do NOT use Bengali script.";
    case "english":
      return "You MUST reply in English only.";
  }
}