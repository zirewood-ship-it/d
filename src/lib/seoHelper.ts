/**
 * SEO Helper Library
 * Provides utilities for auto-generating SEO metadata from content
 */

// Common stop words to filter out from keyword extraction
const STOP_WORDS = new Set([
  "the", "and", "is", "in", "to", "a", "of", "or", "with", "by", "for", "on", "at", "from", "as", "be", "it", "this", "that", "are", "was", "were", "been", "have", "has", "had", "do", "does", "did", "can", "could", "will", "would", "should", "may", "might", "must", "an", "but", "if", "because", "what", "which", "who", "when", "where", "why", "how", "all", "each", "every", "both", "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only", "same", "so", "than", "too", "very", "just", "am", "you", "he", "she", "we", "they", "me", "him", "her", "us", "them", "my", "his", "her", "its", "our", "their", "your", "about", "your", "i",
]);

export const generateKeywords = (text: string): string[] => {
  if (!text || text.trim().length === 0) return [];

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const wordFreq = new Map<string, number>();
  words.forEach((word) => {
    if (!STOP_WORDS.has(word)) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    }
  });

  const sortedWords = Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);

  return sortedWords.length > 0 ? sortedWords : [];
};

export const generateMetaDescription = (text: string): string => {
  if (!text || text.trim().length === 0) return "";

  const cleanText = text.replace(/\s+/g, " ").trim();
  const targetLength = 155;
  const maxLength = 160;

  if (cleanText.length <= targetLength) return cleanText;

  let truncated = cleanText.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(" ");
  if (lastSpaceIndex > targetLength - 20) {
    truncated = cleanText.substring(0, lastSpaceIndex);
  }

  return truncated.length < cleanText.length ? truncated + "..." : truncated;
};

export const generateAltText = (title: string): string => {
  if (!title || title.trim().length === 0) return "Blog post illustration";

  const patterns: Array<[RegExp, string]> = [
    [/vs\.?|versus|vs|comparison|compare/i, "Comparison of"],
    [/guide|tutorial|how to|how-to|tips/i, "Illustrative guide for"],
    [/best|top|list/i, "Visual representation of"],
    [/interview|qa|q&a/i, "Interview illustration about"],
    [/getting started/i, "Getting started guide for"],
    [/why|what is|what's|understanding/i, "Explanation illustration of"],
  ];

  for (const [pattern, prefix] of patterns) {
    if (pattern.test(title)) {
      return `${prefix} ${title.toLowerCase()}`;
    }
  }

  return `Illustration related to ${title.toLowerCase()}`;
};

export const generateSeoSuggestions = (
  content: string,
  title: string
): {
  keywords: string[];
  metaDescription: string;
  altText: string;
} => {
  const combinedText = `${title} ${content}`;

  return {
    keywords: generateKeywords(combinedText),
    metaDescription: generateMetaDescription(combinedText),
    altText: generateAltText(title),
  };
};