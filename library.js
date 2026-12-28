// Starter pages. "words" are what you can type to get each one.
const KHAN = "https://www.khanacademy.org/math/";
const LIBRARY = [
  { label: "8th grade geometry", words: ["geometry", "angles", "volume", "pythagorean"], url: KHAN + "cc-eighth-grade-math/cc-8th-geometry" },
  { label: "Linear equations and functions", words: ["linear", "functions", "slope"], url: KHAN + "cc-eighth-grade-math/cc-8th-linear-equations-functions" },
  { label: "Systems of equations", words: ["systems"], url: KHAN + "k-8-grades/cc-eighth-grade-math/cc-8th-systems-topic" },
  { label: "All 8th grade math", words: [], url: KHAN + "cc-eighth-grade-math" },
];

// A link opens as is, a known topic opens its page, anything else searches Khan Academy.
function resolveTopic(input) {
  const text = input.trim();
  if (/^https?:\/\//i.test(text)) {
    const url = webUrl(text);
    return url && { label: new URL(url).hostname, url, how: "Opens this link." };
  }
  const words = text.toLowerCase().split(/[^a-z0-9]+/);
  const otherGrade = /\b(?!8)\d+(st|nd|rd|th)\b/i.test(text);
  const hit = !otherGrade && LIBRARY.find((item) => item.words.some((w) => words.includes(w)));
  if (hit) return { ...hit, how: `Opens "${hit.label}" on Khan Academy.` };
  return {
    label: text,
    url: "https://www.khanacademy.org/search?page_search_query=" + encodeURIComponent(text),
    how: "Opens a Khan Academy search. Paste a link instead to pick the exact page.",
  };
}
