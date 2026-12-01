export const REVIEW =
  "★☆☆☆☆ Earth. One light, no switch, shuts off at 4pm all winter, and house rules say never look directly at it.";

export const MAX_CHARS = 159;

export function validateReview(text: string): string {
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`review must be 1..${MAX_CHARS} chars, got ${chars}`);
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("review must not contain control characters");
  }
  if (text.trim() !== text || text.trim().length === 0) {
    throw new Error("review must not be blank or padded with whitespace");
  }
  return text;
}
