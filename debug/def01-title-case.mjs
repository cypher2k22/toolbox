// DEF-01 – brute force + cause elimination for the Title Case defect
// Logic copied from components/tools/CaseConverter.tsx (toTitleCase)
const input = "it's john's book";
console.log("[1] input                 :", JSON.stringify(input));

const lower = input.toLowerCase();
console.log("[2] after toLowerCase()   :", JSON.stringify(lower));
console.log("    cause 1 (toLowerCase changes the apostrophe)?",
  lower.includes("'") && lower.length === input.length ? "NO -> eliminated" : "YES");

const matches = [...lower.matchAll(/\b\w/g)].map(m => `${m[0]}@${m.index}`);
console.log("[3] /\\b\\w/g matches       :", matches.join("  "));
console.log("    cause 2 (regex matches too much)?",
  matches.some(m => m.startsWith("s@")) ? "YES -> 's' after the apostrophe is a word boundary" : "NO");

const buggy = lower.replace(/\b\w/g, c => c.toUpperCase());
console.log("[4] buggy result          :", JSON.stringify(buggy));
console.log("    cause 3 (React state updated twice)? replace() alone already gives the wrong output -> eliminated");

const fixed = lower.replace(/(^|\s)\S/g, c => c.toUpperCase());
console.log("[5] fixed /(^|\\s)\\S/g     :", JSON.stringify(fixed), fixed === "It's John's Book" ? "OK" : "FAIL");

const reg = "the quick brown fox".replace(/(^|\s)\S/g, c => c.toUpperCase());
console.log("[6] regression check      :", JSON.stringify(reg), reg === "The Quick Brown Fox" ? "OK" : "FAIL");
